/* Offline und schneller Start: Die App-Dateien kommen sofort aus dem Speicher. Kurz nach dem Start holt der Hintergrund
   einen neuen Stand, immer alle Dateien zusammen, damit nie alte und neue gemischt laufen. Cover und Szenenbilder bleiben auf dem Gerät. */
const SHELL = 'stapel-app-v1', PICS = 'stapel-bilder-v1', MAX = 2000;
const FILES = ['./', 'index.html', 'style.css', 'config.js', 'api.js', 'store.js', 'app.js', 'vendor/supabase.js', 'manifest.webmanifest', 'icons/logo-192.png'];
/* fehlt eine davon, läuft die App trotzdem */
const EXTRA = ['icons/logo-180.png', 'en.js', 'datenschutz.html', 'regeln.html', 'fonts/hanken-grotesk.woff2', 'fonts/oswald.woff2', 'fonts/josefin-sans.woff2', 'fonts/cormorant-garamond.woff2', 'fonts/playfair-display.woff2', 'fonts/libre-baskerville.woff2', 'deko.js', 'alt.js', 'tmdb.svg', ...['eiche', 'nussbaum', 'nussbaum-dunkel', 'birke', 'birke-hell', 'eiche-hell'].map(n => `holz/${n}.jpg`)];
/* mode: reload umgeht den Zwischenspeicher des Browsers, no-cache fragt nur nach, ob sich etwas geändert hat */
async function refresh(mode, extra = true) {
  const c = await caches.open(SHELL), load = f => fetch(new Request(f, { cache: mode }));
  const need = await Promise.all(FILES.map(async f => { const r = await load(f); if (!r.ok) throw new Error(f + ' ' + r.status); return [f, r]; }));
  const more = extra ? (await Promise.allSettled(EXTRA.map(async f => [f, await load(f)]))).filter(p => p.status === 'fulfilled' && p.value[1].ok).map(p => p.value) : [];
  await Promise.all([...need, ...more].map(([f, r]) => c.put(f, r)));
}
self.addEventListener('install', e => e.waitUntil(refresh('reload').then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => ![SHELL, PICS].includes(n)).map(n => caches.delete(n)))).then(() => self.clients.claim())));

let last = 0;
/* nach jedem Start höchstens einmal in zwei Minuten, und erst, wenn die Seite steht */
const later = async () => { if (Date.now() - last < 12e4) return; last = Date.now(); await new Promise(r => setTimeout(r, 6000)); await refresh('no-cache').catch(() => { last = 0; }); };

async function trim(c) { const k = await c.keys(); for (const r of k.slice(0, Math.max(0, k.length - MAX))) await c.delete(r); }
async function picture(req) {
  const c = await caches.open(PICS), hit = await c.match(req.url); if (hit) return hit;
  const r = await fetch(req); if (r.ok && r.type !== 'opaque') { await c.put(req.url, r.clone()); if (Math.random() < .05) trim(c); }
  return r;
}
async function shell(req) {
  const c = await caches.open(SHELL), hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit;
  try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r; }
  catch (e) { const home = req.mode === 'navigate' && await c.match('index.html'); if (home) return home; throw e; }
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return; const u = new URL(req.url);
  if (/^(covers\.openlibrary\.org|image\.tmdb\.org|is\d-ssl\.mzstatic\.com)$/.test(u.host) || u.pathname.includes('/storage/v1/object/public/covers/')) return e.respondWith(picture(req));
  if (u.origin !== location.origin) return;
  /* die App bittet um den neuen Stand, bevor sie sich neu lädt */
  if (u.pathname.endsWith('/stapel-frisch')) return e.respondWith(refresh('reload').then(() => new Response('ok'), () => new Response('', { status: 503 })));
  /* nur Abfragen aus dem Code, nicht Seite, Skripte und Stil: die tragen beim Neuladen je nach Browser dieselben Kennzeichen */
  if (req.mode !== 'navigate' && !req.destination) {
    /* Frage nach einer neuen Version: immer aus dem Netz, ohne den Speicher zu verändern */
    if (req.cache === 'no-cache' || req.cache === 'no-store') return;
    /* ältere App-Fassungen legen vor dem Neuladen so ab */
    if (req.cache === 'reload') return e.respondWith(fetch(req).then(async r => { if (r.ok) await (await caches.open(SHELL)).put(req.url, r.clone()); return r; }));
  }
  if (req.mode === 'navigate') e.waitUntil(later());
  e.respondWith(shell(req));
});
