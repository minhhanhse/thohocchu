// Mục "Trò chơi": gom các trò. Hai trò ôn chữ (Lật thẻ, Bóng bay) chỉ dùng chữ bé đã hoàn thành;
// chưa đủ 3 chữ thì chó con nhắc "Học xong vài chữ rồi chơi nhé!".
import { settings, completedCount } from '../store.js';
import { play, speak } from '../audio.js';
import { puppySVG } from '../ui/puppy.js';
import { houseButton, squish, shake } from '../ui/common.js';
import { tower } from '../ui/game.js';

export const REVIEW_MINIMUM = 3;

export function gamesScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const vi = settings.lang === 'vi';
  const locked = completedCount(settings.lang) < REVIEW_MINIMUM;
  const games = [
    { id: 'memory', title: vi ? 'Lật thẻ' : 'Memory', sub: vi ? 'Tìm cặp chữ và hình' : 'Find the pairs', c: '#b399f2', icon: '<span class="gi-cards"><i>🐾</i><i class="hand">a</i></span>', review: true },
    { id: 'balloon', title: vi ? 'Bóng bay chữ' : 'Balloons', sub: vi ? 'Chạm đúng bóng' : 'Pop the right one', c: '#ff8c8c', icon: '🎈', review: true },
    { id: 'find', title: vi ? 'Tìm chữ' : 'Find', sub: vi ? 'Nghe và chọn chữ' : 'Listen and choose', c: '#73c7f2', icon: '🔍' },
    { id: 'match', title: vi ? 'Nối hình' : 'Match', sub: vi ? 'Nối từng cặp' : 'Draw a line', c: '#8cd980', icon: '<span class="gi-match"><i class="hand">b</i>〰<i>🐄</i></span>' },
    { id: 'math', title: vi ? 'Làm toán' : 'Maths', sub: vi ? 'Cộng trừ bằng hình' : 'Add and take away', c: '#ff9e4d', icon: `<span class="gi-math">${tower(2, 16)}<b>+</b>${tower(1, 16)}</span>` },
    { id: 'fill', title: vi ? 'Điền chữ' : 'Fill in', sub: vi ? 'Chữ nào còn thiếu?' : 'Missing letter', c: '#5fcfb0', icon: '<span class="gi-fill">?o</span>' },
    { id: 'vocabbox', title: vi ? 'Hộp từ vựng' : 'Word box', sub: vi ? 'Mở hộp, nghe từ' : 'Open and listen', c: '#ff8cd9', icon: '🎁' },
    { id: 'trace', title: vi ? 'Tô chữ tự do' : 'Free tracing', sub: vi ? 'Tô chữ nào cũng được' : 'Any letter', c: '#fad94d', icon: '✏️' },
  ];
  view.innerHTML = `
    <header class="top-bar">
      ${houseButton()}
      <h2>🎮 ${vi ? 'Trò chơi' : 'Games'}</h2>
      <span class="head-pup">${puppySVG({ mood: 'happy', variant: 'tan', size: 64 })}</span>
    </header>
    <div class="scroll-body">
      <div class="game-grid">
        ${games.map((g) => {
          const lock = g.review && locked;
          return `<button class="game-card${lock ? ' locked' : ''}" data-id="${g.id}" style="--c:${g.c}" aria-label="${g.title}">
            <span class="gicon">${g.icon}</span>
            <span class="txt"><b>${g.title}</b><small>${g.sub}</small></span>
            ${g.review ? `<span class="badge">${lock ? '🔒' : '⭐'}</span>` : ''}
          </button>`;
        }).join('')}
      </div>
    </div>`;
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go('home'); });
  view.querySelectorAll('.game-card').forEach((b) => {
    if (b.classList.contains('locked')) {
      b.addEventListener('click', () => { play('boing'); shake(b); needMore(); });
    } else {
      squish(b, () => go(b.dataset.id, { back: 'games' }));
    }
  });

  function needMore() {
    speak(vi ? 'Học xong vài chữ rồi chơi nhé!' : 'Learn a few letters first!', settings.lang);
    const el = document.createElement('div');
    el.className = 'overlay';
    el.innerHTML = `<div class="card">${puppySVG({ mood: 'wave', size: 150 })}
      <b>${vi ? 'Học xong vài chữ rồi chơi nhé!' : 'Learn a few letters first!'}</b>
      <p>${vi ? `Trò này ôn lại những chữ bé đã học xong (cần ${REVIEW_MINIMUM} chữ ⭐).` : `This game reviews the letters you have finished (needs ${REVIEW_MINIMUM} ⭐).`}</p>
      <button class="pill-btn green">OK</button></div>`;
    view.appendChild(el);
    const close = () => el.remove();
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    el.querySelector('button').addEventListener('click', () => { play('pop'); close(); });
  }
}
