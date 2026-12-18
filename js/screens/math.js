// Trò "Làm toán" cho bé 3 tuổi: cộng bằng hình (gộp hai nhóm) và trừ bằng câu chuyện thỏ con
// (đầu tiên chỉ hiện số đồ vật ban đầu, rồi thỏ con chạy tới ăn mất / mang đi từng cái), trong phạm vi 5 (hoặc 10, chỉnh ở góc phụ huynh).
// Bé chọn đáp án trong 3 ô số to; có nút "Đếm cùng nhau". Sai thì gợi ý đếm cùng, không chê.
import { LANGS } from '../data/letters.js';
import { NUMBERS, NOUNS, randomProblem, mathChoices, mathLines, nounPhrase } from '../data/numbers.js';
import { settings } from '../store.js';
import { play, speak, speakParts, buzz } from '../audio.js';
import { illus, shake } from '../ui/common.js';
import { bunnySVG } from '../ui/bunny.js';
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
    <div class="bunny" aria-hidden="true"><div class="b-svg"></div><div class="b-carry"></div></div>`;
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
    resetBunny();
    const tiles = view.querySelector('.math-choices');
    tiles.innerHTML = mathChoices(answer(), settings.mathRange === 10 ? 10 : 5)
      .map((n) => `<button class="tile" style="--c:${names[n].color}" data-n="${n}" aria-label="${names[n].sound}">${n}</button>`).join('');
    tiles.classList.toggle('wait', p.kind === 'sub');
    view.querySelector('.count-btn').textContent = p.kind === 'sub' ? (vi ? '🐰 Cách trừ' : '🐰 How to take away') : (vi ? '🖐 Đếm cùng nhau' : '🖐 Count together');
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

  // ---------- Thỏ con ----------
  let bx = 0, by = 0, bw = 100, bunnyMood = '';
  const setBunny = (mood) => { if (mood !== bunnyMood) { bunnyMood = mood; bunny.querySelector('.b-svg').innerHTML = bunnySVG({ mood, size: bw }); } };
  const place = (x, y, sx = 1, sy = 1) => `translate(${x}px, ${y}px) scale(${sx}, ${sy})`;
  const wait = (ms) => new Promise((r) => later(ms, r));

  function resetBunny() {
    bunny.getAnimations().forEach((a) => a.cancel());
    bunny.classList.remove('show', 'hopping');
    bunny.querySelector('.b-carry').innerHTML = '';
    bunnyMood = '';
  }

  /** Nhảy từng bước cong (nhún khi bật lên, duỗi khi bay, bẹp nhẹ khi chạm đất) tới (x, y). */
  async function hopTo(x, y) {
    const dist = Math.hypot(x - bx, y - by);
    const n = Math.max(1, Math.round(dist / (bw * 1.2)));
    const frames = [];
    for (let i = 0; i < n; i++) {
      const p0 = [bx + (x - bx) * i / n, by + (y - by) * i / n];
      const p1 = [bx + (x - bx) * (i + 1) / n, by + (y - by) * (i + 1) / n];
      const top = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - bw * 0.5];
      frames.push({ offset: i / n, transform: place(...p0, 1.1, 0.86), easing: 'cubic-bezier(.25,.8,.45,1)' });
      frames.push({ offset: (i + 0.45) / n, transform: place(...top, 0.94, 1.08), easing: 'cubic-bezier(.55,0,.8,.35)' });
    }
    frames.push({ offset: 1, transform: place(x, y, 1.1, 0.88) });
    bunny.classList.add('hopping');
    play('hop');
    await bunny.animate(frames, { duration: n * 380, fill: 'forwards' }).finished.catch(() => {});
    bx = x; by = y;
    bunny.classList.remove('hopping');
    await bunny.animate([{ transform: place(x, y, 1.1, 0.88) }, { transform: place(x, y) }],
      { duration: 160, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'forwards' }).finished.catch(() => {});
  }

  /** Vụn bánh / hạt nhỏ bay ra từ miệng khi thỏ cắn. */
  function crumbs(x, y, color) {
    for (let k = 0; k < 4; k++) {
      const c = document.createElement('i');
      c.className = 'crumb';
      c.style.cssText = `left:${x}px;top:${y}px;background:${color}`;
      document.body.appendChild(c);
      const dx = (Math.random() - 0.5) * bw * 0.8, dy = bw * (0.25 + Math.random() * 0.3);
      c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(0.4)`, opacity: 0 }],
        { duration: 550, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove());
    }
  }

  /** Thỏ con nhảy vào, tới từng đồ vật cuối hàng: cầm lên miệng ăn 3 miếng (hoặc ôm vào lòng), rồi nhảy đi. */
  async function bunnyRun(current) {
    const alive = () => round === current;
    const lines = mathLines(problem, lang), edible = NOUNS[problem.object].edible;
    const victims = [...scene.querySelectorAll('.m-item')].filter((el) => +el.dataset.i >= answer()).reverse();
    const first = victims[0].getBoundingClientRect();
    bw = Math.round(Math.max(80, Math.min(170, first.width * 1.45)));
    const bh = bw * 1.3;
    bunnyMood = ''; setBunny('idle');
    const carry = bunny.querySelector('.b-carry');
    // Chỗ thỏ đứng: ngay bên phải đồ vật, chân ngang đáy đồ vật.
    const spot = (r) => [r.right + bw * 0.02, r.bottom - bh * 0.92];
    bx = window.innerWidth + bw * 0.3; by = spot(first)[1];
    bunny.animate([{ transform: place(bx, by) }], { duration: 0, fill: 'forwards' });
    bunny.classList.add('show');
    await wait(50);
    for (const [k, el] of victims.entries()) {
      if (!alive()) return;
      await hopTo(...spot(el.getBoundingClientRect()));
      if (!alive()) return;
      // Cầm đồ vật: bản sao bay từ chỗ cũ vào miệng (ăn được) hoặc vào lòng (mang đi).
      const src = el.querySelector('.illus');
      const from = src.getBoundingClientRect();
      const piece = src.cloneNode(true);
      piece.classList.add('b-piece');
      const size = bw * (edible ? 0.5 : 0.42);
      const px = edible ? bw * 0.5 : bw * (0.5 + (k - (victims.length - 1) / 2) * 0.22);
      const py = edible ? bh * 0.6 : bh * 0.78 - k * bw * 0.06;
      piece.style.cssText = `--size:${size}px;width:${size}px;height:${size}px;left:${px - size / 2}px;top:${py - size / 2}px`;
      carry.appendChild(piece);
      const to = piece.getBoundingClientRect();
      el.classList.add(edible ? 'eaten' : 'carried', 'taken');
      setBunny(edible ? 'idle' : 'happy');
      await piece.animate([
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` },
        { transform: `translate(${(from.left - to.left) / 2}px, ${(from.top - to.top) / 2 - bw * 0.3}px) scale(${(from.width / to.width + 1) / 2})`, offset: 0.5 },
        { transform: 'none' },
      ], { duration: 420, easing: 'ease-in-out', fill: 'forwards' }).finished.catch(() => {});
      if (!alive()) return;
      if (edible) {
        // Ba miếng cắn: thu nhỏ dần, vụn bay ra, má phồng nhai.
        setBunny('chew');
        const color = getComputedStyle(src).getPropertyValue('--c') || '#e05e5e';
        for (const s of [0.68, 0.38, 0]) {
          play('bite'); buzz(12);
          const r = piece.getBoundingClientRect();
          crumbs(r.left + r.width / 2, r.top + r.height / 2, color.trim() || '#e05e5e');
          piece.animate([{ transform: `scale(${s + 0.25}) rotate(-8deg)` }, { transform: `scale(${s})` }], { duration: 200, fill: 'forwards' });
          await wait(330);
          if (!alive()) return;
        }
        piece.remove();
        setBunny('happy');
        heart();
        await wait(450);
      } else {
        play('pop');
        await wait(250);
      }
    }
    if (!alive()) return;
    // Xong: hiện phép trừ, hỏi, thỏ vẫy rồi nhảy ra khỏi màn.
    taken = true;
    view.querySelector('.math-choices').classList.remove('wait');
    view.querySelector('.math-eq').textContent = `${problem.a} − ${problem.b} = ?`;
    view.querySelector('.prompt-btn span').textContent = lines.question;
    speakParts([[lines.story, 300], [lines.question, 100]], lang);
    setBunny('happy');
    await hopTo(window.innerWidth + bw * 0.4, by);
    if (alive()) resetBunny();
  }

  function heart() {
    const h = document.createElement('i');
    h.className = 'b-heart'; h.textContent = '💗';
    h.style.cssText = `left:${bx + bw * 0.62}px;top:${by + bw * 0.1}px;font-size:${bw * 0.28}px`;
    document.body.appendChild(h);
    h.animate([{ transform: 'translateY(0) scale(0.4)', opacity: 0 }, { transform: 'translateY(-10px) scale(1)', opacity: 1, offset: 0.3 }, { transform: 'translateY(-40px) scale(1)', opacity: 0 }],
      { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => h.remove(), () => h.remove());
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
