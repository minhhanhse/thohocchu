// Trò "Tìm chữ" / "Tìm số": máy đọc "Tìm chữ bờ", bé chạm đúng ô trong 3 ô to.
// Chọn sai không bị chê, không bị trừ điểm. Đủ 10 sao thì chúc mừng lớn rồi chơi tiếp.
import { ALPHABETS, LANGS, confusable } from '../data/letters.js';
import { NUMBERS, CONFUSABLE_NUMBERS, BIG_CELEBRATION } from '../data/numbers.js';
import { settings, recordReview, markNumberLearned } from '../store.js';
import { play, speak, speakParts, buzz } from '../audio.js';
import { shake } from '../ui/common.js';
import { fireworks, RISE } from '../ui/effects.js';
import { gameHeader, setStars, cornerPup, celebrate, timerSet, pickRandom, shuffle, afterPaint } from '../ui/game.js';

const GOAL = 10;

export function findScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const numbers = params.kind === 'numbers';
  const lang = settings.lang, vi = lang === 'vi';
  const items = numbers ? NUMBERS[lang] : ALPHABETS[lang];
  const later = timerSet();
  let target = null, stars = 0, locked = false;

  const alike = (a, b) => a.id === b.id || (numbers
    ? CONFUSABLE_NUMBERS.some((g) => g.includes(a.lower) && g.includes(b.lower))
    : confusable(a, b));

  view.innerHTML = `
    ${gameHeader(numbers ? (vi ? '🎈 Tìm số' : '🎈 Find the number') : (vi ? '🔍 Tìm chữ' : '🔍 Find'), { goal: GOAL, pup: false })}
    <div class="recognize">
      <button class="prompt-btn" aria-label="Nghe lại">🔊 <span></span></button>
      <div class="tiles"></div>
    </div>`;
  const setMood = cornerPup(view);
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go(params.back || 'games'); });
  const ask = () => speak(target.findPrompt(false), lang);
  view.querySelector('.prompt-btn').addEventListener('click', ask);

  function newRound() {
    const answer = pickRandom(items.filter((x) => !target || x.id !== target.id));
    const picked = [answer];
    for (const o of shuffle(items)) {
      if (picked.length >= 3) break;
      if (picked.every((p) => !alike(p, o))) picked.push(o);
    }
    target = answer;
    locked = false;
    view.querySelector('.prompt-btn span').textContent = numbers
      ? (vi ? `Số ${answer.sound} đâu nhỉ?` : `Where is ${answer.sound}?`)
      : (vi ? `Chữ ${answer.lower} đâu nhỉ?` : `Where is ${answer.lower}?`);
    const tiles = view.querySelector('.tiles');
    tiles.innerHTML = shuffle(picked).map((p) => `<button class="tile" style="--c:${p.color}" data-id="${p.id}" aria-label="${p.name}">${p.lower}</button>`).join('');
    tiles.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => pick(t)));
    afterPaint(ask, later);
  }

  // Ô cũ thu nhỏ, mờ đi trước khi đổi sang lượt mới.
  const leave = () => view.querySelectorAll('.tiles .tile').forEach((t) => t.classList.add('leaving'));

  function pick(tile) {
    if (locked) return;
    if (+tile.dataset.id === target.id) {
      locked = true;
      buzz(30);
      tile.classList.add('correct');
      setMood('happy');
      if (numbers) markNumberLearned(target); else recordReview(target, true);
      stars++;
      setStars(view, stars);
      if (stars >= GOAL) {
        play('fanfare'); fireworks(8);
        later(750, () => play('boom'));
        later(800, () => celebrate(view, BIG_CELEBRATION[lang]));
        // Đọc hết lời chúc mừng rồi mới sang lượt mới.
        later(1200, () => speak(BIG_CELEBRATION[lang], lang).then(() => later(900, () => {
          leave();
          later(300, () => { stars = 0; setStars(view, 0); setMood('idle'); newRound(); });
        })));
      } else {
        play('woof'); fireworks(3);
        later(RISE * 1000, () => play('boom'));
        // Đọc hết lời khen, nghỉ một chút, rồi mới đổi ô và hỏi câu mới.
        later(900, () => speak(pickRandom(LANGS[lang].praises), lang).then(() => later(600, () => {
          leave();
          later(300, () => { setMood('idle'); newRound(); });
        })));
      }
    } else {
      play('boing'); buzz();
      if (!numbers) recordReview(target, false);
      shake(tile);
      setMood('think');
      later(1500, () => setMood('idle'));
      later(350, () => speakParts([[LANGS[lang].tryAgain, 300], [target.findPrompt(false), 100]], lang));
    }
  }

  newRound();
  return () => later.clear();
}
