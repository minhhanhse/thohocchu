// Học số: bảng số 0–10 (chữ số to + tháp khối đếm), 3 nút to (Tìm số, Tô số, Làm toán),
// và trang từng số: chạm đồ vật để đếm "một, hai, ba…", chạm tháp khối để đếm cùng.
import { NUMBERS } from '../data/numbers.js';
import { settings, isNumberLearned } from '../store.js';
import { play, speak, speakParts, buzz, preloadSpeech } from '../audio.js';
import { mountPuppy } from '../ui/puppy.js';
import { houseButton, illus, squish } from '../ui/common.js';
import { tower, timerSet } from '../ui/game.js';

export function numbersScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const vi = settings.lang === 'vi';
  const list = NUMBERS[settings.lang];
  view.innerHTML = `
    <header class="top-bar">
      ${houseButton()}
      <h2>🔢 ${vi ? 'Học số' : 'Numbers'}</h2>
      <span class="pup-slot" role="button" aria-label="Bạn chó con"></span>
    </header>
    <div class="scroll-body">
      <div class="menu-row">
        <button class="menu-btn" data-go="find" style="--c:#b399f2">🎈 ${vi ? 'Tìm số' : 'Play'}</button>
        <button class="menu-btn" data-go="trace" style="--c:#8cd980">✏️ ${vi ? 'Tô số' : 'Trace'}</button>
        <button class="menu-btn" data-go="math" style="--c:#ff8c8c">➕ ${vi ? 'Làm toán' : 'Maths'}</button>
      </div>
      <div class="num-grid">
        ${list.map((n) => `<button class="num-tile" style="--c:${n.color}" data-id="${n.id}" aria-label="${n.name}">
            <span class="digit">${n.lower}</span>
            ${tower(n.value, 13, 5)}
            <span class="obj">${n.emoji}</span>
            ${isNumberLearned(n) ? '<span class="learned">⭐</span>' : ''}
          </button>`).join('')}
      </div>
    </div>`;
  const setMood = mountPuppy(view.querySelector('.pup-slot'), { mood: 'wave', variant: 'tan', size: 64 });
  const t = setTimeout(() => setMood('idle'), 2500);
  view.querySelector('.pup-slot').addEventListener('click', () => {
    setMood('happy'); play('woof'); setTimeout(() => setMood('idle'), 1500);
  });
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go('home'); });
  view.querySelectorAll('.menu-btn').forEach((b) => squish(b, () => {
    const to = b.dataset.go;
    go(to, to === 'math' ? { back: 'numbers' } : { kind: 'numbers', back: 'numbers' });
  }));
  view.querySelectorAll('.num-tile').forEach((b) => b.addEventListener('click', () => {
    play('pop');
    go('number', { lang: settings.lang, id: +b.dataset.id });
  }));
  return () => clearTimeout(t);
}

/** Trang một số: chữ số to, tháp khối, đồ vật để đếm, cụm từ. ◀ ▶ để qua số khác. */
export function numberScreen(view, params, { go }) {
  const list = NUMBERS[params.lang] || NUMBERS.vi;
  let num = list[params.id] || list[0];
  const later = timerSet();
  let counted = [], towerRound = 0;

  function render() {
    counted = [];
    towerRound++;
    const names = list;
    const n = num.value;
    const perRow = Math.min(Math.max(n, 1), 5);
    view.innerHTML = `
      <div class="num-page" style="--c:${num.color}">
        <div class="dots-bg"></div>
        <header class="top-bar">${houseButton('Về bảng số')}<span style="flex:1"></span></header>
        <div class="np-main">
          <div class="np-top">
            <button class="np-digit hand" aria-label="${num.name}">${num.lower}</button>
            <button class="np-tower" aria-label="Tháp ${n} khối, chạm để đếm">${tower(n, 34, 5)}</button>
          </div>
          <div class="np-objects" style="--per:${perRow}">
            ${n === 0 ? illus(num, 0, { border: 6, cls: 'np-basket' })
              : Array.from({ length: n }, (_, i) => `<button class="np-obj" data-i="${i}" aria-label="Chạm để đếm">${illus(num, 0, { circle: true, border: 3 })}<span class="np-count"></span></button>`).join('')}
          </div>
          <div class="np-word hand">${num.word}</div>
        </div>
        <button class="round-btn np-prev" aria-label="Số trước" ${num.id === 0 ? 'hidden' : ''}>◀</button>
        <button class="round-btn np-next" aria-label="Số sau" ${num.id === list.length - 1 ? 'hidden' : ''}>▶</button>
      </div>`;
    view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go('numbers'); });
    view.querySelector('.np-prev').addEventListener('click', () => move(-1));
    view.querySelector('.np-next').addEventListener('click', () => move(1));
    const digit = view.querySelector('.np-digit');
    digit.addEventListener('click', () => {
      buzz(); speak(num.sound, num.lang);
      digit.classList.remove('popped'); void digit.offsetWidth; digit.classList.add('popped');
    });
    view.querySelector('.np-tower').addEventListener('click', countTower);
    view.querySelectorAll('.np-obj').forEach((o) => o.addEventListener('click', () => count(o)));
    preloadSpeech(names.map((x) => x.sound).concat(names.map((x) => x.sound + '!'), [num.word]), num.lang);
    speakParts(num.pageParts, num.lang);
  }

  function move(d) {
    const next = list[num.id + d];
    if (!next) return;
    play('pop');
    num = next;
    history.replaceState(null, '', `#number/${num.lang}/${num.id}`);
    render();
  }

  function count(el) {
    buzz();
    const i = +el.dataset.i;
    const order = counted.indexOf(i);
    if (order >= 0) { speak(list[order + 1].sound, num.lang); return; }
    counted.push(i);
    el.classList.add('counted');
    el.querySelector('.np-count').textContent = counted.length;
    const spoken = list[counted.length].sound + '!';
    if (counted.length === num.value) {
      play('ting');
      speakParts([[spoken, 500], [num.word, 100]], num.lang);
      const round = towerRound;
      later(4000, () => {
        if (round !== towerRound) return;
        counted = [];
        view.querySelectorAll('.np-obj').forEach((o) => { o.classList.remove('counted'); o.querySelector('.np-count').textContent = ''; });
      });
    } else {
      speak(spoken, num.lang);
    }
  }

  function countTower() {
    buzz();
    const round = ++towerRound;
    const total = num.value;
    if (!total) { speak(num.sound, num.lang); return; }
    const cubes = [...view.querySelectorAll('.np-tower .cube')].sort((a, b) => a.dataset.i - b.dataset.i);
    for (let i = 0; i < total; i++) {
      later(i * 700, () => {
        if (round !== towerRound) return;
        cubes.forEach((c) => c.classList.toggle('bounce', c === cubes[i]));
        play('pop');
        speak(list[i + 1].sound + '!', num.lang);
      });
    }
    later(total * 700, () => { if (round === towerRound) cubes.forEach((c) => c.classList.remove('bounce')); });
  }

  render();
  return () => later.clear();
}
