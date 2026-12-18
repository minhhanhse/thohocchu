// Trò "Điền chữ": thấy ảnh và từ bị thiếu một chữ (áo → _o), bé chọn chữ đúng trong 3 ô để điền vào chỗ trống.
// Dùng các từ vựng có ảnh của 5 chữ đầu. Chọn sai không bị chê. Đủ 10 sao thì chúc mừng lớn rồi chơi tiếp.
import { ALPHABETS, LANGS, confusable, baseLetter } from '../data/letters.js';
import { vocabPic } from '../data/vocab.js';
import { BIG_CELEBRATION } from '../data/numbers.js';
import { settings, recordReview } from '../store.js';
import { play, speak, speakParts, buzz } from '../audio.js';
import { shake } from '../ui/common.js';
import { fireworks, RISE } from '../ui/effects.js';
import { gameHeader, setStars, cornerPup, celebrate, timerSet, pickRandom, shuffle, afterPaint } from '../ui/game.js';

const GOAL = 10;

export const FILL_LINES = {
  vi: { title: '✍️ Điền chữ', ask: (w) => `${w}. Thiếu chữ gì nhỉ?`, sub: 'Chữ nào còn thiếu?' },
  en: { title: '✍️ Fill in', ask: (w) => `${w}. Which letter is missing?`, sub: 'Which letter is missing?' },
};

// Dấu thanh của một chữ (sắc, huyền, hỏi, ngã, nặng), để chữ nhiễu cũng mang cùng dấu: áo → á / ắ / ấ.
const TONES = /[̣̀́̃̉]/;
function withTone(ch, toneOf) {
  const tone = toneOf.normalize('NFD').match(TONES);
  if (!tone || !/[aăâeêioôơuưy]/.test(ch)) return ch;
  return (ch.normalize('NFD') + tone[0]).normalize('NFC');
}

/** Một câu hỏi: từ, ảnh, vị trí chỗ trống, chữ đúng và 2 chữ nhiễu. */
export function fillQuestions(lang) {
  const letters = ALPHABETS[lang].filter((l) => l.vocab.length);
  const out = [];
  for (const letter of letters) {
    for (const item of letter.vocab) {
      const chars = [...item.word];
      const at = lang === 'vi' ? chars.findIndex((c) => baseLetter(c) === letter.lower) : 0;
      if (at < 0) continue;
      out.push({ letter, item, chars, at, answer: chars[at] });
    }
  }
  return { questions: out, letters };
}

export function fillScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const lang = settings.lang, L = FILL_LINES[lang];
  const { questions, letters } = fillQuestions(lang);
  const later = timerSet();
  let q = null, stars = 0, locked = false;

  view.innerHTML = `
    ${gameHeader(L.title, { goal: GOAL, pup: false })}
    <div class="recognize fill">
      <button class="prompt-btn" aria-label="Nghe lại">🔊 <span>${L.sub}</span></button>
      <div class="fill-card"><div class="fill-pic"></div><div class="fill-word"></div></div>
      <div class="tiles"></div>
    </div>`;
  const setMood = cornerPup(view);
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go(params.back || 'games'); });
  const ask = () => speak(L.ask(q.item.word), lang);
  view.querySelector('.prompt-btn').addEventListener('click', ask);

  function wordHTML(filled) {
    return q.chars.map((c, i) => {
      if (i !== q.at) return c === ' ' ? '<i class="gap"></i>' : `<span>${c}</span>`;
      return filled ? `<span class="hit filled" style="--c:${q.letter.color}">${c}</span>` : '<span class="blank" aria-label="chỗ trống">?</span>';
    }).join('');
  }

  function newRound() {
    q = pickRandom(questions.filter((x) => !q || x.item.word !== q.item.word));
    locked = false;
    const others = shuffle(letters.filter((l) => l.id !== q.letter.id && !confusable(l, q.letter))).slice(0, 2);
    const choices = shuffle([
      { ch: q.answer, ok: true, color: q.letter.color },
      ...others.map((l) => ({ ch: lang === 'vi' ? withTone(l.lower, q.answer) : l.lower, ok: false, color: l.color })),
    ]);
    view.querySelector('.fill-pic').innerHTML = vocabPic(q.item);
    view.querySelector('.fill-word').innerHTML = wordHTML(false);
    const tiles = view.querySelector('.tiles');
    tiles.innerHTML = choices.map((c) => `<button class="tile" style="--c:${c.color}" data-ok="${c.ok ? 1 : 0}" aria-label="${c.ch}">${c.ch}</button>`).join('');
    tiles.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => pick(t)));
    afterPaint(ask, later);
  }

  const leave = () => view.querySelectorAll('.tiles .tile, .fill-card').forEach((t) => t.classList.add('leaving'));
  const reset = () => view.querySelector('.fill-card').classList.remove('leaving');

  function pick(tile) {
    if (locked) return;
    if (tile.dataset.ok === '1') {
      locked = true;
      buzz(30);
      tile.classList.add('correct');
      view.querySelector('.fill-word').innerHTML = wordHTML(true);
      setMood('happy');
      recordReview(q.letter, true);
      stars++;
      setStars(view, stars);
      const vi = lang === 'vi';
      const say = [[pickRandom(LANGS[lang].praises), 250], [vi ? `Chữ ${q.letter.sound}` : q.letter.sound, 300], [q.item.word, 100]];
      const big = stars >= GOAL;
      if (big) { play('fanfare'); fireworks(8); later(750, () => play('boom')); }
      else { play('woof'); fireworks(3); later(RISE * 1000, () => play('boom')); }
      // Đọc hết lời khen và từ vừa điền rồi mới sang câu mới.
      later(700, () => speakParts(say, lang).then(() => {
        if (!big) return later(600, next);
        celebrate(view, BIG_CELEBRATION[lang]);
        speak(BIG_CELEBRATION[lang], lang).then(() => later(900, () => { stars = 0; setStars(view, 0); next(); }));
      }));
    } else {
      play('boing'); buzz();
      recordReview(q.letter, false);
      shake(tile);
      setMood('think');
      later(1500, () => setMood('idle'));
      later(350, () => speakParts([[LANGS[lang].tryAgain, 300], [L.ask(q.item.word), 100]], lang));
    }
  }
  function next() { leave(); later(300, () => { reset(); setMood('idle'); newRound(); }); }

  newRound();
  return () => later.clear();
}
