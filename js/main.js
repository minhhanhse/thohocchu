// Khởi động app: nền, hiệu ứng, màn "Chạm để bắt đầu", điều hướng giữa các màn.
import { initBackground, setFaded } from './ui/background.js';
import { initEffects } from './ui/effects.js';
import { unlockAudio, stopSpeaking } from './audio.js';
import { homeScreen } from './screens/home.js';
import { mapScreen } from './screens/map.js';
import { lessonScreen } from './screens/lesson.js';
import { parentScreen } from './screens/parent.js';

initBackground(document.getElementById('bg'));
initEffects(document.getElementById('fx'));

const app = document.getElementById('app');
let cleanup = null;

const SCREENS = { home: homeScreen, map: mapScreen, lesson: lessonScreen, parent: parentScreen };

/** Chuyển màn: go('map'), go('lesson', { lang, id }), go('home'). */
export function go(name, params = {}) {
  stopSpeaking();
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  app.innerHTML = '';
  setFaded(false);
  const view = document.createElement('div');
  view.className = `screen screen-${name}`;
  app.appendChild(view);
  cleanup = SCREENS[name](view, params, { go, setFaded }) || null;
  const hash = name === 'home' ? '' : `#${name}${params.id != null ? `/${params.lang}/${params.id}` : ''}`;
  if (location.hash !== hash) history.replaceState(null, '', hash || location.pathname);
}

function routeFromHash() {
  const [name, lang, id] = location.hash.replace('#', '').split('/');
  if (name === 'lesson' && lang && id != null) return ['lesson', { lang, id: +id }];
  if (name === 'map') return ['map', {}];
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
  navigator.serviceWorker.register('sw.js').then((r) => r.update()).catch(() => {});
}
