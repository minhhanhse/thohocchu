// Trò "Lật thẻ tìm cặp": thẻ úp, bé lật hai thẻ để tìm cặp chữ ↔ ảnh. Chỉ dùng chữ đã hoàn thành,
// ưu tiên chữ hay sai hoặc lâu chưa ôn. 3 cặp (6 thẻ), sau 3 màn lên 4 cặp (8 thẻ).
import { LANGS } from '../data/letters.js';
import { settings, reviewLetters, recordReview } from '../store.js';
import { play, speak, speakParts } from '../audio.js';
import { illus } from '../ui/common.js';
import { fireworks, RISE } from '../ui/effects.js';
import { gameHeader, cornerPup, timerSet, shuffle, paw } from '../ui/game.js';

export function memoryScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const lang = settings.lang, vi = lang === 'vi';
  const later = timerSet();
  let levels = 0, cards = [], open = [], matched = new Set(), busy = false;

  view.innerHTML = `${gameHeader(vi ? 'Lật thẻ' : 'Memory', { pup: false })}<div class="mem-board"></div>`;
  const setMood = cornerPup(view);
  const board = view.querySelector('.mem-board');
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go(params.back || 'games'); });

  function newLevel() {
    const pairs = levels >= 3 ? 4 : 3;
    const letters = reviewLetters(lang, pairs);
    cards = shuffle(letters.flatMap((l, i) => [{ id: i * 2, letter: l, picture: false }, { id: i * 2 + 1, letter: l, picture: true }]));
    open = []; matched = new Set(); busy = false;
    board.style.setProperty('--cols', cards.length > 6 ? 4 : 3);
    board.innerHTML = cards.map((c) => `<button class="mem-card" data-id="${c.id}" aria-label="Thẻ úp">
        <span class="inner">
          <span class="back">${paw(54, 'rgba(255,255,255,0.9)')}</span>
          <span class="front" style="--c:${c.letter.color}">${c.picture ? illus(c.letter, 0, { cls: 'mem-pic' }) : `<span class="hand">${c.letter.lower}</span>`}</span>
        </span></button>`).join('');
    board.querySelectorAll('.mem-card').forEach((b) => b.addEventListener('click', () => flip(b)));
    speak(vi ? 'Lật thẻ tìm cặp nào!' : 'Find the pairs!', lang);
  }

  function flip(el) {
    const card = cards.find((c) => c.id === +el.dataset.id);
    if (busy || open.includes(card) || matched.has(card.id)) return;
    play('pop');
    el.classList.add('up');
    open.push(card);
    speak(card.picture ? card.letter.word : card.letter.sound, lang);
    if (open.length < 2) return;
    busy = true;
    const [a, b] = open;
    const els = open.map((c) => board.querySelector(`[data-id="${c.id}"]`));
    if (a.letter.id === b.letter.id) {
      later(700, () => {
        play('ting');
        recordReview(a.letter, true);
        matched.add(a.id); matched.add(b.id);
        els.forEach((e) => e.classList.add('matched'));
        setMood('happy');
        open = [];
        speakParts([[a.letter.sound, 250], [a.letter.word, 100]], lang);
        later(600, () => {
          setMood('idle'); busy = false;
          if (matched.size === cards.length) levelDone();
        });
      });
    } else {
      // Không khớp: để bé nhìn một lúc rồi úp lại, không chê.
      later(1200, () => { els.forEach((e) => e.classList.remove('up')); open = []; busy = false; });
    }
  }

  function levelDone() {
    levels++;
    fireworks(6);
    setMood('happy');
    later(RISE * 1000, () => play('boom'));
    later(500, () => speak(LANGS[lang].praises[0], lang));
    later(3000, () => { setMood('idle'); newLevel(); });
  }

  newLevel();
  return () => later.clear();
}
