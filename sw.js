// Tallentaa äpin tiedostot puhelimeen, jotta äppi aukeaa ilman nettiä. Treenit eivät kulje tämän kautta.
// Äppi avataan aina välimuistista, ja uusi versio haetaan taustalla: muutos näkyy seuraavalla avauskerralla.
const VALIMUISTI = "kiipeily-1";
const TIEDOSTOT = ["./", "ohjelma.js", "manifest.webmanifest", "ikoni-180.png", "ikoni-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VALIMUISTI).then(c => c.addAll(TIEDOSTOT)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("kiipeily-") && n !== VALIMUISTI).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const haku = caches.open(VALIMUISTI).then(async c => {
    const vanha = await c.match(e.request, { ignoreSearch: true });
    const uusi = fetch(e.request, { cache: "no-cache" }).then(v => { if (v.ok) return c.put(e.request, v.clone()).then(() => v); return v; });
    if (vanha) { e.waitUntil(uusi.catch(() => {})); return vanha; }
    return uusi;
  });
  e.respondWith(haku);
});
