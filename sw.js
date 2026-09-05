// Commerce OS — offline-first service worker
// 注意：每次内容更新重新部署时，务必同步 bump 下面 CACHE 的版本号，否则老访客会一直命中旧缓存。
const CACHE = 'commerce-os-v14-exact';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never let the public PWA cache private API responses or third-party resources.
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  const assetPaths = ASSETS.map(asset => new URL(asset, self.location.href).pathname);
  const isNavigation = req.mode === 'navigate';
  if (!isNavigation && !assetPaths.includes(url.pathname)) return;
  // 页面导航联网时优先取最新版本，避免旧访客一直停留在过期商品数据；离线时再回退到缓存。
  if (isNavigation) {
    e.respondWith(
      fetch(req).then(r => {
        if (r && r.ok) {
          const cp = r.clone();
          caches.open(CACHE).then(c => c.put('./', cp));
        }
        return r;
      }).catch(() => caches.match('./'))
    );
    return;
  }
  // 应用壳资源保持缓存优先。
  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(r => {
        if (r && r.ok) {
          const cp = r.clone();
          caches.open(CACHE).then(c => c.put(req, cp));
        }
        return r;
      }).catch(() => Response.error());
    })
  );
});
