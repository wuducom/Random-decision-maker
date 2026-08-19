// 随机抉择器 Service Worker — 离线缓存 + 可安装性
const CACHE_VERSION = 'random-chooser-v1-20260819';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './server.js',
  './assets/icon-192.jpg',
  './assets/icon-512.jpg',
  './css/tokens.css',
  './css/components.css',
  './css/layout.css',
  './css/sidebar.css',
  './css/panel-manage.css',
  './css/stage.css',
  './css/result.css',
  './css/footer.css',
  './css/modal.css',
  './js/app.js',
  './js/seed.js',
  './js/storage.js',
  './js/state.js',
  './js/render/topbar.js',
  './js/render/sidebar.js',
  './js/render/panel.js',
  './js/render/stage.js',
  './js/render/footer.js',
  './js/render/result.js',
  './js/render/modal.js',
  './js/render/resizer.js',
  './js/draw/wheel.js',
  './js/draw/dice.js',
  './js/draw/scroll.js'
];

// install：预缓存所有静态资源
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch((err) => console.error('SW precache failed:', err))
  );
});

// activate：清理旧版本缓存
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// fetch：Cache First 策略
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          // 只缓存同源的成功响应
          if (response.ok && event.request.url.startsWith(self.location.origin)) {
            const clone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => {
          // navigate 请求失败时回退到 index.html
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
    })
  );
});
