/* Spower PWA Service Worker — 应用壳缓存，弱网/离线也能打开 */
const CACHE = 'spower-shell-v4';   // ⚠️ 每次大更新记得改版本号，强制客户端丢弃旧缓存拉新版本
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];
const HEAVY = ['./spower_qt_commercial_template.pptx'];  // 大文件：装好后台缓存，不拖慢首次安装

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => {
    caches.open(CACHE).then(c => HEAVY.forEach(u => fetch(u).then(r => r.ok && c.put(u, r)).catch(()=>{})));
    return self.skipWaiting();
  }));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // 页面导航：网络优先，失败回缓存（保证更新及时 + 离线可开）
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(r => {
        const copy = r.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy));
        return r;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  // 同源静态资源 + CDN 库：缓存优先，后台更新
  if (url.origin === location.origin || /cdnjs|gstatic|jsdelivr|unpkg|puter/.test(url.host)) {
    e.respondWith(
      caches.match(e.request).then(hit => {
        const net = fetch(e.request).then(r => {
          if (r && r.status === 200 && r.type !== 'opaque') {
            const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
          }
          return r;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
