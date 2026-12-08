// Cài đặt và tiến độ học, lưu trong trình duyệt (localStorage) của máy này. Không gửi đi đâu.
import { ALPHABETS } from './data/letters.js';

const KEY = 'thohocchu.v1';

const defaults = () => ({
  settings: {
    lang: 'vi',
    rate: 0.8,          // tốc độ đọc (0.6 chậm … 1 vừa)
    pitch: 1.5,         // giọng "em bé": 1 là giọng gốc, 2 là rất nhí
    sound: true,        // âm thanh vui
    unlockAll: false,   // mở tất cả chữ trên bản đồ
    voiceClips: true,   // dùng giọng em bé thu sẵn (giống app iPad); tắt thì dùng giọng của máy
  },
  completed: { vi: [], en: [] },   // id chữ đã hoàn thành bài học 5 bước
  steps: { vi: {}, en: {} },       // bước đang học dở (1…4) của từng chữ
  wrong: { vi: {}, en: {} },       // số lần chọn sai
  reviewed: { vi: {}, en: {} },    // lần ôn gần nhất (ms)
});

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw) return defaults();
    const d = defaults();
    return {
      settings: { ...d.settings, ...raw.settings },
      completed: { ...d.completed, ...raw.completed },
      steps: { ...d.steps, ...raw.steps },
      wrong: { ...d.wrong, ...raw.wrong },
      reviewed: { ...d.reviewed, ...raw.reviewed },
    };
  } catch {
    return defaults();
  }
}

export const state = load();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* bộ nhớ đầy hoặc chế độ riêng tư */ }
}

export const settings = state.settings;

export function letters(lang = settings.lang) { return ALPHABETS[lang]; }

export function isCompleted(l) { return state.completed[l.lang].includes(l.id); }
export function completedCount(lang) { return state.completed[lang].length; }
export function completedLetters(lang) { return letters(lang).filter(isCompleted); }

export function lessonStep(l) { return state.steps[l.lang][l.id] || 0; }
export function setLessonStep(l, step) { state.steps[l.lang][l.id] = step; save(); }

export function complete(l) {
  delete state.steps[l.lang][l.id];
  if (!state.completed[l.lang].includes(l.id)) state.completed[l.lang].push(l.id);
  state.reviewed[l.lang][l.id] = Date.now();
  save();
}

export function recordReview(l, correct) {
  if (!correct) state.wrong[l.lang][l.id] = (state.wrong[l.lang][l.id] || 0) + 1;
  state.reviewed[l.lang][l.id] = Date.now();
  save();
}

/** Trạng thái trên bản đồ: 'done' | 'progress' | 'new' | 'locked'. */
export function status(l) {
  if (isCompleted(l)) return 'done';
  if (lessonStep(l) > 0) return 'progress';
  const all = letters(l.lang);
  if (settings.unlockAll || l.id === 0 || isCompleted(all[l.id - 1])) return 'new';
  return 'locked';
}

/** Chữ bé nên học tiếp: chữ đầu tiên chưa hoàn thành mà đã mở. */
export function currentLetter(lang = settings.lang) {
  return letters(lang).find((l) => { const s = status(l); return s === 'progress' || s === 'new'; }) || null;
}

export function resetProgress() {
  const d = defaults();
  state.completed = d.completed;
  state.steps = d.steps;
  state.wrong = d.wrong;
  state.reviewed = d.reviewed;
  save();
}
