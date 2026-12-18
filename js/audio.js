// Giọng đọc (Web Speech API, giọng có sẵn của máy) và âm thanh vui tổng hợp bằng Web Audio.
import { LANGS } from './data/letters.js';
import { settings } from './store.js';

// ---------- Giọng đọc ----------

const synth = window.speechSynthesis;
let voices = [];
let queueId = 0;

function loadVoices() { voices = synth ? synth.getVoices() : []; }
if (synth) {
  loadVoices();
  synth.addEventListener?.('voiceschanged', loadVoices);
}

/** Chọn giọng tốt nhất cho ngôn ngữ: ưu tiên giọng nữ / giọng "nâng cao" nếu tên gợi ý vậy. */
function pickVoice(code) {
  const base = code.split('-')[0];
  const list = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
  if (!list.length) return null;
  const score = (v) => {
    let s = 0;
    const lang = v.lang.replace('_', '-');
    if (lang === code) s += 4;
    if (base === 'en' && lang === 'en-US') s += 2;
    if (/premium|enhanced|natural|neural/i.test(v.name)) s += 3;
    if (/linh|an|samantha|kate|serena|female|google/i.test(v.name)) s += 1;
    if (v.localService) s += 1;
    return s;
  };
  return list.sort((a, b) => score(b) - score(a))[0];
}

export function hasVoice(lang) { return !!pickVoice(LANGS[lang].voice); }
export function voiceName(lang) { const v = pickVoice(LANGS[lang].voice); return v ? `${v.name} (${v.lang})` : 'không có'; }

// ---------- Giọng em bé thu sẵn ----------
// Mọi câu app đọc đã được thu sẵn bằng đúng cách của app iPad (giọng Linh / Samantha,
// đổi cao độ +500 cent), cắt lặng, làm mềm đầu cuối, đệm 50 ms trước và 150 ms sau,
// nên không bị cắt chữ như giọng đọc của trình duyệt. Câu nào chưa có thì mới dùng giọng máy.

let clipIndex = null;          // { vi: { "câu": ["vi/001.m4a", giây] }, en: {...} }
const clipCache = new Map();   // đường dẫn -> Promise<AudioBuffer>
let clipSources = [];

fetch('voice/index.json').then((r) => r.json()).then((j) => { clipIndex = j; }).catch(() => {});

function clipFor(text, lang) { return clipIndex?.[lang]?.[text]?.[0] || null; }

function loadClip(path) {
  if (!clipCache.has(path)) {
    const p = fetch('voice/' + path).then((r) => r.arrayBuffer())
      .then((data) => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)));
    p.catch(() => clipCache.delete(path));
    clipCache.set(path, p);
  }
  return clipCache.get(path);
}

/** Tải trước các câu sẽ đọc (ví dụ khi mở bài học) để đọc ngay không phải chờ. */
export function preloadSpeech(texts, lang) {
  if (!ctx || !useClips()) return;
  texts.forEach((t) => { const c = clipFor(t, lang); if (c) loadClip(c); });
}

const useClips = () => settings.voiceClips !== false && !!clipIndex && !!ctx;

function stopClips() {
  clipSources.forEach((s) => { try { s.stop(); } catch {} });
  clipSources = [];
}

async function playClips(parts, lang, id) {
  if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
  const bufs = await Promise.all(parts.map(([t]) => loadClip(clipFor(t, lang))));
  if (id !== queueId) return;
  let t = ctx.currentTime + 0.03;
  const gain = ctx.createGain();
  gain.gain.value = 1;
  gain.connect(ctx.destination);
  bufs.forEach((buf, i) => {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(gain);
    src.start(t);
    clipSources.push(src);
    t += buf.duration + (parts[i][1] || 0) / 1000;
  });
  await new Promise((ok) => setTimeout(ok, (t - ctx.currentTime) * 1000));
}

// ---------- Đọc ----------

export function stopSpeaking() {
  queueId++;
  stopClips();
  if (synth && (synth.speaking || synth.pending)) { synth.cancel(); lastCancel = performance.now(); }
}

let lastCancel = 0;
// Giữ tham chiếu tới câu đang đọc: Chrome có lỗi bỏ dở câu khi đối tượng bị thu hồi bộ nhớ.
const live = new Set();

/** Đọc bằng giọng của máy (khi câu chưa được thu sẵn). */
function speakSynth(parts, lang, id) {
  if (!synth) return Promise.resolve();
  const voice = pickVoice(LANGS[lang].voice);
  return new Promise((resolve) => {
    let i = 0;
    const say = (text, pause, retried) => {
      if (id !== queueId) { resolve(); return; }
      // Còn câu cũ trong hàng (Safari đôi khi đọc lại câu đã huỷ): xoá rồi mới đọc.
      if (synth.speaking || synth.pending) {
        synth.cancel(); lastCancel = performance.now();
        setTimeout(() => say(text, pause, retried), 200);
        return;
      }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANGS[lang].voice;
      if (voice) u.voice = voice;
      u.rate = settings.rate * (lang === 'en' ? 0.95 : 1);
      u.pitch = settings.pitch;
      live.add(u);
      let done = false;
      const started = performance.now();
      const advance = () => {
        if (done) return;
        done = true; live.delete(u);
        setTimeout(next, pause || 0);
      };
      u.onend = advance;
      u.onerror = (e) => {
        // Bị huỷ nhầm (không phải do bé chuyển màn): đọc lại câu này một lần.
        if (!done && id === queueId && !retried && /cancel|interrupt/.test(e.error || '')) {
          done = true; live.delete(u);
          setTimeout(() => say(text, pause, true), 200);
          return;
        }
        advance();
      };
      // Một số trình duyệt không gọi onend: tự đi tiếp khi máy đã đọc xong hẳn.
      const fallback = () => {
        if (done) return;
        if (synth.speaking && id === queueId && performance.now() - started < 15000) { setTimeout(fallback, 150); return; }
        advance();
      };
      setTimeout(fallback, (1500 + text.length * 200) / settings.rate);
      synth.speak(u);
    };
    const next = () => {
      if (id !== queueId || i >= parts.length) { resolve(); return; }
      const [text, pause] = parts[i++];
      say(text, pause, false);
    };
    // Vừa dừng câu cũ: đợi một chút, nếu không trình duyệt hay nuốt mất đầu câu mới
    // hoặc đọc lại một mẩu của câu cũ.
    const wait = Math.max(0, 200 - (performance.now() - lastCancel));
    setTimeout(next, wait);
  });
}

/** Đọc một chuỗi các phần [chữ, nghỉ (ms)] liền nhau. Trả về Promise khi đọc xong. */
export function speakParts(parts, lang) {
  stopSpeaking();
  const id = queueId;
  if (useClips() && parts.every(([t]) => clipFor(t, lang))) {
    return playClips(parts, lang, id).catch(() => (id === queueId ? speakSynth(parts, lang, id) : undefined));
  }
  return speakSynth(parts, lang, id);
}

export function speak(text, lang) { return speakParts([[text, 0]], lang); }

// ---------- Âm thanh vui ----------

let ctx = null;
const VOLUME = 0.3;

/** Gọi trong lần chạm đầu tiên: trình duyệt chỉ cho phát âm thanh sau khi người dùng chạm. */
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  // "Mồi" bộ đọc trên iOS bằng một câu rỗng.
  if (synth) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); }
}

function tone(freq, start, duration, { glide = 0, gain = 1, type = 'sine' } = {}) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc2.type = 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  osc2.frequency.setValueAtTime(freq * 2, t0);
  if (glide) {
    osc.frequency.linearRampToValueAtTime(glide, t0 + duration);
    osc2.frequency.linearRampToValueAtTime(glide * 2, t0 + duration);
  }
  const g2 = ctx.createGain();
  g2.gain.value = 0.3;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(VOLUME * gain, t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  osc2.connect(g2).connect(g);
  g.connect(ctx.destination);
  osc.start(t0); osc2.start(t0);
  osc.stop(t0 + duration + 0.02); osc2.stop(t0 + duration + 0.02);
}

function noise(start, duration, gain) {
  const t0 = ctx.currentTime + start;
  const len = Math.floor(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const g = ctx.createGain();
  g.gain.value = VOLUME * gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

const EFFECTS = {
  pop: () => tone(660, 0, 0.07, { glide: 330 }),
  ting: () => { tone(1319, 0, 0.12); tone(1760, 0.12, 0.22); },
  tick: () => tone(1568, 0, 0.11, { gain: 0.55 }),
  fanfare: () => { [784, 988, 1175].forEach((f, i) => tone(f, i * 0.12, 0.12)); tone(1568, 0.36, 0.35); },
  boing: () => tone(300, 0, 0.35, { glide: 140, gain: 0.8 }),
  boom: () => { tone(90, 0, 0.4, { glide: 45, gain: 0.9 }); noise(0.02, 0.5, 0.6); },
  hop: () => { tone(330, 0, 0.08, { glide: 560, type: 'sine', gain: 0.6 }); },
  bite: () => { tone(620, 0, 0.06, { glide: 300, type: 'triangle' }); },
  nom: () => { tone(520, 0, 0.07, { glide: 260, type: 'triangle' }); tone(560, 0.13, 0.07, { glide: 280, type: 'triangle' }); tone(600, 0.26, 0.08, { glide: 300, type: 'triangle' }); },
  woof: () => { tone(420, 0, 0.12, { glide: 260, type: 'triangle', gain: 0.8 }); tone(460, 0.2, 0.12, { glide: 280, type: 'triangle', gain: 0.8 }); },
};

export function play(name) {
  if (!settings.sound || !ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  EFFECTS[name]?.();
}

/** Rung nhẹ nếu máy hỗ trợ (Android); iPhone/iPad trên web không rung. */
export function buzz(ms = 15) { navigator.vibrate?.(ms); }
