/* Offline: App-Dateien immer frisch, sonst aus dem Speicher. Cover und Szenenbilder bleiben auf dem Gerät. */
const SHELL = 'stapel-app-v1', PICS = 'stapel-bilder-v1', MAX = 2000;
const FILES = ['./', 'index.html', 'style.css', 'config.js', 'api.js', 'store.js', 'app.js', 'vendor/supabase.js', 'manifest.webmanifest', 'icons/icon-192.png'];
/* fehlt eine davon, läuft die App trotzdem */
const EXTRA = ['datenschutz.html', 'fonts/hanken-grotesk.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES).then(() => Promise.allSettled(EXTRA.map(f => c.add(f))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => ![SHELL, PICS].includes(n)).map(n => caches.delete(n)))).then(() => self.clients.claim())));

async function trim(c) { const k = await c.keys(); for (const r of k.slice(0, Math.max(0, k.length - MAX))) await c.delete(r); }
async function picture(req) {
  const c = await caches.open(PICS), hit = await c.match(req.url); if (hit) return hit;
  const r = await fetch(req); if (r.ok && r.type !== 'opaque') { await c.put(req.url, r.clone()); if (Math.random() < .05) trim(c); }
  return r;
}
/* die Schrift ändert sich nie: sofort aus dem Speicher */
async function font(req) { const c = await caches.open(SHELL), hit = await c.match(req.url); if (hit) return hit; const r = await fetch(req); if (r.ok) c.put(req.url, r.clone()); return r; }
async function shell(req) {
  const c = await caches.open(SHELL);
  try { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000); const r = await fetch(req, { signal: ctl.signal, cache: 'no-cache' }); clearTimeout(t); if (r.ok) c.put(req, r.clone()); return r; }
  catch (e) { const hit = await c.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' && await c.match('index.html')); if (hit) return hit; throw e; }
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return; const u = new URL(e.request.url);
  if (/^(covers\.openlibrary\.org|image\.tmdb\.org|is\d-ssl\.mzstatic\.com)$/.test(u.host) || u.pathname.includes('/storage/v1/object/public/covers/')) e.respondWith(picture(e.request));
  else if (u.origin === location.origin) e.respondWith(/\/fonts\/.+\.woff2$/.test(u.pathname) ? font(e.request) : shell(e.request));
});
