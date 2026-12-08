// Tô chữ tự do / Tô số: chọn chữ (hoặc số) bằng nút ◀ ▶, chữ cái có nút "a / A" để đổi chữ thường – chữ hoa.
// Tô xong số nào thì số đó có ⭐ trên bảng số.
import { ALPHABETS } from '../data/letters.js';
import { NUMBERS } from '../data/numbers.js';
import { settings, markNumberLearned } from '../store.js';
import { play } from '../audio.js';
import { houseButton } from '../ui/common.js';
import { createTraceBoard } from '../trace.js';

export function traceScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const numbers = params.kind === 'numbers';
  const list = numbers ? NUMBERS[settings.lang] : ALPHABETS[settings.lang];
  let index = 0, upper = false, board = null;

  view.innerHTML = `
    <header class="top-bar trace-head">
      ${houseButton()}
      <span class="spacer"></span>
      <button class="round-btn prev" aria-label="Trước">◀</button>
      <span class="cur-glyph hand"></span>
      <button class="round-btn next" aria-label="Sau">▶</button>
      ${numbers ? '' : '<button class="case-btn hand" aria-label="Đổi chữ hoa, chữ thường"></button>'}
      <span class="spacer"></span>
    </header>
    <div class="step free-trace"></div>`;
  const host = view.querySelector('.free-trace');
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go(params.back || 'games'); });
  view.querySelector('.prev').addEventListener('click', () => move(-1));
  view.querySelector('.next').addEventListener('click', () => move(1));
  view.querySelector('.case-btn')?.addEventListener('click', () => { play('pop'); upper = !upper; show(); });

  function move(d) {
    const n = index + d;
    if (n < 0 || n >= list.length) return;
    play('pop'); index = n; show();
  }

  function show() {
    const item = list[index];
    view.querySelector('.cur-glyph').textContent = upper ? item.upper : item.lower;
    view.querySelector('.cur-glyph').style.setProperty('--c', item.color);
    const cb = view.querySelector('.case-btn');
    if (cb) cb.textContent = upper ? 'a' : 'A';
    view.querySelector('.prev').style.visibility = index === 0 ? 'hidden' : 'visible';
    view.querySelector('.next').style.visibility = index === list.length - 1 ? 'hidden' : 'visible';
    if (board) board.destroy();
    host.innerHTML = '';
    board = createTraceBoard(host, {
      letter: item, uppercase: upper && !numbers,
      onDone: () => { if (numbers) markNumberLearned(item); },
    });
  }

  show();
  return () => { if (board) board.destroy(); };
}
