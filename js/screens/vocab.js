// Từ vựng (5 chữ đầu, mỗi chữ 3 từ).
// - vocabLesson: bước cuối bài, 3 phần liền nhau: Làm quen 3 thẻ → Nghe và chạm (3 lượt) → Cho chó con ăn (3 lượt).
// - vocabBoxScreen: trò "Hộp từ vựng" trong mục Trò chơi: chọn chữ, mở hộp, 3 thẻ bật ra, chạm để nghe.
import { ALPHABETS, splitWord } from '../data/letters.js';
import { vocabPic, VOCAB_LINES } from '../data/vocab.js';
import { settings, isCompleted } from '../store.js';
import { play, speak, speakParts, stopSpeaking, buzz } from '../audio.js';
import { shake } from '../ui/common.js';
import { mountPuppy } from '../ui/puppy.js';
import { fireworks, RISE } from '../ui/effects.js';
import { gameHeader, timerSet, shuffle, afterPaint, pickRandom } from '../ui/game.js';
import { LANGS } from '../data/letters.js';

const ROUNDS = 3;

/** Từ có tô màu chữ đang học. */
export const wordHTML = (w, letter) => splitWord(w, letter).map(({ ch, hit }) => hit ? `<b>${ch}</b>` : ch).join('');

function card(letter, item, i, extra = '') {
  return `<button class="vocab-card ${extra}" data-i="${i}" aria-label="${item.word}">
      <span class="v-pic" aria-hidden="true">${vocabPic(item)}</span>
      <span class="v-word">${wordHTML(item.word, letter)}</span>
      <span class="v-tick" aria-hidden="true">✓</span>
    </button>`;
}

const bounce = (el) => { el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); };

// ---------- Bước từ vựng cuối bài ----------

export function vocabLesson(el, letter, onDone) {
  const lang = letter.lang, L = VOCAB_LINES[lang], vi = lang === 'vi';
  const words = letter.vocab;
  let later = timerSet(), cleanupPart = null;

  el.innerHTML = `
    <div class="vocab" style="--c:${letter.color}">
      <div class="v-phases">
        <span data-p="0">👀 ${L.meetTitle}</span><span data-p="1">👂 ${L.listenTitle}</span><span data-p="2">🐶 ${L.feedTitle}</span>
      </div>
      <div class="v-body"></div>
    </div>`;
  const body = el.querySelector('.v-body');
  const phases = [meet, listen, feed];

  function run(p) {
    if (cleanupPart) cleanupPart();
    later.clear(); later = timerSet();
    stopSpeaking();
    el.querySelectorAll('.v-phases span').forEach((s) => {
      const k = +s.dataset.p;
      s.classList.toggle('cur', k === p); s.classList.toggle('done', k < p);
    });
    if (p >= phases.length) { onDone(); return; }
    body.innerHTML = '';
    cleanupPart = phases[p](() => run(p + 1)) || null;
  }

  // 1. Làm quen: đọc lần lượt 3 thẻ, rồi bé chạm để nghe lại; nghe hết thì sáng nút "Tiếp".
  function meet(next) {
    let auto = true;
    const heard = new Set();
    body.innerHTML = `
      <button class="prompt-btn small v-title">🔊 <span>${vi ? 'Từ có chữ' : 'Words with'} <b class="hand">${letter.lower}</b></span></button>
      <div class="vocab-grid n3">${words.map((w, i) => card(letter, w, i)).join('')}</div>
      <button class="next-btn" disabled>${vi ? 'Tiếp' : 'Next'} ▶</button>`;
    const cards = [...body.querySelectorAll('.vocab-card')], nextBtn = body.querySelector('.next-btn');
    const unlock = () => { if (nextBtn.disabled) { nextBtn.disabled = false; nextBtn.classList.add('ready'); } };
    const say = (i) => {
      heard.add(i); cards[i].classList.add('heard'); bounce(cards[i]);
      speak(words[i].word, lang);
      if (heard.size === cards.length) unlock();
    };
    speak(L.intro(letter.sound), lang);
    cards.forEach((c, i) => {
      later(2200 + i * 1900, () => { if (auto) say(i); });
      c.addEventListener('click', () => { auto = false; buzz(); say(i); });
    });
    later(2200 + cards.length * 1900, unlock);
    body.querySelector('.v-title').addEventListener('click', () => { auto = false; speak(L.intro(letter.sound), lang); });
    nextBtn.addEventListener('click', () => { play('pop'); next(); });
  }

  // 2. Nghe và chạm: máy đọc một từ, bé chạm đúng thẻ. 3 lượt, mỗi từ một lượt.
  function listen(next) {
    const order = shuffle(words.map((_, i) => i));
    let round = 0, locked = false;
    body.innerHTML = `
      <button class="prompt-btn small v-ask">🔊 <span></span></button>
      <div class="vocab-grid n3"></div>
      <div class="v-stars">${'<span>☆</span>'.repeat(ROUNDS)}</div>`;
    const grid = body.querySelector('.vocab-grid');
    const target = () => words[order[round]];
    const ask = () => speak(L.touch(target().word), lang);
    body.querySelector('.v-ask').addEventListener('click', ask);

    function newRound() {
      locked = false;
      body.querySelector('.v-ask span').textContent = L.touch(target().word);
      grid.innerHTML = shuffle(words.map((w, i) => ({ w, i }))).map(({ w, i }) => card(letter, w, i, 'pop-in no-word')).join('');
      grid.querySelectorAll('.vocab-card').forEach((c) => c.addEventListener('click', () => pick(c)));
      afterPaint(ask, later);
    }
    function pick(c) {
      if (locked) return;
      if (+c.dataset.i === order[round]) {
        locked = true;
        buzz(30); play('ting');
        c.classList.add('correct', 'heard');
        body.querySelectorAll('.v-stars span')[round].textContent = '⭐';
        round++;
        if (round >= ROUNDS) { fireworks(4); later(RISE * 1000, () => play('boom')); }
        // Đọc hết lời khen rồi mới sang lượt mới.
        later(500, () => speak(pickRandom(LANGS[lang].praises), lang).then(() => later(600, round >= ROUNDS ? next : newRound)));
      } else {
        buzz(); play('boing'); shake(c);
        later(300, () => speakParts([[LANGS[lang].tryAgain, 250], [L.touch(target().word), 100]], lang));
      }
    }
    newRound();
  }

  // 3. Cho chó con ăn: chó con muốn một thứ, bé kéo (hoặc chạm) đúng thẻ vào chó con. 3 lượt.
  function feed(next) {
    const order = shuffle(words.map((_, i) => i));
    let round = 0, locked = false;
    body.innerHTML = `
      <button class="prompt-btn small v-ask">🔊 <span></span></button>
      <div class="feed-row">
        <div class="vocab-grid n3 feed-cards"></div>
        <div class="feed-pup"><div class="pup"></div><div class="bowl" aria-hidden="true"></div><div class="bubble"></div></div>
      </div>
      <div class="v-stars">${'<span>☆</span>'.repeat(ROUNDS)}</div>`;
    const grid = body.querySelector('.feed-cards'), pupBox = body.querySelector('.feed-pup');
    const setMood = mountPuppy(body.querySelector('.pup'), { mood: 'idle', variant: 'tan', size: 170 });
    const bubble = body.querySelector('.bubble');
    const target = () => words[order[round]];
    const ask = () => speak(L.feed(target().word), lang);
    body.querySelector('.v-ask').addEventListener('click', ask);

    function newRound() {
      locked = false; setMood('idle');
      body.querySelector('.v-ask span').textContent = L.feed(target().word);
      bubble.innerHTML = vocabPic(target());
      bubble.classList.remove('show'); void bubble.offsetWidth; bubble.classList.add('show');
      grid.innerHTML = shuffle(words.map((w, i) => ({ w, i }))).map(({ w, i }) => card(letter, w, i, 'pop-in')).join('');
      grid.querySelectorAll('.vocab-card').forEach(bindDrag);
      if (round === 0) { speak(L.feedIntro, lang); later(1700, () => { if (round === 0 && !locked) ask(); }); }
      else afterPaint(ask, later);
    }

    const overPup = (x, y) => {
      const r = pupBox.getBoundingClientRect();
      return x > r.left - 40 && x < r.right + 40 && y > r.top - 40 && y < r.bottom + 40;
    };

    function bindDrag(c) {
      let start = null;
      c.addEventListener('pointerdown', (e) => {
        if (locked) return;
        e.preventDefault();
        c.setPointerCapture(e.pointerId);
        start = { x: e.clientX, y: e.clientY, moved: false };
        c.classList.add('dragging');
      });
      c.addEventListener('pointermove', (e) => {
        if (!start) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.hypot(dx, dy) > 12) start.moved = true;
        c.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
      });
      const end = (e) => {
        if (!start) return;
        const s = start; start = null;
        c.classList.remove('dragging');
        if (e.type === 'pointercancel') { c.style.transform = ''; return; }
        if (!s.moved || overPup(e.clientX, e.clientY)) give(c);
        else c.style.transform = '';
      };
      c.addEventListener('pointerup', end);
      c.addEventListener('pointercancel', end);
    }

    function give(c) {
      if (locked) return;
      if (+c.dataset.i === order[round]) {
        locked = true;
        // Thẻ bay vào miệng chó con rồi biến mất.
        const r = c.getBoundingClientRect(), p = pupBox.getBoundingClientRect();
        const cur = new DOMMatrix(getComputedStyle(c).transform);
        const dx = p.left + p.width / 2 - (r.left + r.width / 2) + cur.m41, dy = p.top + p.height * 0.45 - (r.top + r.height / 2) + cur.m42;
        c.classList.add('eaten');
        c.style.transform = `translate(${dx}px, ${dy}px) scale(0.15)`;
        bubble.classList.remove('show');
        later(450, () => { play('nom'); setMood('happy'); buzz(30); pupBox.classList.add('chomp'); });
        later(1100, () => pupBox.classList.remove('chomp'));
        body.querySelectorAll('.v-stars span')[round].textContent = '⭐';
        round++;
        const last = round >= ROUNDS;
        if (last) {
          later(900, () => { fireworks(6); play('woof'); });
          later(900 + RISE * 1000, () => play('boom'));
        }
        // Đọc hết "Ngon quá! …" rồi mới sang lượt mới.
        later(700, () => speakParts([[L.yum, 200], [target2(), 100]], lang).then(() => later(last ? 1200 : 600, last ? next : newRound)));
      } else {
        buzz(); play('boing'); shake(c); setMood('think');
        c.style.transform = '';
        later(1300, () => setMood('idle'));
        later(300, () => speakParts([[LANGS[lang].tryAgain, 250], [L.feed(target().word), 100]], lang));
      }
    }
    // Sau khi ăn, đọc lại tên thứ vừa cho (round đã tăng nên lấy lượt trước).
    const target2 = () => words[order[round - 1]].word;
    newRound();
  }

  run(0);
  return () => { later.clear(); if (cleanupPart) cleanupPart(); };
}

// ---------- Trò "Hộp từ vựng" ----------

export function vocabBoxScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const lang = settings.lang, L = VOCAB_LINES[lang];
  const letters = ALPHABETS[lang].filter((l) => l.vocab.length);
  const later = timerSet();
  let current = null, open = false;

  view.innerHTML = `
    ${gameHeader('🎁 ' + L.box, { pup: false })}
    <div class="vbox-screen">
      <div class="vbox-tabs">${letters.map((l) => `<button class="vbox-tab hand" data-id="${l.id}" style="--c:${l.color}">${l.lower}${isCompleted(l) ? '<i>⭐</i>' : ''}</button>`).join('')}</div>
      <div class="vbox-stage">
        <div class="vocab-grid n3 vbox-cards"></div>
        <button class="vbox" aria-label="${L.box}">
          <span class="lid"><i class="bow"></i></span><span class="base"><b class="hand"></b></span>
        </button>
      </div>
    </div>`;
  const box = view.querySelector('.vbox'), cardsEl = view.querySelector('.vbox-cards');
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go(params.back || 'games'); });
  view.querySelectorAll('.vbox-tab').forEach((t) => t.addEventListener('click', () => { play('pop'); choose(letters.find((l) => l.id === +t.dataset.id)); }));
  box.addEventListener('click', () => { if (!open) openBox(); else { play('pop'); bounce(box); closeBox(); } });

  function choose(l) {
    current = l;
    view.querySelectorAll('.vbox-tab').forEach((t) => t.classList.toggle('on', +t.dataset.id === l.id));
    box.style.setProperty('--c', l.color);
    box.querySelector('.base b').textContent = l.lower;
    if (open) { closeBox(); later(380, openBox); } else openBox();
  }

  function closeBox() {
    open = false;
    box.classList.remove('open');
    cardsEl.querySelectorAll('.vocab-card').forEach((c) => c.classList.add('back-in'));
    later(350, () => { if (!open) cardsEl.innerHTML = ''; });
  }

  function openBox() {
    open = true;
    play('ting');
    box.classList.add('open');
    const l = current;
    cardsEl.style.setProperty('--c', l.color);
    cardsEl.innerHTML = l.vocab.map((w, i) => card(l, w, i, 'from-box')).join('');
    const cards = [...cardsEl.querySelectorAll('.vocab-card')];
    cards.forEach((c, i) => {
      c.style.animationDelay = `${i * 0.12}s`;
      c.addEventListener('click', () => { buzz(); bounce(c); c.classList.add('heard'); speak(l.vocab[i].word, lang); });
    });
    // Đọc tên chữ rồi lần lượt 3 từ.
    speakParts([[l.sound, 400], ...l.vocab.map((w) => [w.word, 500])], lang);
  }

  current = letters[0];
  box.style.setProperty('--c', current.color);
  box.querySelector('.base b').textContent = current.lower;
  view.querySelector('.vbox-tab').classList.add('on');
  speak(L.boxIntro, lang);
  return () => later.clear();
}
