// Khởi động app: nền, hiệu ứng, màn "Chạm để bắt đầu", điều hướng giữa các màn.
import { initBackground, setFaded } from './ui/background.js';
import { initEffects } from './ui/effects.js';
import { unlockAudio, stopSpeaking } from './audio.js';
import { homeScreen } from './screens/home.js';
import { mapScreen } from './screens/map.js';
import { lessonScreen } from './screens/lesson.js';
import { parentScreen } from './screens/parent.js';
import { numbersScreen, numberScreen } from './screens/numbers.js';
import { gamesScreen } from './screens/games.js';
import { findScreen } from './screens/find.js';
import { fillScreen } from './screens/fill.js';
import { memoryScreen } from './screens/memory.js';
import { balloonScreen } from './screens/balloon.js';
import { matchScreen } from './screens/match.js';
import { mathScreen } from './screens/math.js';
import { traceScreen } from './screens/freetrace.js';
import { vocabBoxScreen } from './screens/vocab.js';

initBackground(document.getElementById('bg'));
initEffects(document.getElementById('fx'));

const app = document.getElementById('app');
let cleanup = null;

const SCREENS = {
  home: homeScreen, map: mapScreen, lesson: lessonScreen, parent: parentScreen,
  numbers: numbersScreen, number: numberScreen, games: gamesScreen,
  find: findScreen, memory: memoryScreen, balloon: balloonScreen, match: matchScreen, math: mathScreen, trace: traceScreen,
  vocabbox: vocabBoxScreen, fill: fillScreen,
};

/** Chuyển màn: go('map'), go('lesson', { lang, id }), go('find', { kind: 'numbers', back: 'numbers' }), go('home'). */
export function go(name, params = {}) {
  stopSpeaking();
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  app.innerHTML = '';
  setFaded(false);
  const view = document.createElement('div');
  view.className = `screen screen-${name}`;
  app.appendChild(view);
  cleanup = SCREENS[name](view, params, { go, setFaded }) || null;
  const hash = name === 'home' ? '' : `#${name}${params.id != null ? `/${params.lang}/${params.id}` : ''}${params.kind ? `/${params.kind}` : ''}${params.back ? `@${params.back}` : ''}`;
  if (location.hash !== hash) history.replaceState(null, '', hash || location.pathname);
}

function routeFromHash() {
  const [path, back] = location.hash.replace('#', '').split('@');
  const [name, a, b] = path.split('/');
  const extra = back ? { back } : {};
  if ((name === 'lesson' || name === 'number') && a && b != null) return [name, { lang: a, id: +b, ...extra }];
  if (SCREENS[name] && name !== 'parent') return [name, { ...(a ? { kind: a } : {}), ...extra }];
  return ['home', {}];
}

// Trình duyệt chỉ cho đọc và phát âm thanh sau lần chạm đầu tiên.
const start = document.getElementById('start');
start.addEventListener('click', () => {
  unlockAudio();
  start.remove();
  const [name, params] = routeFromHash();
  go(name, { ...params, greet: true });
}, { once: true });

// Ứng dụng web cài được: lưu sẵn để chạy cả khi không có mạng.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // Có bản mới thì tải lại trang một lần để dùng ngay bản mới (không chạy lẫn code cũ).
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
  navigator.serviceWorker.register('sw.js').then((r) => {
    r.update().catch(() => {});
    // Mở lại app từ màn hình chính (không tải lại trang): cũng kiểm tra bản mới.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
  }).catch(() => {});
}
