// ===========================================
// 📦 オフライン用キャッシュ（Service Worker）
// ===========================================

// -----------------------------------------------
// 📦 キャッシュ名（アプリの版に合わせて更新する）
// -----------------------------------------------
const CACHE_NAME = "mikuji-v3";

// ---------------------------------
// 📦 キャッシュするアプリの資産一覧
// ---------------------------------
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

// -----------------------------------------------------
// 📦 インストール時にアプリの資産をキャッシュへ保存する
// -----------------------------------------------------
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

// -------------------------------------
// 📦 有効化時に古いキャッシュを削除する
// -------------------------------------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      ),
  );
  self.clients.claim();
});

// ------------------------------------------------------------
// 📦 キャッシュを返しつつ裏で最新版を取りに行く（stale-while-revalidate）
// ------------------------------------------------------------
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
