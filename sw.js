// Lưu sẵn toàn bộ app (kể cả ảnh) để chạy được khi không có mạng.
// Đổi VERSION mỗi khi cập nhật app để máy tải bản mới.
const VERSION = 'thohocchu-web-6';
const FILES = [
  "./",
  "css/app.css",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "index.html",
  "js/audio.js",
  "js/data/letters.js",
  "js/data/numbers.js",
  "js/data/strokes.js",
  "js/main.js",
  "js/screens/balloon.js",
  "js/screens/find.js",
  "js/screens/freetrace.js",
  "js/screens/games.js",
  "js/screens/home.js",
  "js/screens/lesson.js",
  "js/screens/map.js",
  "js/screens/match.js",
  "js/screens/math.js",
  "js/screens/memory.js",
  "js/screens/numbers.js",
  "js/screens/parent.js",
  "js/store.js",
  "js/trace.js",
  "js/ui/background.js",
  "js/ui/common.js",
  "js/ui/effects.js",
  "js/ui/game.js",
  "js/ui/puppy.js",
  "manifest.webmanifest",
  "photos/apple.jpg",
  "photos/baby_shoes.jpg",
  "photos/ball.jpg",
  "photos/balloon.jpg",
  "photos/basket.jpg",
  "photos/bee.jpg",
  "photos/bird.jpg",
  "photos/butterfly.jpg",
  "photos/car.jpg",
  "photos/cat.jpg",
  "photos/chess_queen.jpg",
  "photos/chick.jpg",
  "photos/cookie.jpg",
  "photos/cow.jpg",
  "photos/credits.json",
  "photos/dog.jpg",
  "photos/elephant.jpg",
  "photos/ferris_wheel.jpg",
  "photos/fish.jpg",
  "photos/flashlight.jpg",
  "photos/flower.jpg",
  "photos/fox.jpg",
  "photos/frog.jpg",
  "photos/giraffe.jpg",
  "photos/goat.jpg",
  "photos/grapes.jpg",
  "photos/hen.jpg",
  "photos/hippo.jpg",
  "photos/ice_cream.jpg",
  "photos/jellyfish.jpg",
  "photos/koala.jpg",
  "photos/ladybug.jpg",
  "photos/leaf.jpg",
  "photos/lion.jpg",
  "photos/monkey.jpg",
  "photos/moon.jpg",
  "photos/nest.jpg",
  "photos/owl.jpg",
  "photos/panda.jpg",
  "photos/pig.jpg",
  "photos/rabbit.jpg",
  "photos/star.jpg",
  "photos/strawberry.jpg",
  "photos/teapot.jpg",
  "photos/teddy_bear.jpg",
  "photos/turtle.jpg",
  "photos/umbrella.jpg",
  "photos/whale.jpg",
  "photos/yoyo.jpg",
  "photos/zebra.jpg",
  "voice/index.json"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
