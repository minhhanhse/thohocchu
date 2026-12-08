// Tập tô theo nét (theo TraceGuide.swift + TraceLetterView.swift).
// Chữ mẫu dựng từ dữ liệu nét (STROKES), không phụ thuộc phông chữ.
// Nét đang tô: nền vàng nhạt đứng yên, màu cam "chảy" dọc nét theo chiều viết rồi lặp lại.
// Xong một nét: "ting" nhẹ + đọc "Nét 2"...; xong cả chữ: "ting ting", pháo hoa, khen.
import { STROKES } from './data/strokes.js';
import { play, speak, speakParts, stopSpeaking, buzz } from './audio.js';
import { fireworks, petals } from './ui/effects.js';

const GREEN = '#33b859', DONE = '#8cd98c', HL = '#ffc233', HL_CORE = '#ff942e';
export const PENS = ['#f24d4d', '#3380f2', '#40b34d', '#9959e6'];
const GOAL = 0.7;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function parse(text) {
  const raw = STROKES[text.normalize('NFC')];
  if (!raw) return null;
  return raw.map((flat) => { const pts = []; for (let i = 0; i < flat.length; i += 2) pts.push({ x: flat[i], y: flat[i + 1] }); return pts; });
}

const len = (pts) => pts.reduce((s, p, i) => i ? s + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0, 0);

function prefix(pts, f) {
  const target = len(pts) * Math.max(0, Math.min(1, f));
  let walked = 0; const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (walked + seg >= target) {
      const t = seg > 0 ? (target - walked) / seg : 0;
      const end = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      out.push(end); return { pts: out, end };
    }
    walked += seg; out.push(b);
  }
  return { pts: out, end: pts[pts.length - 1] };
}

/** Đặt các nét vào khung w x h: chữ chiếm khoảng 88% chiều cao, có lưới ô để chấm phần đã tô. */
export function makeLayout(text, w, h) {
  const units = parse(text);
  if (!units || w < 20 || h < 20) return null;
  const all = units.flat();
  const minX = Math.min(...all.map((p) => p.x)), maxX = Math.max(...all.map((p) => p.x));
  const minY = Math.min(...all.map((p) => p.y)), maxY = Math.max(...all.map((p) => p.y));
  const pad = 0.12;
  const scale = Math.min(h * 0.88 / (maxY - minY + pad), w * 0.9 / (Math.max(maxX - minX, 0.3) + pad));
  const ox = w / 2 - (minX + maxX) / 2 * scale, oy = h / 2 - (minY + maxY) / 2 * scale;
  const strokes = units.map((s) => s.map((p) => ({ x: ox + p.x * scale, y: oy + p.y * scale })));
  const brush = Math.max(22, scale * 0.12);
  const L = {
    strokes, brush,
    unitLengths: units.map(len),
    guideLines: [0, 0.4, 1, 1.4].map((v) => oy + v * scale),
  };
  // Lưới ô nằm trong nét dày, mỗi ô thuộc về nét gần nhất.
  const pts = strokes.flat(), step = brush / 3.5, r2 = (brush / 2) ** 2;
  const x0 = Math.min(...pts.map((p) => p.x)) - brush, x1 = Math.max(...pts.map((p) => p.x)) + brush;
  const y0 = Math.min(...pts.map((p) => p.y)) - brush, y1 = Math.max(...pts.map((p) => p.y)) + brush;
  const cells = [], owner = [];
  for (let y = y0; y <= y1; y += step) {
    for (let x = x0; x <= x1; x += step) {
      let best = Infinity, o = -1;
      strokes.forEach((s, i) => { for (const q of s) { const d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < best) { best = d; o = i; } } });
      if (best <= r2) { cells.push({ x, y }); owner.push(o); }
    }
  }
  L.cells = cells; L.owner = owner;
  L.perStroke = strokes.map((_, i) => owner.filter((o) => o === i).length);
  L.prefix = (i, f) => prefix(strokes[i], f);
  L.direction = (i, f) => {
    const a = prefix(strokes[i], Math.max(0, f - 0.04)).end, b = prefix(strokes[i], Math.min(1, f + 0.04)).end;
    let dx = b.x - a.x, dy = b.y - a.y;
    if (Math.hypot(dx, dy) < 0.001 && strokes[i].length > 1) { dx = strokes[i][1].x - strokes[i][0].x; dy = strokes[i][1].y - strokes[i][0].y; }
    const l = Math.max(Math.hypot(dx, dy), 0.001); return { x: dx / l, y: dy / l };
  };
  return L;
}

function path(ctx, pts) {
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  if (pts.length === 1) ctx.lineTo(pts[0].x + 0.01, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
}

function strokeWith(ctx, pts, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(ctx, pts); ctx.stroke();
}

/** Màu cam đã chảy tới đâu (0…1) trên nét đang tô; null = đứng yên. */
function sweep(L, i, time) {
  if (time == null) return null;
  const travel = Math.max(1.2, L.unitLengths[i] / 0.5), cycle = travel + 0.9;
  return Math.min(1, (time % cycle) / travel);
}

/** Lớp dưới: dòng kẻ, chữ mẫu, nét đang tô sáng và màu chạy theo chiều viết. */
function drawGuide(ctx, L, w, current, time) {
  L.guideLines.forEach((y, i) => {
    ctx.strokeStyle = `rgba(102,140,217,${i === 2 ? 0.45 : 0.22})`; ctx.lineWidth = i === 2 ? 3 : 2;
    ctx.setLineDash(i === 2 ? [] : [8, 8]); ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(w - 12, y); ctx.stroke();
  });
  ctx.setLineDash([]);
  // Viền chữ: vẽ nét dày màu xám rồi phủ nền sáng lên trên => thấy viền ngoài của cả chữ.
  L.strokes.forEach((s) => strokeWith(ctx, s, 'rgba(0,0,0,0.28)', L.brush + Math.max(5, L.brush * 0.1)));
  L.strokes.forEach((s) => strokeWith(ctx, s, 'rgba(255,255,255,0.92)', L.brush));
  L.strokes.forEach((s, i) => {
    if (i === current) return;
    strokeWith(ctx, s, i < current ? 'rgba(140,217,140,0.6)' : 'rgba(128,128,128,0.12)', L.brush);
  });
  if (current < L.strokes.length) {
    const s = L.strokes[current];
    strokeWith(ctx, s, 'rgba(255,194,51,0.45)', L.brush * 1.25);
    strokeWith(ctx, s, 'rgba(255,194,51,0.4)', L.brush);
    const f = sweep(L, current, time);
    if (f == null) strokeWith(ctx, s, 'rgba(255,148,46,0.55)', L.brush);
    else strokeWith(ctx, L.prefix(current, f).pts, 'rgba(255,148,46,0.85)', L.brush);
  }
}

/** Lớp trên (đè lên mực của bé): mũi tên, số thứ tự nét. */
function drawMarkers(ctx, L, current, showDone) {
  if (current < L.strokes.length) {
    const length = len(L.strokes[current]);
    if (length > L.brush * 1.6) {
      for (const f of length > L.brush * 7 ? [0.35, 0.75] : [0.55]) arrow(ctx, L, current, f);
    }
  }
  const radius = Math.max(17, L.brush * 0.45);
  const placed = [];
  L.strokes.forEach((s, i) => {
    const c = markerCenter(L, i, s[0], radius, placed);
    placed.push(c);
    const done = i < current, active = i === current;
    if (done && !showDone) return;
    const r = active ? radius * 1.15 : radius * 0.85;
    if (active) { ctx.fillStyle = 'rgba(255,194,51,0.45)'; ctx.beginPath(); ctx.arc(c.x, c.y, r * 1.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = done ? DONE : active ? GREEN : 'rgba(128,128,128,0.45)';
    ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(3, r * 0.12); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `800 ${r * 1.15}px ui-rounded, system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), c.x, c.y + r * 0.05);
  });
}

function markerCenter(L, i, start, radius, placed) {
  const dir = L.direction(i, 0.02), base = Math.atan2(-dir.y, -dir.x);
  const others = L.strokes.filter((s, j) => j !== i && len(s) < L.brush * 2.5).flat();
  const clearance = radius + L.brush * 0.45;
  let fallback = null;
  for (const d of [radius * 0.95, radius * 1.4, radius * 2]) {
    for (let k = 0; k < 12; k++) {
      const a = base + Math.floor((k + 1) / 2) * (k % 2 === 0 ? 1 : -1) * 0.5;
      const c = { x: start.x + Math.cos(a) * d, y: start.y + Math.sin(a) * d };
      if (!placed.every((p) => Math.hypot(p.x - c.x, p.y - c.y) > radius * 2.1)) continue;
      fallback ||= c;
      if (others.every((p) => Math.hypot(p.x - c.x, p.y - c.y) > clearance)) return c;
    }
  }
  return fallback || { x: start.x - dir.x * radius * 2.2, y: start.y - dir.y * radius * 2.2 };
}

function arrow(ctx, L, i, f) {
  const tip = L.prefix(i, f).end, d = L.direction(i, f), size = Math.max(10, L.brush * 0.32);
  const back = { x: tip.x - d.x * size, y: tip.y - d.y * size }, n = { x: -d.y, y: d.x };
  ctx.strokeStyle = GREEN; ctx.lineWidth = Math.max(4, L.brush * 0.09); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(back.x + n.x * size * 0.7, back.y + n.y * size * 0.7);
  ctx.lineTo(tip.x, tip.y);
  ctx.lineTo(back.x - n.x * size * 0.7, back.y - n.y * size * 0.7);
  ctx.stroke();
}

function demoTimings(L) {
  let t = 0.6;
  return L.unitLengths.map((l) => { const d = Math.max(0.6, l / 0.75); const r = { start: t, duration: d }; t += d + 0.55; return r; });
}

/**
 * Tạo khung tô trong `host`. Trả về { destroy, clear, demo }.
 * opts: letter, uppercase, onDone() (gọi sau khi khen xong cả chữ).
 */
export function createTraceBoard(host, { letter, uppercase, onDone }) {
  const text = uppercase ? letter.upper : letter.lower;
  const vi = letter.lang === 'vi';
  host.innerHTML = `
    <div class="trace-area"><canvas class="trace-canvas" aria-label="Vùng tô ${letter.name}"></canvas></div>
    <div class="trace-tools">
      <div class="pens">${PENS.map((c, i) => `<button class="pen${i === 0 ? ' on' : ''}" style="--pen:${c}" data-i="${i}" aria-label="Bút màu ${i + 1}"></button>`).join('')}</div>
      <div class="tool-row">
        <button class="round-btn sponge" aria-label="Xoá để tô lại">🧽</button>
        <button class="pill-btn demo-btn">👀 ${vi ? 'Xem mẫu' : 'Watch'}</button>
      </div>
    </div>`;
  const canvas = host.querySelector('canvas'), ctx = canvas.getContext('2d');
  let L = null, W = 0, H = 0, inks = [], covered = new Set(), current = 0, finished = false;
  let pen = PENS[0], drawing = false, demoStart = null, demoRound = 0, raf = 0, destroyed = false;
  const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(() => { if (!destroyed) fn(); }, ms));

  const resize = () => {
    const box = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = box.width; H = box.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    L = makeLayout(text, W, H);
    clear();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);

  function clear() {
    inks = []; covered = new Set(); current = 0; finished = false; demoStart = null; demoRound++;
    skipEmpty();
  }
  function skipEmpty() { while (L && current < L.strokes.length && L.perStroke[current] === 0) current++; }

  function frame(ms) {
    if (destroyed) return;
    const now = ms / 1000;
    ctx.clearRect(0, 0, W, H);
    if (L) {
      const clock = reduceMotion.matches || demoStart != null ? null : now;
      drawGuide(ctx, L, W, current, clock);
      for (const s of inks) strokeWith(ctx, s.pts, s.color + 'd9', L.brush * 0.9);
      drawMarkers(ctx, L, current, inks.length === 0);
      if (demoStart != null) drawDemo(now - demoStart);
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  function drawDemo(elapsed) {
    const ink = '#ff8c26';
    let penAt = L.strokes[0][0];
    demoTimings(L).forEach((t, i) => {
      const p = (elapsed - t.start) / t.duration;
      if (p <= 0) return;
      const f = Math.min(1, p);
      strokeWith(ctx, L.prefix(i, f).pts, ink + 'd9', L.brush * 0.55);
      penAt = L.prefix(i, f).end;
    });
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(penAt.x, penAt.y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.font = '54px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✏️', penAt.x + 22, penAt.y - 22);
  }

  function demo() {
    if (!L) return;
    const round = ++demoRound;
    demoStart = performance.now() / 1000;
    const timings = demoTimings(L);
    timings.forEach((t, i) => later(t.start * 1000, () => {
      if (demoRound === round) speak(vi ? `Nét ${i + 1}` : `Stroke ${i + 1}`, letter.lang);
    }));
    const total = timings.length ? timings[timings.length - 1].start + timings[timings.length - 1].duration + 0.8 : 0;
    later(total * 1000, () => { if (demoRound === round) demoStart = null; });
  }

  function paint(p) {
    if (!L || finished || current >= L.strokes.length) return;
    const r2 = (L.brush * 0.6) ** 2;
    L.cells.forEach((c, i) => {
      if (L.owner[i] === current && (c.x - p.x) ** 2 + (c.y - p.y) ** 2 <= r2) covered.add(i);
    });
    let done = 0;
    covered.forEach((i) => { if (L.owner[i] === current) done++; });
    if (done >= L.perStroke[current] * GOAL) advance();
  }

  function advance() {
    current++;
    skipEmpty();
    if (current >= L.strokes.length) { finish(); return; }
    // Xong một nét (chưa xong chữ): "ting" nhẹ, ngắn; rồi đọc số nét tiếp theo.
    play('tick'); buzz();
    const n = current + 1;
    later(350, () => speak(vi ? `Nét ${n}` : `Stroke ${n}`, letter.lang));
  }

  function finish() {
    if (finished) return;
    finished = true;
    play('ting');
    later(350, () => play('fanfare'));
    later(1100, () => play('boom'));
    fireworks(5); petals();
    later(1200, () => speakParts([[vi ? 'Giỏi quá!' : 'Great job!', 350], [letter.sound, 100]], letter.lang));
    if (onDone) later(3400, onDone);
  }

  const pos = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drawing = true;
    const p = pos(e);
    inks.push({ color: pen, pts: [p] });
    paint(p);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of list.length ? list : [e]) { const p = pos(ev); inks[inks.length - 1].pts.push(p); paint(p); }
  });
  const end = () => { drawing = false; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  host.querySelectorAll('.pen').forEach((b) => b.addEventListener('click', () => {
    pen = PENS[+b.dataset.i];
    host.querySelectorAll('.pen').forEach((x) => x.classList.toggle('on', x === b));
    play('pop');
  }));
  host.querySelector('.sponge').addEventListener('click', () => { play('pop'); clear(); });
  host.querySelector('.demo-btn').addEventListener('click', () => { play('pop'); demo(); });

  later(300, () => speak(letter.tracePrompt(uppercase), letter.lang));

  return {
    destroy() { destroyed = true; cancelAnimationFrame(raf); ro.disconnect(); timers.forEach(clearTimeout); stopSpeaking(); },
    clear, demo,
  };
}
