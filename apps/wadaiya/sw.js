// ------------------------------------------------------------
// 📦 話題ガチャ service worker
// 全コンテンツが同一オリジンなので、アプリの殻をキャッシュしてオフラインでも開けるようにする。
// 取得は「キャッシュを即返しつつ裏で取り直す」方式で、更新は次回表示から効く。
// ------------------------------------------------------------
const CACHE = "wadaiya-v2.0.1";
const CORE = [
  "/",
  "/index.html",
  "/style.css",
  "/topics.js",
  "/gacha-core.js",
  "/app.js",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || network;
    }),
  );
});
