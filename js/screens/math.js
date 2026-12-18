// Trò "Làm toán" cho bé 3 tuổi: cộng bằng hình (gộp hai nhóm) và trừ bằng câu chuyện chó con
// (chó con chạy tới ăn mất / mang đi bớt), trong phạm vi 5 (hoặc 10, chỉnh ở góc phụ huynh).
// Bé chọn đáp án trong 3 ô số to; có nút "Đếm cùng nhau". Sai thì gợi ý đếm cùng, không chê.
import { LANGS } from '../data/letters.js';
import { NUMBERS, randomProblem, mathChoices, mathLines, nounPhrase } from '../data/numbers.js';
import { settings } from '../store.js';
import { play, speak, speakParts, buzz } from '../audio.js';
import { illus, shake } from '../ui/common.js';
import { puppySVG } from '../ui/puppy.js';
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
    <div class="thief" aria-hidden="true">${puppySVG({ mood: 'happy', variant: 'tan', size: 120 })}</div>`;
  const setMood = cornerPup(view);
  const scene = view.querySelector('.math-scene'), thief = view.querySelector('.thief');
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
    view.querySelector('.math-eq').textContent = `${p.a} ${p.kind === 'add' ? '+' : '−'} ${p.b} = ?`;
    const tiles = view.querySelector('.math-choices');
    tiles.innerHTML = mathChoices(answer(), settings.mathRange === 10 ? 10 : 5)
      .map((n) => `<button class="tile" style="--c:${names[n].color}" data-n="${n}" aria-label="${names[n].sound}">${n}</button>`).join('');
    tiles.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => pick(t)));
    scene.querySelectorAll('.m-item').forEach((el) => el.addEventListener('click', () => tapItem(el)));
    const lines = mathLines(p, lang);
    view.querySelector('.prompt-btn span').textContent = lines.question;
    const current = round;
    afterPaint(() => { if (round === current) tell(true); }, later);
  }

  function tell(firstTime) {
    const lines = mathLines(problem, lang), current = round;
    if (problem.kind === 'sub' && firstTime) {
      speak(lines.intro, lang);
      later(2200, () => {
        if (round !== current) return;
        thief.classList.add('in'); play('woof');
        later(500, () => {
          if (round !== current) return;
          taken = true;
          scene.querySelectorAll('.m-item').forEach((el) => { if (+el.dataset.i >= answer()) el.classList.add('taken'); });
          speakParts([[lines.story, 300], [lines.question, 100]], lang);
        });
        later(1600, () => thief.classList.remove('in'));
      });
    } else {
      const parts = [[lines.intro, 300]];
      if (lines.story) parts.push([lines.story, 300]);
      parts.push([lines.question, 100]);
      speakParts(parts, lang);
    }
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

  function countTogether() {
    if (problem.kind === 'sub' && !taken) return;
    const current = round, counting = ++countRound;
    counted = [];
    const els = [...scene.querySelectorAll('.m-item')].filter((e) => !e.classList.contains('taken')).sort((a, b) => a.dataset.i - b.dataset.i);
    els.forEach((e) => { e.classList.remove('counted', 'bounce'); e.querySelector('.np-count').textContent = ''; });
    els.forEach((e, k) => later(k * 750, () => {
      if (round !== current || countRound !== counting) return;
      els.forEach((x) => x.classList.remove('bounce'));
      e.classList.add('counted', 'bounce');
      e.querySelector('.np-count').textContent = k + 1;
      counted.push(+e.dataset.i);
      play('pop');
      speak(names[k + 1].sound + '!', lang);
    }));
    later(els.length * 750, () => {
      if (round !== current || countRound !== counting) return;
      els.forEach((x) => x.classList.remove('bounce'));
      const phrase = nounPhrase(problem.object, answer(), lang);
      speak(phrase.charAt(0).toUpperCase() + phrase.slice(1), lang);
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
