// Keeps Rabbit Hole on the phone. The app itself is stored when it is first opened, each reel's sound when it is first played.
const V = 'vd6cb688b', CORE = ["./", "fonts.css", "sound.json", "vd6cb688b/app.css", "vd6cb688b/app.js", "audio/sfx.mp3", "audio/quiet.mp3", "icons/icon-180.png", "fonts/nunito-latin-900-normal.woff2", "fonts/oxanium-latin-700-normal.woff2", "fonts/barlow-condensed-latin-800-normal.woff2", "fonts/bangers-latin-400-normal.woff2", "fonts/jersey-15-latin-400-normal.woff2", "fonts/instrument-serif-latin-400-normal.woff2", "fonts/barlow-condensed-latin-800-italic.woff2", "fonts/inter-latin-500-normal.woff2", "fonts/caveat-brush-latin-400-normal.woff2", "fonts/lilita-one-latin-400-normal.woff2", "fonts/kalam-latin-700-normal.woff2", "fonts/fredoka-latin-700-normal.woff2", "fonts/kaushan-script-latin-400-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/inter-latin-800-normal.woff2", "fonts/bree-serif-latin-400-normal.woff2", "fonts/eb-garamond-latin-500-normal.woff2"], APP = 'app-' + V, MEDIA = 'sound', MOST = 260;
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('app-') && k !== APP) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(r.mode === 'navigate' ? page(r) : file(r, /\/audio\/(?!m-|sfx|quiet)/.test(u.pathname) ? MEDIA : APP));
});
// The page: the newest one, or the stored one when there is no signal.
async function page(r) {
  const c = await caches.open(APP), stop = new AbortController(), t = setTimeout(() => stop.abort(), 4000);
  try { const n = await fetch(r.url, { signal: stop.signal }); clearTimeout(t); if (n.ok) { c.put('./', n.clone()).catch(() => {}); return n; } } catch (e) { /* no signal */ }
  return (await c.match('./')) || (await caches.match('./')) || Response.error();
}
// Everything else: the stored copy, or else fetch it once and store it.
async function file(r, name) {
  const c = await caches.open(name), u = r.url.split('#')[0]; let n = await c.match(u);
  if (!n) { n = await fetch(u); if (n.status !== 200) return n; const copy = n.clone(); c.put(u, copy).then(async () => { if (name !== MEDIA) return; const L = await c.keys(); if (L.length > MOST) for (const k of L.slice(0, 30)) await c.delete(k); }).catch(() => {}); }
  const m = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range') || ''); if (!m) return n;
  const b = await n.arrayBuffer(), a = +m[1], z = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1; // Safari's player insists on getting just the slice it asked for
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': n.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${a}-${z}/${b.byteLength}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } });
}
