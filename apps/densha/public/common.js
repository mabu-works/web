// ============================================================
// 🧩 densha 共通土台
// DOM生成・ステータスチップ・時刻整形・Service Worker登録を
// トップページと地域ページで共有する (v1.1.0 基礎再設計で集約)。
// ============================================================
"use strict";

const SEVERITY = { suspended: 4, delay: 3, other: 2, resumed: 1, normal: 0, unknown: 0 };

const REGION_NAMES = {
  hokkaido: "北海道",
  tohoku: "東北",
  kanto: "関東",
  chubu: "中部",
  kinki: "近畿",
  chugoku: "中国",
  shikoku: "四国",
  kyushu: "九州・沖縄",
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function chip(line) {
  return el("span", "chip " + (line.status || "unknown"), line.statusText || "");
}

function formatTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tokyo",
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("/sw.js").catch(function () {
      // ---------------------------
      // 💤 登録失敗時は通常表示のみ
      // ---------------------------
    });
  });
}
