// Αυξάνεις τον αριθμό (v1 -> v2) κάθε φορά που ανεβάζεις νέα έκδοση, για να ανανεωθεί η cache.
const CACHE = "mealprep-v5";
const ASSETS = [
  "./",
  "index.html",
  "css/style.css",
  "js/app.js",
  "data/recipes.json",
  "data/ingredients.json",
  "data/translations.json",
  "manifest.json",
  "icon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Προτεραιότητα στο δίκτυο: όταν υπάρχει σύνδεση παίρνει πάντα τη νεότερη έκδοση, αλλιώς χρησιμοποιεί την cache (offline).
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
