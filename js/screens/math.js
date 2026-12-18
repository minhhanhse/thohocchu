// Trò "Làm toán" cho bé 3 tuổi: cộng bằng hình (gộp hai nhóm) và trừ bằng câu chuyện thỏ con
// (đầu tiên chỉ hiện số đồ vật ban đầu, rồi thỏ con chạy tới ăn mất / mang đi từng cái), trong phạm vi 5 (hoặc 10, chỉnh ở góc phụ huynh).
// Bé chọn đáp án trong 3 ô số to; có nút "Đếm cùng nhau". Sai thì gợi ý đếm cùng, không chê.
import { LANGS } from '../data/letters.js';
import { NUMBERS, NOUNS, randomProblem, mathChoices, mathLines, nounPhrase } from '../data/numbers.js';
import { settings } from '../store.js';
import { play, speak, speakParts, buzz } from '../audio.js';
import { illus, shake } from '../ui/common.js';
import { fireworks, RISE } from '../ui/effects.js';
import { gameHeader, setStars, cornerPup, timerSet, afterPaint } from '../ui/game.js';

const GOAL = 10;

export function mathScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const lang = settings.lang, vi = lang === 'vi';
  const names = NUMBERS[lang];
  const later = timerSet();
  let problem = null, round = 0, stars = 0, taken = false, solved = false, counted = [], countRound = 0;

  view.innerHTML = `
    ${gameHeader(vi ? 'Làm toán' : 'Maths', { goal: GOAL, pup: false })}
    <div class="math">
      <button class="prompt-btn small" aria-label="Nghe lại">🔊 <span></span></button>
      <div class="math-scene"></div>
      <div class="math-eq hand"></div>
      <div class="math-choices tiles"></div>
      <button class="pill-btn count-btn">🖐 ${vi ? 'Đếm cùng nhau' : 'Count together'}</button>
    </div>
    <div class="bunny" aria-hidden="true"><span>🐇</span></div>`;
  const setMood = cornerPup(view);
  const scene = view.querySelector('.math-scene'), bunny = view.querySelector('.bunny');
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go(params.back || 'games'); });
  view.querySelector('.prompt-btn').addEventListener('click', () => { if (problem.kind === 'sub' && !taken) return; tell(false); });
  view.querySelector('.count-btn').addEventListener('click', () => { play('pop'); countTogether(); });

  const answer = () => problem.kind === 'add' ? problem.a + problem.b : problem.a - problem.b;
  const num = () => names[problem.object];

  function newProblem() {
    round++;
    problem = randomProblem(settings.mathRange === 10 ? 10 : 5, problem);
    taken = false; solved = false; counted = [];
    const p = problem, total = p.kind === 'add' ? p.a + p.b : p.a;
    const item = (i) => `<button class="m-item" data-i="${i}">${illus(num(), 0, { circle: true, border: 3 })}<span class="np-count"></span></button>`;
    if (p.kind === 'add') {
      scene.innerHTML = `<div class="group">${Array.from({ length: p.a }, (_, i) => item(i)).join('')}</div>
        <b class="plus">+</b><div class="group">${Array.from({ length: p.b }, (_, i) => item(p.a + i)).join('')}</div>`;
    } else {
      scene.innerHTML = `<div class="group">${Array.from({ length: total }, (_, i) => item(i)).join('')}</div>`;
    }
    scene.classList.remove('merged');
    // Toán trừ: lúc đầu chỉ hiện số ban đầu (5), thỏ ăn xong mới hiện "5 − 2 = ?".
    view.querySelector('.math-eq').textContent = p.kind === 'add' ? `${p.a} + ${p.b} = ?` : `${p.a}`;
    bunny.className = 'bunny'; bunny.removeAttribute('style');
    const tiles = view.querySelector('.math-choices');
    tiles.innerHTML = mathChoices(answer(), settings.mathRange === 10 ? 10 : 5)
      .map((n) => `<button class="tile" style="--c:${names[n].color}" data-n="${n}" aria-label="${names[n].sound}">${n}</button>`).join('');
    tiles.classList.toggle('wait', p.kind === 'sub');
    view.querySelector('.count-btn').textContent = p.kind === 'sub' ? (vi ? '🐇 Cách trừ' : '🐇 How to take away') : (vi ? '🖐 Đếm cùng nhau' : '🖐 Count together');
    tiles.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => pick(t)));
    scene.querySelectorAll('.m-item').forEach((el) => el.addEventListener('click', () => tapItem(el)));
    const lines = mathLines(p, lang);
    view.querySelector('.prompt-btn span').textContent = p.kind === 'sub' ? lines.intro : lines.question;
    const current = round;
    afterPaint(() => { if (round === current) tell(true); }, later);
  }

  function tell(firstTime) {
    const lines = mathLines(problem, lang), current = round;
    if (problem.kind === 'sub' && firstTime) {
      // "Có năm quả táo." → thỏ con chạy vào, ăn (hoặc ôm) từng cái một → chạy đi → "Còn lại mấy quả?"
      speak(lines.intro, lang).then(() => later(400, () => { if (round === current) bunnyRun(current); }));
    } else {
      const parts = [[lines.intro, 300]];
      if (lines.story) parts.push([lines.story, 300]);
      parts.push([lines.question, 100]);
      speakParts(parts, lang);
    }
  }

  /** Thỏ con nhảy tới từng đồ vật cuối hàng, ăn mất (hoặc ôm lấy), rồi nhảy ra khỏi màn hình. */
  function bunnyRun(current) {
    const lines = mathLines(problem, lang), edible = NOUNS[problem.object].edible;
    const victims = [...scene.querySelectorAll('.m-item')].filter((el) => +el.dataset.i >= answer()).reverse();
    const size = victims[0].getBoundingClientRect().width;
    bunny.style.fontSize = `${Math.round(size * 1.15)}px`;
    const place = (x, y) => { bunny.style.left = `${x}px`; bunny.style.top = `${y}px`; };
    const target = (el) => { const r = el.getBoundingClientRect(); return [r.right - size * 0.15, r.top + r.height / 2 - size * 0.6]; };
    // Vào từ mép phải, ngang hàng với đồ vật.
    bunny.classList.add('no-move');
    place(window.innerWidth + 20, target(victims[0])[1]);
    void bunny.offsetWidth;
    bunny.classList.remove('no-move');
    bunny.classList.add('show', 'hop');
    play('pop');
    const STEP = 1300;
    victims.forEach((el, k) => {
      later(80 + k * STEP, () => { if (round === current) place(...target(el)); });
      later(80 + k * STEP + 650, () => {
        if (round !== current) return;
        bunny.classList.remove('hop'); bunny.classList.add('munch');
        el.classList.add(edible ? 'eaten' : 'carried', 'taken');
        play(edible ? 'nom' : 'pop'); buzz(15);
        later(450, () => { bunny.classList.remove('munch'); bunny.classList.add('hop'); });
      });
    });
    // Ăn xong: quay lưng nhảy ra mép phải, hiện phép trừ và hỏi.
    later(80 + victims.length * STEP, () => {
      if (round !== current) return;
      bunny.classList.add('away');
      place(window.innerWidth + 40, parseFloat(bunny.style.top));
      taken = true;
      view.querySelector('.math-choices').classList.remove('wait');
      view.querySelector('.math-eq').textContent = `${problem.a} − ${problem.b} = ?`;
      view.querySelector('.prompt-btn span').textContent = lines.question;
      speakParts([[lines.story, 300], [lines.question, 100]], lang);
    });
    later(80 + victims.length * STEP + 900, () => { if (round === current) bunny.className = 'bunny'; });
  }

  function tapItem(el) {
    const i = +el.dataset.i;
    buzz();
    if (el.classList.contains('taken')) return;
    const order = counted.indexOf(i);
    if (order >= 0) { speak(names[order + 1].sound, lang); return; }
    counted.push(i);
    el.classList.add('counted');
    el.querySelector('.np-count').textContent = counted.length;
    speak(names[Math.min(counted.length, 10)].sound + '!', lang);
  }

  /**
   * Đếm cùng nhau. Toán trừ thì hướng dẫn từng bước: đếm những cái thỏ đã ăn (số đỏ, ở chỗ trống),
   * rồi đếm những cái còn lại (số xanh), cuối cùng nói "Năm bớt hai còn ba".
   */
  function countTogether() {
    if (problem.kind === 'sub' && !taken) return;
    const current = round, counting = ++countRound, sub = problem.kind === 'sub';
    const lines = mathLines(problem, lang);
    const ok = () => round === current && countRound === counting;
    counted = [];
    const all = [...scene.querySelectorAll('.m-item')];
    const els = all.filter((e) => !e.classList.contains('taken')).sort((a, b) => a.dataset.i - b.dataset.i);
    const gone = all.filter((e) => e.classList.contains('taken')).sort((a, b) => b.dataset.i - a.dataset.i);
    all.forEach((e) => { e.classList.remove('counted', 'bounce', 'minus'); e.querySelector('.np-count').textContent = ''; });
    let t = 0;
    if (sub) {
      // Bước 1: "Có năm quả." — cả hàng nảy lên một lượt.
      later(t, () => { if (!ok()) return; all.forEach((e) => e.classList.add('bounce')); speak(lines.intro, lang); });
      t += 1900;
      later(t, () => { if (!ok()) return; all.forEach((e) => e.classList.remove('bounce')); speak(lines.guideEaten, lang); });
      t += 1700;
      // Bước 2: đếm những cái thỏ ăn mất (số đỏ).
      gone.forEach((e, k) => later(t + k * 800, () => {
        if (!ok()) return;
        e.classList.add('minus');
        e.querySelector('.np-count').textContent = k + 1;
        play('pop');
        speak(names[k + 1].sound + '!', lang);
      }));
      t += gone.length * 800 + 300;
      later(t, () => { if (ok()) speak(lines.guideLeft, lang); });
      t += 1500;
    }
    // Đếm những cái còn lại (số xanh).
    els.forEach((e, k) => later(t + k * 750, () => {
      if (!ok()) return;
      els.forEach((x) => x.classList.remove('bounce'));
      e.classList.add('counted', 'bounce');
      e.querySelector('.np-count').textContent = k + 1;
      counted.push(+e.dataset.i);
      play('pop');
      speak(names[k + 1].sound + '!', lang);
    }));
    later(t + els.length * 750, () => {
      if (!ok()) return;
      els.forEach((x) => x.classList.remove('bounce'));
      const phrase = nounPhrase(problem.object, answer(), lang);
      const said = phrase.charAt(0).toUpperCase() + phrase.slice(1);
      speak(sub ? `${said}. ${lines.guideSum}` : said, lang);
    });
  }

  function pick(tile) {
    if (solved || (problem.kind === 'sub' && !taken)) return;
    const n = +tile.dataset.n, current = round;
    if (n === answer()) {
      solved = true;
      buzz(30);
      tile.classList.add('correct');
      stars = stars >= GOAL ? 1 : stars + 1;
      setStars(view, stars);
      scene.classList.add('merged');
      view.querySelector('.math-eq').textContent = `${problem.a} ${problem.kind === 'add' ? '+' : '−'} ${problem.b} = ${n}`;
      setMood('happy');
      play('woof'); fireworks(stars === GOAL ? 8 : 4);
      later(RISE * 1000, () => play('boom'));
      // Đọc hết lời khen và phép tính rồi mới sang bài mới.
      later(900, () => {
        if (round !== current) return;
        speakParts([[LANGS[lang].praises[0], 300], [mathLines(problem, lang).solved, 100]], lang)
          .then(() => later(800, () => { if (round === current) { setMood('idle'); newProblem(); } }));
      });
    } else {
      buzz(); play('boing');
      shake(tile);
      setMood('think');
      later(350, () => speakParts([[LANGS[lang].tryAgain, 200], [vi ? 'Mình cùng đếm nhé!' : "Let's count!", 200]], lang));
      later(2600, () => { setMood('idle'); if (!solved && round === current) countTogether(); });
    }
  }

  newProblem();
  return () => later.clear();
}
