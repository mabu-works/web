// ============================================================
// 🧩 リモや共通土台
// 要素取得ヘルパーと Service Worker 登録を
// 接続側 (viewer) と共有側 (host) で共有する (v1.1.0 基礎再設計で集約)。
// ============================================================
"use strict";

const $ = (id) => document.getElementById(id);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
