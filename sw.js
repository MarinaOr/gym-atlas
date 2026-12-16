// Offline support: serve from cache first, refresh the cache in the background.
const VERSION = 'gym-atlas-v68';
const IMAGES = 'gym-atlas-img-v11';   // 3D renders: kept across app updates (bump only when most of them change)
const REDONE = /st-hamstring/;   // images remade since then: downloaded again (none: /$^/)
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/data.js', 'js/figure.js', 'js/bodymap.js', 'js/store.js', 'js/load.js', 'js/plangen.js', 'js/focus.js', 'js/aim.js', 'js/scale.js', 'js/mobility.js', 'js/flex.js', 'js/flows.js', 'js/challenges.js', 'js/moveviews.js', 'js/plancheck.js', 'js/setup.js', 'js/mysetup.js', 'js/stats.js', 'js/renders.js', 'js/timing.js', 'js/rest.js', 'js/bars.js', 'js/form.js', 'js/muscles3d.js', 'js/goals.js', 'js/weekplan.js', 'js/moves.js', 'js/energy.js', 'js/body3d.js', 'js/body-rig.js', 'js/detail3d.js', 'js/machines.js', 'js/steps.js', 'js/viewer3d.js', 'js/hair3d.js', 'js/grasp.js', 'js/handles.js', 'js/grips.js', 'js/flex-kit.js', 'js/pilates.js', 'js/sessions.js', 'js/likes.js', 'js/weekmix.js', 'js/agenda.js', 'js/weekviews.js', 'img/body.bin',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'js/hold.js', 'js/circuits.js', 'js/cardio.js', 'js/photos.js',
];

// An update must take the files from the server: the browser's own cache can hold the previous version for 10 minutes
const fresh = u => new Request(u, { cache: 'reload' });
self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(VERSION).then(c => c.addAll(FILES.map(fresh))),
    // save every 3D image for offline use; ones already saved are skipped
    caches.open(IMAGES).then(async c => {
      const list = await fetch('img/ex/index.json').then(r => r.json()).catch(() => []);
      const have = new Set((await c.keys()).map(r => new URL(r.url).pathname.split('/').slice(-3).join('/')));
      await Promise.all(list.filter(u => !have.has(u) || REDONE.test(u)).map(u => c.add(fresh(u)).catch(() => {})));
    }),
  ]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== IMAGES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(/[/]img[/](ex|pick)[/]/.test(req.url) ? IMAGES : VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
