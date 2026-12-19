// ============================================================
// 🧰 全ページ共通の土台
// DOMヘルパー、HTMLエスケープ、震度バッジ、取得エラー表示、
// キャンバススロット、テーマ切り替え、Service Worker登録を担う。
// 各ページのスクリプトは必要なものだけを取り込んで使う。
// データ処理の本体は js/lib/ にある。
// ============================================================

import { scaleLabel, scaleStyle } from "./lib/core.js";

// ----------------------------------------------------------
// 🛡️ HTML文字列へ埋め込む値のエスケープ。ページに届くデータ
// （ハブのイベント、マスターデータ、ジオコーディング結果）は
// すべて、これを通してから innerHTML へ入れる
// ----------------------------------------------------------
export function esc(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// -------------------------------------------------
// 📳 震度バッジ（components/ScaleBadge.tsx の移植）
// -------------------------------------------------
export function scaleBadge(scale, size = "md") {
  const color = scaleStyle(scale).color;
  const fg = scale === 40 ? "#212121" : "#ffffff";
  return `<span class="scale-badge scale-badge-${size}" style="background-color:${color};color:${fg}">${esc(scaleLabel(scale))}</span>`;
}

// ------------------------------------------------------------
// ⚠️ 取得エラー表示（components/FetchError.tsx の移植）。再試行
// ボタンは class "retry-btn" を持ち、クリック処理は呼び出し側がつなぐ
// ------------------------------------------------------------
export function fetchErrorHtml(message) {
  return `<p class="muted">${esc(message)} <button type="button" class="retry-btn">再試行</button></p>`;
}

// ------------------------------------------------------------
// 🔁 fetchErrorHtml で描いた範囲の中の再試行ボタンに処理をつなぐ
// ------------------------------------------------------------
export function wireRetry(root, onRetry) {
  const btn = root.querySelector(".retry-btn");
  if (btn) btn.addEventListener("click", () => onRetry());
}

// ------------------------------------------------------------
// 🗺️ キャンバススロット（components/CanvasSlot.tsx の移植）: 非同期
// ビルダーを実行して、できたキャンバスを置く。失敗・空の場合は
// 元の実装どおり何も描かない
// 描画済みキャンバスの保持
// キーを渡すと描画済みキャンバスを保持し、再描画で作り直された
// スロットへ同じ要素を移し替える。生成中の再描画でも結果は
// 保持され、次の描画で表示される。
// ------------------------------------------------------------
const canvasSlotCache = new Map();
export async function canvasSlot(container, build, caption, key) {
  if (!container) return;
  if (key && canvasSlotCache.has(key)) {
    container.replaceChildren(canvasSlotCache.get(key));
    return;
  }
  container.innerHTML = `<p class="muted">地図を生成しています…</p>`;
  try {
    const canvas = await build();
    if (!canvas) {
      container.replaceChildren();
      return;
    }
    canvas.className = "map-canvas";
    if (key) {
      canvasSlotCache.set(key, canvas);
      while (canvasSlotCache.size > 8) {
        const oldest = canvasSlotCache.keys().next().value;
        if (oldest === key) break;
        canvasSlotCache.delete(oldest);
      }
    }
    container.replaceChildren(canvas);
    if (caption) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = caption;
      container.appendChild(p);
    }
  } catch {
    // ----------------------------------
    // 地図生成失敗時はスロットを空にする
    // ----------------------------------
    container.replaceChildren();
  }
}

// -----------------------------------------------------------
// 🎨 テーマ: ダークがこのサイトの設計上の既定。切り替え結果は
// localStorage（"bosai-theme"）に保存する
// -----------------------------------------------------------
export function initTheme() {
  const btn = document.querySelector(".theme-toggle");
  const apply = (theme) => {
    if (theme === "light") document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    if (btn) btn.textContent = theme === "light" ? "ダーク" : "ライト";
  };
  let saved = null;
  try {
    saved = localStorage.getItem("bosai-theme");
  } catch {
    saved = null;
  }
  apply(saved === "light" ? "light" : "dark");
  if (btn) {
    btn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      try {
        localStorage.setItem("bosai-theme", next);
      } catch {
        // ---------------------------------------------
        // 📌 保存先が使えなくても切り替え自体は効かせる
        // ---------------------------------------------
      }
      apply(next);
    });
  }
}

// ------------------------------------------------------------
// ⚙️ Service Worker の登録（components/SwRegister.tsx の移植）
// ------------------------------------------------------------
export function registerSw() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // -----------------------------------------
      // 📌 登録に失敗してもサイトはそのまま使える
      // -----------------------------------------
    });
  }
}

// ------------------------------------------
// 🚀 全ページで実行: テーマと Service Worker
// ------------------------------------------
initTheme();
registerSw();
