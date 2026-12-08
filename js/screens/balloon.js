// Trò "Bóng bay chữ": app đọc "Tìm chữ bờ", 5 quả bóng mang chữ bay chậm từ dưới lên
// (bay hết thì vòng lại từ dưới). Chạm đúng: bóng nổ + 1 sao; chạm sai: bóng lắc, "Nô nô".
// 5 lượt một màn. Chỉ dùng chữ đã hoàn thành. Giảm chuyển động: bóng đứng yên.
import { ALPHABETS, LANGS, confusable } from '../data/letters.js';
import { BIG_CELEBRATION } from '../data/numbers.js';
import { settings, completedLetters, reviewLetters, recordReview } from '../store.js';
import { play, speak, speakParts, buzz } from '../audio.js';
import { shake } from '../ui/common.js';
import { fireworks } from '../ui/effects.js';
import { gameHeader, setStars, cornerPup, celebrate, timerSet, shuffle, pickRandom } from '../ui/game.js';

const TURNS = 5, SPEED = 55;
const COLORS = ['#ff7373', '#ffbf40', '#73c7f2', '#8cd980', '#b399f2', '#ff99cc'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function balloonScreen(view, params, { go, setFaded }) {
  setFaded(false);
  const lang = settings.lang, vi = lang === 'vi';
  const later = timerSet();
  let target = null, stars = 0, happy = false, balloons = [], start = 0, raf = 0;

  view.innerHTML = `
    ${gameHeader(vi ? '🎈 Bóng bay chữ' : '🎈 Balloons', { goal: TURNS, pup: false })}
    <button class="prompt-btn floating" aria-label="Nghe lại">🔊 <span></span></button>
    <div class="sky"></div>`;
  const sky = view.querySelector('.sky');
  const setMood = cornerPup(view);
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go(params.back || 'games'); });
  const ask = () => speak(target.findPrompt(false), lang);
  view.querySelector('.prompt-btn').addEventListener('click', ask);

  const pool = () => { const d = completedLetters(lang); return d.length ? d : ALPHABETS[lang].slice(0, 5); };

  function newTurn() {
    const letters = pool();
    const next = reviewLetters(lang, 3).find((l) => !target || l.id !== target.id)
      || pickRandom(letters.filter((l) => !target || l.id !== target.id)) || letters[0];
    target = next;
    let distractors = shuffle(letters.filter((o) => o.id !== next.id && !confusable(o, next)));
    if (distractors.length < 3) {
      const extra = shuffle(ALPHABETS[lang].filter((o) => o.id !== next.id && !distractors.includes(o) && !confusable(o, next)));
      distractors = distractors.concat(extra.slice(0, 3 - distractors.length));
    }
    const set = [next, next, ...distractors.slice(0, 3)];
    const xs = shuffle([0, 0.25, 0.5, 0.75, 1]), phases = shuffle([0.05, 0.25, 0.45, 0.65, 0.85]), colors = shuffle(COLORS);
    sky.innerHTML = '';
    balloons = set.map((l, i) => {
      const el = document.createElement('button');
      el.className = 'balloon';
      el.style.setProperty('--c', colors[i % colors.length]);
      el.innerHTML = `<span class="bb"><span class="hand">${l.lower}</span></span><svg class="string" viewBox="0 0 20 60" aria-hidden="true"><path d="M10 0 Q2 20 10 30 T10 60" fill="none" stroke="rgba(89,64,51,0.5)" stroke-width="2"/></svg>`;
      el.setAttribute('aria-label', l.name);
      const b = { el, letter: l, x: xs[i], phase: phases[i], gone: false };
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(b); });
      sky.appendChild(el);
      return b;
    });
    view.querySelector('.prompt-btn span').textContent = vi ? `Tìm chữ ${next.lower}` : `Find ${next.lower}`;
    start = performance.now();
    ask();
  }

  function frame(now) {
    const W = sky.clientWidth, H = sky.clientHeight, size = Math.min(130, W / 4.2);
    const travel = H + size * 2;
    const t = (now - start) / 1000;
    for (const b of balloons) {
      if (b.gone) continue;
      const still = reduceMotion.matches;
      const y = still ? H * (0.25 + b.phase * 0.6) : H + size - ((b.phase * travel + t * SPEED) % travel);
      const sway = still ? 0 : Math.sin(t * 1.3 + b.phase * 6) * 14;
      const x = size / 2 + 10 + b.x * (W - size - 20) + sway;
      b.el.style.setProperty('--size', size + 'px');
      b.el.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`;
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  function tap(b) {
    if (happy || b.gone) return;
    if (b.letter.id === target.id) {
      play('pop'); buzz(30);
      recordReview(target, true);
      b.gone = true;
      b.el.classList.add('popped');
      later(300, () => b.el.remove());
      stars++;
      setStars(view, stars);
      happy = true;
      setMood('happy');
      if (stars >= TURNS) {
        play('fanfare'); fireworks(8);
        later(750, () => play('boom'));
        later(800, () => celebrate(view, BIG_CELEBRATION[lang]));
        later(1000, () => speak(BIG_CELEBRATION[lang], lang));
        later(4000, () => { stars = 0; setStars(view, 0); happy = false; setMood('idle'); newTurn(); });
      } else {
        speak(target.praisePhrase(), lang);
        later(1800, () => { happy = false; setMood('idle'); newTurn(); });
      }
    } else {
      play('boing'); buzz();
      recordReview(target, false);
      shake(b.el.querySelector('.bb'));
      setMood('think');
      later(1500, () => setMood('idle'));
      speakParts([[LANGS[lang].tryAgain, 300], [target.findPrompt(false), 100]], lang);
    }
  }

  newTurn();
  return () => { later.clear(); cancelAnimationFrame(raf); };
}
