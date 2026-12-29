// Garde le jeu disponible hors connexion : réseau d'abord pour le code, copie locale pour les gros fichiers.
const C = "belier-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith("http") || new URL(e.request.url).hostname === "api.anthropic.com") return;
  const gros = /\.(mp3|webp|png)$|models\/|three\.min/.test(new URL(e.request.url).pathname);
  const net = () => fetch(e.request).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; });
  e.respondWith(gros ? caches.match(e.request).then(r => r || net()) : net().catch(() => caches.match(e.request)));
});
