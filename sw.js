/* O Seu Prato: service worker. Guarda só o "casco" da app (páginas e ficheiros próprios). Nunca guarda pedidos à API. */
const V = 'osp-v45';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return; // API e fontes: sempre diretos
  e.respondWith(
    fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(V).then((ch) => ch.put(r, c)); } return res; })
      .catch(() => caches.match(r).then((m) => m || caches.match('./') || new Response('Sem ligação. Tente outra vez quando tiver internet.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } })))
  );
});

/* Avisos push: aparecem mesmo com a app fechada */
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || 'O Seu Prato', {
    body: d.body || '', tag: d.tag || 'osp', renotify: !!d.renotify, requireInteraction: true,
    vibrate: [300, 120, 300, 120, 300], icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if (c.url.split('#')[0].split('?')[0] === url.split('#')[0].split('?')[0] && 'focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
