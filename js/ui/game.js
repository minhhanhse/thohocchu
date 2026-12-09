// Mẩu giao diện dùng chung cho phần Học số và Trò chơi.
import { houseButton, esc } from './common.js';
import { puppySVG } from './puppy.js';

/** Dấu chân chó nhỏ (SVG). */
export function paw(size = 20, color = '#c7804d') {
  return `<svg class="paw" viewBox="0 0 20 20" width="${size}" height="${size}" aria-hidden="true"><g fill="${color}">
    <ellipse cx="10" cy="13" rx="5" ry="4.2"/><circle cx="4.2" cy="8" r="2"/><circle cx="8" cy="4.6" r="2"/>
    <circle cx="12" cy="4.6" r="2"/><circle cx="15.8" cy="8" r="2"/></g></svg>`;
}

/**
 * Tháp khối đếm (giáo cụ mẫu giáo): khối kem bo góc in dấu chân, khối đầu ở dưới cùng;
 * quá `perCol` khối thì sang cột mới. Số 0 là ô trống viền nét đứt.
 */
export function tower(count, cube = 20, perCol = 5, cls = '') {
  if (count === 0) return `<span class="tower ${cls}" style="--cube:${cube}px"><span class="cube empty"></span></span>`;
  const cols = [];
  for (let c = 0; c * perCol < count; c++) {
    const n = Math.min(perCol, count - c * perCol);
    cols.push(`<span class="tcol">${Array.from({ length: n }, (_, k) => {
      const i = c * perCol + k;
      return `<span class="cube" data-i="${i}">${paw(cube * 0.62)}</span>`;
    }).reverse().join('')}</span>`);
  }
  return `<span class="tower ${cls}" style="--cube:${cube}px">${cols.join('')}</span>`;
}

/** Thanh trên của màn chơi: nút nhà, tiêu đề, (tuỳ chọn) dãy sao, chó con. */
export function gameHeader(title, { goal = 0, pup = true } = {}) {
  return `<header class="top-bar game-head">
      ${houseButton()}
      <h2>${title}</h2>
      ${goal ? `<div class="star-bar" aria-live="polite">${Array.from({ length: goal }, () => '<span>☆</span>').join('')}</div>
        <div class="star-mini" data-goal="${goal}">⭐ 0/${goal}</div>` : ''}
      ${pup ? `<span class="head-pup">${puppySVG({ mood: 'idle', variant: 'tan', size: 64 })}</span>` : ''}
    </header>`;
}

export function setStars(view, n) {
  const mini = view.querySelector('.star-mini');
  if (mini) mini.textContent = `⭐ ${n}/${mini.dataset.goal}`;
  view.querySelectorAll('.star-bar span').forEach((s, i) => {
    const on = i < n;
    if (on && s.textContent !== '⭐') { s.textContent = '⭐'; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
    if (!on) s.textContent = '☆';
  });
}

/** Chó con ở góc màn, đổi tâm trạng được: trả về setMood. */
export function cornerPup(view, variant = 'tan', size = 110) {
  const el = document.createElement('div');
  el.className = 'corner-pup';
  view.appendChild(el);
  let mood = 'idle';
  const draw = () => { el.innerHTML = puppySVG({ mood, variant, size }); };
  draw();
  return (m) => { if (m !== mood) { mood = m; draw(); } };
}

/** Hộp chúc mừng lớn (đủ 10 sao): chó con nhảy, chữ to. */
export function celebrate(view, text, ms = 3200) {
  const el = document.createElement('div');
  el.className = 'big-celebrate';
  el.innerHTML = `<div class="card">${puppySVG({ mood: 'happy', size: 150 })}<b>${esc(text)}</b><div class="stars">⭐⭐⭐</div></div>`;
  view.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

/** Bộ hẹn giờ tự huỷ khi rời màn. */
export function timerSet() {
  const ids = [];
  let alive = true;
  const later = (ms, fn) => ids.push(setTimeout(() => { if (alive) fn(); }, ms));
  later.clear = () => { alive = false; ids.forEach(clearTimeout); };
  return later;
}

/**
 * Chạy fn sau khi trình duyệt đã vẽ xong màn mới. Safari trên iPad có lúc kẹt khung hình khi
 * gọi speechSynthesis.speak ngay sau khi đổi ô, làm bé nghe câu hỏi mới mà vẫn thấy ô cũ.
 */
export function afterPaint(fn, later = (ms, f) => setTimeout(f, ms), ms = 180) {
  requestAnimationFrame(() => requestAnimationFrame(() => later(ms, fn)));
}

export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const pickRandom = (a) => a[Math.floor(Math.random() * a.length)];
