// Trò "Nối hình": hai cột, bé kéo ngón tay từ ô trái sang ô phải (hoặc chạm ô trái rồi ô phải)
// để nối các cặp khớp nhau. 4 dạng bài lần lượt: chữ ↔ hình, chữ hoa ↔ chữ thường,
// số ↔ nhóm đồ vật, con vật ↔ bóng. Mỗi màn 3 cặp, sau 3 màn lên 4 cặp. Nối sai thì đường rút lại, không chê.
import { ALPHABETS, LANGS, confusable } from '../data/letters.js';
import { NUMBERS, nounPhrase } from '../data/numbers.js';
import { settings } from '../store.js';
import { play, speak, speakParts, buzz } from '../audio.js';
import { illus, shake } from '../ui/common.js';
import { fireworks, RISE } from '../ui/effects.js';
import { gameHeader, cornerPup, timerSet, shuffle, afterPaint } from '../ui/game.js';

const KINDS = ['letterPicture', 'upperLower', 'numberObjects', 'shadow'];
const LINE_COLORS = ['#ff7373', '#40a6f2', '#33b859', '#a673f2'];
const ANIMALS = new Set(['🐄', '🐟', '🐐', '🐸', '🐔', '🐦', '🐷', '🐱', '🐝', '🐢', '🦉', '🦁', '🐘', '🐶', '🦒', '🦛', '🐨', '🐵', '🐼', '🐰', '🐳', '🦊', '🦓', '🪼']);
const PROMPTS = {
  letterPicture: { vi: 'Nối chữ với hình nào!', en: 'Match the letters and pictures!' },
  upperLower: { vi: 'Nối chữ hoa với chữ thường nào!', en: 'Match big and small letters!' },
  numberObjects: { vi: 'Nối số với nhóm đồ vật nào!', en: 'Match the numbers!' },
  shadow: { vi: 'Tìm bóng của các bạn nào!', en: 'Find the shadows!' },
};

function makePairs(kind, count, lang) {
  const alphabet = ALPHABETS[lang];
  const distinct = (pool) => {
    const picked = [];
    for (const l of shuffle(pool)) {
      if (picked.length >= count) break;
      if (!picked.some((o) => o.emoji === l.emoji || o.upper === l.upper || confusable(o, l))) picked.push(l);
    }
    return picked;
  };
  const card = (html, extra = '') => ({ html, extra });
  if (kind === 'letterPicture') {
    return distinct(alphabet).map((l, i) => ({ id: i, left: card(`<span class="hand">${l.lower}</span>`), right: card(illus(l, 0, { cls: 'm-pic' })), spoken: [[l.sound, 300], [l.word, 100]] }));
  }
  if (kind === 'upperLower') {
    return distinct(alphabet).map((l, i) => ({ id: i, left: card(`<span class="hand">${l.upper}</span>`), right: card(`<span class="hand dark">${l.lower}</span>`, 'light'), spoken: [[l.sound, 100]] }));
  }
  if (kind === 'numberObjects') {
    const object = 1 + Math.floor(Math.random() * 10);
    const num = NUMBERS[lang][object];
    return shuffle([1, 2, 3, 4, 5]).slice(0, count).sort((a, b) => a - b).map((n, i) => ({
      id: i, left: card(`<span class="hand">${n}</span>`),
      right: card(`<span class="m-objs" style="--n:${n}">${Array.from({ length: n }, () => `<i>${num.emoji}</i>`).join('')}</span>`, 'light'),
      spoken: [[nounPhrase(object, n, lang), 100]],
    }));
  }
  return distinct(alphabet.filter((l) => ANIMALS.has(l.emoji))).map((l, i) => ({
    id: i, left: card(illus(l, 0, { cls: 'm-pic' })), right: card(`<span class="m-shadow">${l.emoji}</span>`, 'light'), spoken: [[l.word, 100]],
  }));
}

export function matchScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const lang = settings.lang, vi = lang === 'vi';
  const later = timerSet();
  let kindIndex = 0, levels = 0, pairs = [], matched = new Set(), selected = null, drag = null;

  view.innerHTML = `
    ${gameHeader(vi ? 'Nối hình' : 'Match', { pup: false })}
    <div class="kind-row">${KINDS.map((k, i) => `<button class="kind-btn" data-k="${i}">${['b 🐄', 'B b', '3 🍎', '🐱 ⚫'][i]}</button>`).join('')}</div>
    <div class="match-board">
      <svg class="match-lines" aria-hidden="true"></svg>
      <div class="m-col left"></div><div class="m-col right"></div>
    </div>`;
  const board = view.querySelector('.match-board'), svg = board.querySelector('svg');
  const setMood = cornerPup(view);
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go(params.back || 'games'); });
  view.querySelectorAll('.kind-btn').forEach((b) => b.addEventListener('click', () => {
    play('pop'); kindIndex = +b.dataset.k; newLevel();
  }));

  const colorOf = (pair) => ['#ff8c8c', '#ffbf59', '#73c7f2', '#8cd980', '#b399f2', '#fad94d'][(pair * 2 + levels) % 6];

  function newLevel() {
    const kind = KINDS[kindIndex];
    view.querySelectorAll('.kind-btn').forEach((b, i) => b.classList.toggle('on', i === kindIndex));
    pairs = makePairs(kind, levels >= 3 ? 4 : 3, lang);
    matched = new Set(); selected = null; drag = null;
    let order = shuffle(pairs.map((p) => p.id));
    if (pairs.length > 1) while (order.every((v, i) => v === i)) order = shuffle(order);
    const cardHTML = (p, side) => `<button class="m-card ${side} ${p[side].extra}" data-pair="${p.id}" data-side="${side}" style="--c:${colorOf(p.id)}">${p[side].html}</button>`;
    board.querySelector('.left').innerHTML = pairs.map((p) => cardHTML(p, 'left')).join('');
    board.querySelector('.right').innerHTML = order.map((id) => cardHTML(pairs[id], 'right')).join('');
    board.querySelectorAll('.m-card').forEach(bindCard);
    draw();
    afterPaint(() => { if (KINDS[kindIndex] === kind) speak(PROMPTS[kind][lang], lang); }, later);
  }

  const center = (el, side) => {
    const b = board.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { x: (side === 'left' ? r.right : r.left) - b.left, y: r.top + r.height / 2 - b.top };
  };
  const cardEl = (pair, side) => board.querySelector(`.m-card.${side}[data-pair="${pair}"]`);
  const curve = (a, b) => { const dx = (b.x - a.x) * 0.45; return `M${a.x} ${a.y} C${a.x + dx} ${a.y} ${b.x - dx} ${b.y} ${b.x} ${b.y}`; };

  function draw() {
    const b = board.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    let html = '';
    matched.forEach((p) => {
      html += `<path d="${curve(center(cardEl(p, 'left'), 'left'), center(cardEl(p, 'right'), 'right'))}" stroke="${LINE_COLORS[p % 4]}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    });
    if (drag) html += `<path d="${curve(drag.from, drag.to)}" stroke="${LINE_COLORS[drag.pair % 4]}" stroke-opacity="0.85" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="2 16"/>`;
    svg.innerHTML = html;
  }

  function bindCard(el) {
    const pair = +el.dataset.pair, side = el.dataset.side;
    el.addEventListener('pointerdown', (e) => {
      if (side !== 'left' || matched.has(pair)) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const from = center(el, 'left');
      drag = { pair, from, to: from, moved: false, startX: e.clientX, startY: e.clientY };
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || drag.pair !== pair || side !== 'left') return;
      const b = board.getBoundingClientRect();
      drag.to = { x: e.clientX - b.left, y: e.clientY - b.top };
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 12) drag.moved = true;
      draw();
    });
    el.addEventListener('pointerup', (e) => {
      if (side === 'left' && drag && drag.pair === pair && drag.moved) {
        // Vùng thả rộng: nới mỗi ô thêm 30px.
        const target = [...board.querySelectorAll('.m-card.right')].find((r) => {
          const rc = r.getBoundingClientRect();
          return !matched.has(+r.dataset.pair) && e.clientX > rc.left - 30 && e.clientX < rc.right + 30 && e.clientY > rc.top - 30 && e.clientY < rc.bottom + 30;
        });
        if (target) attempt(pair, +target.dataset.pair, true); else retract();
        return;
      }
      drag = null; draw();
      tap(pair, side);
    });
    el.addEventListener('pointercancel', () => { drag = null; draw(); });
  }

  function tap(pair, side) {
    if (matched.has(pair)) { speakParts(pairs[pair].spoken, lang); return; }
    play('pop');
    if (selected && selected.side !== side) {
      const left = selected.side === 'left' ? selected.pair : pair;
      const right = selected.side === 'left' ? pair : selected.pair;
      selected = null;
      board.querySelectorAll('.m-card').forEach((c) => c.classList.remove('sel'));
      attempt(left, right, false);
    } else {
      selected = { pair, side };
      board.querySelectorAll('.m-card').forEach((c) => c.classList.toggle('sel', +c.dataset.pair === pair && c.dataset.side === side));
    }
  }

  function retract() {
    if (!drag) return;
    const d = drag, start = performance.now(), from = { ...d.to };
    const step = (now) => {
      if (drag !== d) return;
      const t = Math.min(1, (now - start) / 350);
      d.to = { x: from.x + (d.from.x - from.x) * t, y: from.y + (d.from.y - from.y) * t };
      draw();
      if (t < 1) requestAnimationFrame(step); else { drag = null; draw(); }
    };
    requestAnimationFrame(step);
  }

  function attempt(left, right, dragged) {
    if (left === right) {
      buzz(30); play('ting');
      drag = null;
      matched.add(left);
      [cardEl(left, 'left'), cardEl(left, 'right')].forEach((c) => c.classList.add('paired'));
      draw();
      setMood('happy');
      later(500, () => setMood('idle'));
      if (matched.size === pairs.length) levelDone(); else speakParts(pairs[left].spoken, lang);
    } else {
      buzz(); play('boing');
      shake(cardEl(right, 'right'));
      setMood('think');
      later(1500, () => setMood('idle'));
      speak(LANGS[lang].tryAgain, lang);
      if (dragged) retract();
    }
  }

  function levelDone() {
    levels++;
    fireworks(6);
    later(RISE * 1000, () => play('boom'));
    later(400, () => speak(LANGS[lang].praises[0], lang));
    later(3200, () => { kindIndex = (kindIndex + 1) % KINDS.length; newLevel(); });
  }

  const ro = new ResizeObserver(draw);
  ro.observe(board);
  newLevel();
  return () => { later.clear(); ro.disconnect(); };
}
