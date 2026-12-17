// Bài học một chữ, 5 bước liền mạch:
// 1 gặp chữ → 2 nhận chữ (3 lượt chữ thường + 3 lượt chữ hoa) → 3 tô chữ thường → 4 tô chữ hoa → 5 xong.
// Bước đang học dở được lưu; mở lại thì vào đúng bước đó.
import { ALPHABETS, LANGS, confusable, splitWord } from '../data/letters.js';
import { isCompleted, lessonStep, setLessonStep, complete, recordReview } from '../store.js';
import { play, speak, speakParts, stopSpeaking, buzz, preloadSpeech } from '../audio.js';
import { puppySVG, mountPuppy } from '../ui/puppy.js';
import { illus, houseButton, shake } from '../ui/common.js';
import { fireworks, petals, RISE } from '../ui/effects.js';
import { afterPaint } from '../ui/game.js';
import { createTraceBoard } from '../trace.js';

const STEPS = [
  { n: 1, icon: '👀' }, { n: 2, icon: '🔍' }, { n: 3, glyph: 'lower' }, { n: 4, glyph: 'upper' }, { n: 5, icon: '⭐' },
];

export function lessonScreen(view, params, { go, setFaded }) {
  const alphabet = ALPHABETS[params.lang] || ALPHABETS.vi;
  let letter = alphabet[params.id] || alphabet[0];
  let step = lessonStep(letter) || 1;
  let stepCleanup = null, vocabSeen = false;
  const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  view.innerHTML = `
    <header class="top-bar lesson-head">
      ${houseButton('Về bản đồ')}
      <div class="step-dots" aria-live="polite"></div>
      <div class="lesson-letter"></div>
    </header>
    <div class="step-host"></div>`;
  const host = view.querySelector('.step-host');
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go('map'); });

  function header() {
    view.querySelector('.lesson-letter').innerHTML = `<span style="--c:${letter.color}">${letter.lower}</span>`;
    view.querySelector('.step-dots').innerHTML = STEPS.map((s) => {
      const passed = s.n < step || step === 5, cur = s.n === step;
      const inner = passed && s.n !== 5 ? '✓'
        : s.glyph ? `<span class="hand">${s.glyph === 'lower' ? letter.lower : letter.upper}</span>` : s.icon;
      return `<span class="dot ${passed ? 'passed' : ''} ${cur ? 'cur' : ''}" style="--c:${letter.color}">${inner}</span>`;
    }).join('');
    view.querySelector('.step-dots').setAttribute('aria-label', `Bước ${step} trên 5`);
  }

  function saveStep() {
    if (!isCompleted(letter) && step !== 5) setLessonStep(letter, step);
  }

  function show() {
    stopSpeaking();
    if (stepCleanup) { stepCleanup(); stepCleanup = null; }
    host.innerHTML = '';
    host.className = `step-host step-${step}`;
    header();
    preloadSpeech([...letter.pageParts.map(([t]) => t), letter.findPrompt(false), letter.findPrompt(true),
      letter.tracePrompt(false), letter.tracePrompt(true), LANGS[letter.lang].tryAgain], letter.lang);
    setFaded(step === 2 || step === 3 || step === 4);
    const el = document.createElement('div');
    el.className = 'step';
    host.appendChild(el);
    if (step === 1) stepCleanup = meetStep(el, letter, () => goTo(2));
    else if (step === 2) stepCleanup = recognizeStep(el, letter, () => goTo(3));
    else if (step === 3 || step === 4) {
      const board = createTraceBoard(el, { letter, uppercase: step === 4, onDone: () => goTo(step + 1) });
      stepCleanup = () => board.destroy();
    } else if (letter.vocab.length && !vocabSeen) {
      // Cuối bài: xem từ vựng của chữ vừa học rồi mới tới màn chúc mừng.
      stepCleanup = vocabPage(el, letter, () => { vocabSeen = true; show(); });
    } else stepCleanup = doneStep(el, letter, next(), startNext, () => go('map'));
  }

  function goTo(n) {
    step = n;
    if (n === 5) complete(letter); else saveStep();
    show();
  }

  const next = () => alphabet[letter.id + 1] || null;
  function startNext() {
    const n = next();
    if (!n) return;
    letter = n;
    vocabSeen = false;
    step = lessonStep(letter) || 1;
    history.replaceState(null, '', `#lesson/${letter.lang}/${letter.id}`);
    saveStep();
    show();
  }

  saveStep();
  show();
  return () => { timers.forEach(clearTimeout); if (stepCleanup) stepCleanup(); };
}

// ---------- Bước 1: gặp chữ ----------

function meetStep(el, letter, onNext) {
  const vi = letter.lang === 'vi';
  el.innerHTML = `
    <div class="meet" style="--c:${letter.color}">
      <div class="dots-bg"></div>
      <button class="meet-letters" aria-label="${letter.name}"><span>${letter.upper}</span><span>${letter.lower}</span></button>
      <button class="meet-photo" aria-label="${letter.word}">${illus(letter, 0, { border: 6, cls: 'big' })}</button>
      <div class="meet-word">${letter.word}</div>
      <button class="next-btn" disabled>${vi ? 'Tiếp' : 'Next'} ▶</button>
    </div>`;
  const nextBtn = el.querySelector('.next-btn');
  const t = setTimeout(() => { nextBtn.disabled = false; nextBtn.classList.add('ready'); }, 4000);
  speakParts(letter.pageParts, letter.lang);
  el.querySelector('.meet-letters').addEventListener('click', () => { buzz(); speak(letter.sound, letter.lang); });
  const photo = el.querySelector('.meet-photo');
  photo.addEventListener('click', () => {
    buzz(); speak(letter.word, letter.lang);
    photo.classList.remove('spin'); void photo.offsetWidth; photo.classList.add('spin');
  });
  nextBtn.addEventListener('click', () => { play('pop'); onNext(); });
  return () => clearTimeout(t);
}

// ---------- Trang từ vựng (cuối bài, trước màn chúc mừng) ----------
// 5 thẻ hình, chữ đang học được tô màu trong từ. Máy đọc lần lượt từng thẻ một lượt,
// sau đó bé chạm thẻ nào thì nghe từ đó. Nút "Tiếp" sáng lên khi đã nghe hết.

function vocabPage(el, letter, onNext) {
  const vi = letter.lang === 'vi';
  const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));
  let auto = true;
  const heard = new Set();
  const wordHTML = (w) => splitWord(w, letter).map(({ ch, hit }) => hit ? `<b>${ch}</b>` : ch).join('');
  el.innerHTML = `
    <div class="vocab" style="--c:${letter.color}">
      <button class="vocab-title prompt-btn small" aria-label="Nghe lại">🔊 <span>${vi ? `Từ có chữ <b class="hand">${letter.lower}</b>` : `Words with <b class="hand">${letter.lower}</b>`}</span></button>
      <div class="vocab-grid">${letter.vocab.map((v, i) => `
        <button class="vocab-card" data-i="${i}" aria-label="${v.word}">
          <span class="v-pic" aria-hidden="true">${v.emoji}</span>
          <span class="v-word">${wordHTML(v.word)}</span>
          <span class="v-tick" aria-hidden="true">✓</span>
        </button>`).join('')}
      </div>
      <button class="next-btn" disabled>${vi ? 'Tiếp' : 'Next'} ▶</button>
    </div>`;
  const cards = [...el.querySelectorAll('.vocab-card')];
  const nextBtn = el.querySelector('.next-btn');
  const unlock = () => { if (nextBtn.disabled) { nextBtn.disabled = false; nextBtn.classList.add('ready'); } };
  const mark = (i) => {
    heard.add(i);
    cards[i].classList.add('heard');
    if (heard.size === cards.length) unlock();
  };
  const bounce = (card) => { cards.forEach((c) => c.classList.remove('bounce')); void card.offsetWidth; card.classList.add('bounce'); };

  // Đọc giới thiệu rồi lần lượt từng thẻ.
  speak(letter.vocabIntro, letter.lang);
  cards.forEach((card, i) => later(2200 + i * 1900, () => {
    if (!auto) return;
    bounce(card); mark(i);
    speak(letter.vocab[i].word, letter.lang);
  }));
  later(2200 + cards.length * 1900, () => { auto = false; unlock(); });

  cards.forEach((card, i) => card.addEventListener('click', () => {
    auto = false;
    buzz(); bounce(card); mark(i);
    speak(letter.vocab[i].word, letter.lang);
  }));
  el.querySelector('.vocab-title').addEventListener('click', () => { auto = false; speak(letter.vocabIntro, letter.lang); });
  nextBtn.addEventListener('click', () => { play('pop'); onNext(); });
  return () => timers.forEach(clearTimeout);
}

// ---------- Bước 2: nhận chữ ----------

const ROUNDS = 6, LOWER_ROUNDS = 3;

function recognizeStep(el, letter, onNext) {
  const vi = letter.lang === 'vi';
  const alphabet = ALPHABETS[letter.lang];
  let round = 0, upper = false, locked = false, gone = false;
  const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  el.innerHTML = `
    <div class="recognize">
      <button class="prompt-btn" aria-label="Nghe lại"></button>
      <div class="tiles"></div>
      <div class="star-groups"></div>
    </div>
    <div class="corner-pup"></div>`;
  const setMood = mountPuppy(el.querySelector('.corner-pup'), { mood: 'idle', variant: 'tan', size: 110 });
  const prompt = () => letter.findPrompt(upper);
  const ask = () => speak(prompt(), letter.lang);
  el.querySelector('.prompt-btn').addEventListener('click', ask);

  function stars() {
    const group = (label, from, to) => `<div class="star-group"><span class="hand">${label}</span>${
      Array.from({ length: to - from }, (_, k) => `<span class="st">${from + k < round ? '⭐' : '☆'}</span>`).join('')}</div>`;
    el.querySelector('.star-groups').innerHTML = group(letter.lower, 0, LOWER_ROUNDS) + group(letter.upper, LOWER_ROUNDS, ROUNDS);
  }

  function newRound() {
    upper = round >= LOWER_ROUNDS;
    locked = false;
    const picked = [letter];
    for (const o of [...alphabet].sort(() => Math.random() - 0.5)) {
      if (picked.length >= 3) break;
      if (picked.every((p) => !confusable(p, o))) picked.push(o);
    }
    picked.sort(() => Math.random() - 0.5);
    el.querySelector('.prompt-btn').innerHTML = `🔊 <span>${vi
      ? (upper ? `Chữ ${letter.upper} hoa đâu nhỉ?` : `Chữ ${letter.lower} đâu nhỉ?`)
      : (upper ? `Where is big ${letter.upper}?` : `Where is ${letter.lower}?`)}</span>`;
    const tiles = el.querySelector('.tiles');
    tiles.innerHTML = picked.map((p) => `<button class="tile" style="--c:${p.color}" data-id="${p.id}" aria-label="${p.name}${upper ? ' hoa' : ''}">${upper ? p.upper : p.lower}</button>`).join('');
    tiles.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => pick(t)));
    stars();
    afterPaint(() => { if (!gone) ask(); }, later);
  }

  function pick(tile) {
    if (locked) return;
    if (+tile.dataset.id === letter.id) {
      locked = true;
      play('woof'); buzz(30);
      tile.classList.add('correct');
      setMood('happy');
      fireworks(3);
      round++;
      stars();
      later(700, () => speak(letter.praisePhrase(), letter.lang));
      later(2100, () => { if (round < ROUNDS) el.querySelectorAll('.tiles .tile').forEach((t) => t.classList.add('leaving')); });
      later(2400, () => { setMood('idle'); if (round >= ROUNDS) onNext(); else newRound(); });
    } else {
      play('boing'); buzz();
      recordReview(letter, false);
      shake(tile);
      setMood('think');
      later(1500, () => setMood('idle'));
      later(350, () => speakParts([[LANGS[letter.lang].tryAgain, 300], [prompt(), 100]], letter.lang));
    }
  }

  newRound();
  return () => { gone = true; timers.forEach(clearTimeout); };
}

// ---------- Bước 5: hoàn thành ----------

function doneStep(el, letter, next, onNext, onMap) {
  const vi = letter.lang === 'vi';
  el.innerHTML = `
    <div class="done">
      <div class="done-row">
        <span class="done-pup">${puppySVG({ mood: 'happy', size: 150 })}</span>
        <span class="done-card" style="--c:${letter.color}"><span>${letter.upper}</span><span>${letter.lower}</span></span>
        ${illus(letter, 150, { border: 5, cls: 'done-photo' })}
      </div>
      <div class="done-text">${vi ? `Giỏi quá! Xong chữ ${letter.lower}!` : `Great job! You learned ${letter.lower}!`}</div>
      <div class="done-buttons">
        ${next ? `<button class="pill-btn green next">${vi ? 'Học chữ' : 'Next:'} <span class="hand">${next.lower}</span> ▶</button>` : ''}
        <button class="pill-btn orange map">🗺️ ${vi ? 'Bản đồ' : 'Map'}</button>
      </div>
      <div class="fly-star" aria-hidden="true">⭐</div>
    </div>`;
  const timers = [];
  play('fanfare'); buzz(40);
  fireworks(7); petals();
  timers.push(setTimeout(() => play('boom'), RISE * 1000 + 200));
  timers.push(setTimeout(() => speak(vi ? `Giỏi quá! Bé đã học xong chữ ${letter.sound}!` : `Great job! You learned the letter ${letter.sound}!`, letter.lang), 1200));
  timers.push(setTimeout(() => el.querySelector('.fly-star').classList.add('flown'), 1600));
  el.querySelector('.next')?.addEventListener('click', () => { play('pop'); onNext(); });
  el.querySelector('.map').addEventListener('click', () => { play('pop'); onMap(); });
  return () => timers.forEach(clearTimeout);
}
