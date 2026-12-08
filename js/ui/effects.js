// Pháo hoa và tung hoa (theo FireworksShow.swift, PetalShower.swift), vẽ trên một canvas phủ trên cùng.
const COLORS = ['#ff5966', '#ffbf33', '#59d973', '#4da6ff', '#bf73ff', '#ff8cd9'];
const PAPER = ['#ff738c', '#ffcc40', '#66ccf2', '#8cd973', '#bf8cff'];
const FLOWERS = ['🌸', '🌼', '🌸', '🌷'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

let canvas, ctx, raf = 0;
const shows = [];   // { kind, start, seed, rockets }
let seedCounter = 1;

export function initEffects(el) {
  canvas = el;
  ctx = canvas.getContext('2d');
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  addEventListener('resize', resize);
  resize();
}

function rnd(a, b, seed) { const x = Math.sin((a * 127 + b * 311 + seed * 53) * 12.9898) * 43758.5453; return x - Math.floor(x); }

export const RISE = 0.55;
const GAP = 0.18, BURST = 1.3, PETAL_TIME = 3.4, PIECES = 46;

export function fireworks(rockets = 4) {
  if (reduceMotion.matches) { sparkle(); return; }
  shows.push({ kind: 'fw', start: performance.now() / 1000, seed: seedCounter++, rockets });
  run();
}

export function petals() {
  if (reduceMotion.matches) return;
  shows.push({ kind: 'petal', start: performance.now() / 1000, seed: seedCounter++ });
  run();
}

/** Thay pháo hoa khi máy bật "Giảm chuyển động": vài ngôi sao hiện rồi mờ, không bay. */
function sparkle() {
  const el = document.createElement('div');
  el.className = 'sparkle';
  el.textContent = '⭐ ✨ ⭐';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

function run() {
  if (raf) return;
  const tick = () => {
    const now = performance.now() / 1000, W = innerWidth, H = innerHeight;
    ctx.clearRect(0, 0, W, H);
    for (let i = shows.length - 1; i >= 0; i--) {
      const s = shows[i], t = now - s.start;
      const alive = s.kind === 'fw' ? drawFireworks(s, t, W, H) : drawPetals(s, t, W, H);
      if (!alive) shows.splice(i, 1);
    }
    raf = shows.length ? requestAnimationFrame(tick) : 0;
    if (!raf) ctx.clearRect(0, 0, W, H);
  };
  raf = requestAnimationFrame(tick);
}

function drawFireworks(s, t, W, H) {
  if (t > RISE + BURST + s.rockets * GAP) return false;
  for (let k = 0; k < s.rockets; k++) {
    const tt = t - k * GAP;
    if (tt < 0) continue;
    const x = W * (0.15 + 0.7 * rnd(k, 1, s.seed)), ty = H * (0.15 + 0.3 * rnd(k, 2, s.seed));
    const color = COLORS[(k + s.seed) % COLORS.length];
    if (tt < RISE) {
      const p = tt / RISE, e = 1 - (1 - p) * (1 - p), y = H + 20 - (H + 20 - ty) * e;
      ctx.strokeStyle = color + '80'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, Math.min(H + 20, y + 60)); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      continue;
    }
    const e = tt - RISE;
    if (e >= BURST) continue;
    const fade = 1 - e / BURST;
    if (e < 0.15) {
      ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - e / 0.15)})`;
      ctx.beginPath(); ctx.arc(x, ty, 30 + e * 300, 0, Math.PI * 2); ctx.fill();
    }
    const speed = Math.min(W, H) * 0.32;
    for (let p = 0; p < 30; p++) {
      const a = p / 30 * Math.PI * 2 + rnd(k, p + 10, s.seed) * 0.2;
      const v = speed * (0.75 + 0.35 * rnd(k, p + 50, s.seed)), drift = e * (1 - e * 0.35);
      const px = x + Math.cos(a) * v * drift, py = ty + Math.sin(a) * v * drift + 70 * e * e;
      const r = Math.max(0.5, 4.5 * (1 - e / (BURST * 1.3)));
      ctx.globalAlpha = fade;
      ctx.fillStyle = p % 3 === 0 ? '#fff' : (p % 2 === 0 ? color : COLORS[(k + 2) % COLORS.length]);
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  return true;
}

function drawPetals(s, time, W, H) {
  if (time > PETAL_TIME + 0.2) return false;
  for (let k = 0; k < PIECES; k++) {
    const t = time - rnd(k, 1, s.seed) * 0.9;
    if (t <= 0) continue;
    const fall = (PETAL_TIME - 0.9) * (0.75 + 0.3 * rnd(k, 2, s.seed)), p = t / fall;
    if (p >= 1.05) continue;
    const x = W * rnd(k, 3, s.seed) + Math.sin(t * (2 + rnd(k, 4, s.seed) * 2) + k) * 30;
    const y = -40 + (H + 80) * p;
    ctx.save();
    ctx.globalAlpha = p > 0.85 ? Math.max(0, (1.05 - p) / 0.2) : 1;
    ctx.translate(x, y); ctx.rotate(t * (rnd(k, 5, s.seed) * 6 - 3));
    if (k % 2 === 0) {
      ctx.font = `${26 + rnd(k, 6, s.seed) * 16}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(FLOWERS[(k / 2) % FLOWERS.length], 0, 0);
    } else {
      const w = 14 * Math.abs(Math.cos(t * 4 + k)) + 3;
      ctx.fillStyle = PAPER[k % PAPER.length]; ctx.fillRect(-w / 2, -5, w, 10);
    }
    ctx.restore();
  }
  return true;
}
