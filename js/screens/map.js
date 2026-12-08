// Bản đồ "Học chữ": con đường uốn lượn, mỗi chữ một trạm.
// Hoàn thành = ⭐; đang học = sáng, nhún, chó con đứng cạnh, 4 chấm bước; chưa mở = mờ, có khoá.
import { settings, letters, status, lessonStep, completedCount, currentLetter } from '../store.js';
import { play, speak } from '../audio.js';
import { puppySVG } from '../ui/puppy.js';
import { houseButton, shake } from '../ui/common.js';

export function mapScreen(view, params, { go, setFaded }) {
  setFaded(true);
  const list = letters();
  const vi = settings.lang === 'vi';
  view.innerHTML = `
    <header class="top-bar map-head">
      ${houseButton()}
      <h2>📖 ${vi ? 'Học chữ' : 'Letters'}</h2>
      <div class="star-count" aria-label="Đã hoàn thành ${completedCount(settings.lang)} chữ">⭐ ${completedCount(settings.lang)}/${list.length}</div>
    </header>
    <div class="map-scroll"><div class="map-canvas"><svg class="road" aria-hidden="true"></svg></div></div>`;
  view.querySelector('.house-btn').addEventListener('click', () => { play('pop'); go('home'); });

  const scroll = view.querySelector('.map-scroll'), board = view.querySelector('.map-canvas'), road = view.querySelector('.road');
  const cur = currentLetter();

  const layout = () => {
    const W = scroll.clientWidth;
    const cols = W >= 700 ? Math.max(3, Math.min(5, Math.floor((W - 80) / 190))) : 3;
    const station = Math.max(64, Math.min(104, (W - 40) / cols * 0.62));
    const margin = station / 2 + 28, rowH = station * 1.8, step = (W - margin * 2) / Math.max(cols - 1, 1);
    const pts = list.map((_, i) => {
      const row = Math.floor(i / cols); let col = i % cols;
      if (row % 2 === 1) col = cols - 1 - col;
      return { x: margin + col * step, y: station * 0.9 + row * rowH + Math.sin(i * 1.3) * station * 0.13 };
    });
    const height = pts[pts.length - 1].y + station * 1.4;
    board.style.height = height + 'px';
    road.setAttribute('viewBox', `0 0 ${W} ${height}`);
    road.setAttribute('width', W); road.setAttribute('height', height);
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (Math.abs(a.y - b.y) > rowH * 0.4) {
        const out = a.x > W / 2 ? station * 0.7 : -station * 0.7;
        d += ` C${a.x + out} ${a.y} ${b.x + out} ${b.y} ${b.x} ${b.y}`;
      } else {
        d += ` Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - station * 0.22} ${b.x} ${b.y}`;
      }
    }
    const rw = station * 0.44;
    road.innerHTML = `<path d="${d}" fill="none" stroke="#9e948c" stroke-width="${rw}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="#bfb8ad" stroke-width="${rw * 0.78}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="4" stroke-dasharray="18 16" stroke-linecap="round"/>`;

    board.querySelectorAll('.station').forEach((e) => e.remove());
    list.forEach((l, i) => {
      const s = status(l), isCur = cur && cur.id === l.id;
      const el = document.createElement('button');
      el.className = `station st-${s}${isCur ? ' current' : ''}`;
      el.style.cssText = `left:${pts[i].x}px;top:${pts[i].y}px;--size:${station}px;--c:${l.color}`;
      const step = lessonStep(l);
      el.innerHTML = `<span class="disc"><span class="glyph">${l.lower}</span></span>
        ${s === 'done' ? '<span class="badge star">⭐</span>' : ''}
        ${s === 'locked' ? '<span class="badge lock">🔒</span>' : ''}
        ${s === 'progress' ? `<span class="pips">${[1, 2, 3, 4].map((n) => `<i class="${n < step ? 'on' : ''}"></i>`).join('')}</span>` : ''}
        ${isCur ? `<span class="map-pup">${puppySVG({ mood: 'happy', size: station * 0.72 })}</span>` : ''}`;
      el.setAttribute('aria-label', `${l.name}${s === 'done' ? ', đã hoàn thành' : s === 'locked' ? ', chưa mở' : s === 'progress' ? `, đang học bước ${step}` : ''}`);
      el.addEventListener('click', () => {
        if (s === 'locked') {
          play('boing'); shake(el);
          speak(vi ? 'Học xong chữ trước đã nhé!' : 'Finish the letter before first!', settings.lang);
          return;
        }
        play('pop');
        go('lesson', { lang: l.lang, id: l.id });
      });
      board.appendChild(el);
    });
    return { pts, station };
  };

  let geo = layout();
  if (cur) {
    requestAnimationFrame(() => {
      const y = geo.pts[cur.id].y - scroll.clientHeight / 2;
      scroll.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    });
  }
  const ro = new ResizeObserver(() => { geo = layout(); });
  ro.observe(scroll);
  return () => ro.disconnect();
}
