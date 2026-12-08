// Mẩu giao diện dùng chung.
import { play } from '../audio.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Ảnh thật bo góc (hoặc tròn), không có ảnh thì emoji cùng cỡ. */
export function illus(letter, size, { circle = false, border = 0, cls = '' } = {}) {
  // size = 0: để CSS quyết định cỡ (biến --size).
  const style = size ? `--size:${size}px;--b:${border}px` : `--b:${border}px`;
  if (letter.photo) {
    return `<img class="illus ${circle ? 'circle' : ''} ${cls}" style="${style}" src="${letter.photo}" alt="${esc(letter.word)}" draggable="false">`;
  }
  return `<span class="illus emoji ${cls}" style="${style}" role="img" aria-label="${esc(letter.word)}">${letter.emoji}</span>`;
}

export function houseButton(label = 'Về màn hình chính') {
  return `<button class="house-btn" aria-label="${label}"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="#fff" d="M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.5h3z"/></svg></button>`;
}

/** Nút ⚙️ phụ huynh: phải GIỮ 3 giây mới mở (có vòng tiến trình). */
export function parentGateButton(onOpen) {
  const btn = document.createElement('button');
  btn.className = 'gate-btn';
  btn.setAttribute('aria-label', 'Góc phụ huynh, giữ ba giây để mở');
  btn.innerHTML = `<svg viewBox="0 0 48 48" width="52" height="52" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="4"/>
      <circle class="ring" cx="24" cy="24" r="21" fill="none" stroke="#ff8c8c" stroke-width="4" stroke-linecap="round"
        stroke-dasharray="132" stroke-dashoffset="132" transform="rotate(-90 24 24)"/>
    </svg><span>⚙️</span>`;
  const ring = btn.querySelector('.ring');
  let timer = null;
  const reset = () => {
    clearTimeout(timer); timer = null;
    ring.style.transition = 'stroke-dashoffset 0.2s'; ring.style.strokeDashoffset = 132;
  };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    ring.style.transition = 'stroke-dashoffset 3s linear'; ring.style.strokeDashoffset = 0;
    timer = setTimeout(() => { reset(); onOpen(); }, 3000);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, () => { if (timer) reset(); }));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  return btn;
}

/** Gắn hiệu ứng "bụp" + nhún khi bấm nút to. */
export function squish(btn, action) {
  btn.addEventListener('click', () => {
    play('pop');
    btn.classList.add('squish');
    setTimeout(() => { btn.classList.remove('squish'); action(); }, 160);
  });
}

export function shake(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}
