/* เก็บหน้าแอป ฟอนต์ และสไลด์ไว้ในเครื่อง เปิดไวและเปิดได้ตอนเน็ตหลุด
   หน้าแอป: ใช้ของใหม่ก่อน ถ้าเน็ตช้าหรือหลุดใช้ของในเครื่อง / สไลด์และไอคอน: ใช้ของในเครื่องก่อนแล้วอัปเดตตามหลัง */
const NAME = "skn-v2";
const SHELL = ['./', 'data.js', 'icon.svg', 'icon-192.png', 'banner.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== NAME && x.startsWith('skn-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !/^fonts\./.test(u.host))) return;
  e.respondWith(caches.open(NAME).then(async c => {
    const old = await c.match(e.request, { ignoreSearch: u.origin === location.origin });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (e.request.mode === 'navigate' || /data\.js$/.test(u.pathname)) {
      const slow = new Promise((_, no) => setTimeout(no, 3000));
      return (old ? Promise.race([net, slow]) : net).catch(() => old || Response.error());
    }
    if (!old) return net;
    net.catch(() => {});
    return old;
  }));
});
