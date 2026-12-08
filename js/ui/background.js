// Nền "thị trấn ven biển" (theo RescueTownBackground.swift): trời, mây trôi, biển gợn sóng,
// hải đăng, dãy nhà nhiều màu, cây, đường có xe cứu hoả và xe cứu thương chạy chậm.
// Một canvas cố định phía sau mọi màn. Đứng yên nếu máy bật "Giảm chuyển động".

const HOUSE = ['#ffccb3', '#bfe0ff', '#ffeba6', '#ccedbf', '#e6d1ff'];
const ROOF = ['#d96659', '#598ccc', '#e69940', '#66a666'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

let canvas, ctx, faded = false, raf = 0;

export function initBackground(el) {
  canvas = el;
  ctx = canvas.getContext('2d');
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now() / 1000);
  };
  addEventListener('resize', resize);
  resize();
  loop();
}

/** Bản nhạt cho màn tập tô / bài tập: mờ hơn, không có xe chạy. */
export function setFaded(value) { faded = value; canvas.style.opacity = value ? 0.5 : 1; }

function loop() {
  cancelAnimationFrame(raf);
  const tick = (ms) => {
    draw(reduceMotion.matches ? 0 : ms / 1000);
    // Bản nhạt vẽ 1 lần mỗi ~0.2 giây cho nhẹ máy; bản thường vẽ đầy đủ.
    raf = faded ? setTimeout(() => requestAnimationFrame(tick), 180) : requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function draw(t) {
  const W = innerWidth, H = innerHeight;
  // Trời.
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.6);
  sky.addColorStop(0, '#b8e0ff'); sky.addColorStop(1, '#f2f7ff');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffe073';
  ctx.beginPath(); ctx.arc(W * 0.08 + 35, H * 0.06 + 35, 35, 0, Math.PI * 2); ctx.fill();
  [[0.12, 1, 8, 0.2], [0.22, 0.7, 5, 0.7], [0.30, 0.85, 6.5, 0.45]].forEach(([fy, s, sp, off], i) => {
    const w = 130 * s, span = W + w * 2;
    const x = ((off * span + t * sp + i * 40) % span) - w, y = H * fy;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + w * 0.18, w / 2, w * 0.18, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.39, y + w * 0.03, w * 0.21, w * 0.21, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.63, y + w * 0.06, w * 0.18, w * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  });
  // Biển.
  const top = H * 0.55, bottom = H * 0.7;
  const sea = ctx.createLinearGradient(0, top, 0, bottom);
  sea.addColorStop(0, '#73bfeb'); sea.addColorStop(1, '#59a6e0');
  ctx.fillStyle = sea; ctx.fillRect(0, top, W, bottom - top);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([14, 22]);
  for (let row = 0; row < 3; row++) {
    const y = top + (bottom - top) * (0.25 + row * 0.25);
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const x = W * i / 60, dy = Math.sin(x / 28 + t * 1.2 + row * 2) * 3;
      i ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
  lighthouse(W, H, t);
  // Bãi cỏ và nhà.
  const ground = H * 0.7;
  ctx.fillStyle = '#b3e09e'; ctx.fillRect(0, ground, W, H - ground);
  const count = Math.max(4, Math.floor(W / 110)), slot = W * 0.76 / count;
  for (let i = 0; i < count; i++) {
    const w = slot * 0.8, h = w * (0.75 + 0.2 * (i % 3) / 2);
    const x = slot * i + slot * 0.1, y = ground + 6 - h;
    ctx.fillStyle = HOUSE[i % HOUSE.length]; rr(x, y, w, h, 4); ctx.fill();
    ctx.fillStyle = ROOF[i % ROOF.length];
    ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + w + 6, y); ctx.lineTo(x + w / 2, y - w * 0.45); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; rr(x + w * 0.15, y + h * 0.2, w * 0.25, w * 0.25, 3); ctx.fill();
    ctx.fillStyle = '#996b4d'; rr(x + w * 0.58, y + h * 0.45, w * 0.24, h * 0.55, 3); ctx.fill();
  }
  // Cây.
  const ty = H * 0.79, trees = Math.max(3, Math.floor(W / 150));
  for (let i = 0; i < trees; i++) {
    const x = W * (i + 0.5 + (i % 2 === 0 ? 0.1 : -0.1)) / trees, r = 22 + (i % 3) * 5;
    ctx.fillStyle = '#9e7352'; rr(x - 4, ty - 4, 8, r + 8, 3); ctx.fill();
    ctx.fillStyle = '#73bf73'; ctx.beginPath(); ctx.arc(x, ty - r * 0.6, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.2, ty - r * 1.15, r * 0.25, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Đường.
  const roadY = H * 0.86, roadH = H * 0.08;
  ctx.fillStyle = '#9ea3ad'; ctx.fillRect(0, roadY, W, roadH);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.setLineDash([18, 14]);
  ctx.beginPath(); ctx.moveTo(0, roadY + roadH / 2); ctx.lineTo(W, roadY + roadH / 2); ctx.stroke();
  ctx.setLineDash([]);
  if (!faded) { truck(W, roadY, roadH, t, false); truck(W, roadY, roadH, t, true); }
}

function lighthouse(W, H, t) {
  const bx = W * 0.86, by = H * 0.62, h = Math.min(H * 0.26, 220), bw = h * 0.28, tw = h * 0.18;
  ctx.fillStyle = '#9e948c';
  ctx.beginPath(); ctx.ellipse(bx, by + 5, bw, 15, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const y0 = by - h * i / 5, y1 = by - h * (i + 1) / 5;
    const w0 = bw + (tw - bw) * i / 5, w1 = bw + (tw - bw) * (i + 1) / 5;
    ctx.fillStyle = i % 2 === 0 ? '#eb5959' : '#fff';
    ctx.beginPath(); ctx.moveTo(bx - w0 / 2, y0); ctx.lineTo(bx + w0 / 2, y0); ctx.lineTo(bx + w1 / 2, y1); ctx.lineTo(bx - w1 / 2, y1); ctx.fill();
  }
  const ly = by - h, lx = bx - tw * 0.45, lw = tw * 0.9, lh = tw * 0.55, lt = ly - lh;
  ctx.fillStyle = '#ffeb8c'; rr(lx, lt, lw, lh, 4); ctx.fill();
  ctx.fillStyle = '#d94d4d';
  ctx.beginPath(); ctx.moveTo(bx - tw * 0.65, lt); ctx.lineTo(bx + tw * 0.65, lt); ctx.lineTo(bx, lt - tw * 0.5); ctx.fill();
  if (!faded) {
    const a = Math.sin(t * 0.9) * 0.7 + Math.PI, len = W * 0.45, s = 0.12, ox = bx, oy = lt + lh / 2;
    ctx.fillStyle = 'rgba(255,242,153,0.25)';
    ctx.beginPath(); ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(a - s) * len, oy + Math.sin(a - s) * len * 0.3);
    ctx.lineTo(ox + Math.cos(a + s) * len, oy + Math.sin(a + s) * len * 0.3); ctx.fill();
  }
}

function truck(W, roadY, roadH, t, amb) {
  const w = 90, h = 40, span = W + w * 2, mid = roadY + roadH / 2;
  const travel = (t * (amb ? 38 : 30) + (amb ? span / 2 : 0)) % span;
  const x = amb ? W + w - travel - w : travel - w;
  const y = amb ? mid - h - 2 : roadY + roadH - h - 4;
  const body = amb ? '#fff' : '#eb4d47', stripe = amb ? '#5999f2' : '#ffd959';
  const main = [x, y, w * 0.7, h], cab = [amb ? x - w * 0.28 : x + w * 0.68, y + h * 0.25, w * 0.3, h * 0.75];
  ctx.fillStyle = body; ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1.5;
  rr(...main, 6); ctx.fill(); ctx.stroke();
  rr(...cab, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = stripe; ctx.fillRect(main[0], y + h / 2 - 3, main[2], 6);
  ctx.fillStyle = '#bfe6ff'; rr(cab[0] + 5, cab[1] + 3, cab[2] - 10, cab[3] * 0.38, 3); ctx.fill();
  if (!amb) {
    ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 6, y - 5); ctx.lineTo(x + w * 0.7 - 6, y - 5); ctx.stroke(); ctx.lineCap = 'butt';
  }
  ctx.fillStyle = Math.floor(t * 4) % 2 === 0 ? '#5999ff' : '#ff7366';
  rr(cab[0] + cab[2] / 2 - 6, cab[1] - 8, 12, 8, 3); ctx.fill();
  for (const wx of [x + 14, amb ? cab[0] + 14 : cab[0] + cab[2] - 14]) {
    ctx.fillStyle = '#404047'; ctx.beginPath(); ctx.arc(wx, y + h + 2, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(wx, y + h + 2, 4, 0, Math.PI * 2); ctx.fill();
  }
}
