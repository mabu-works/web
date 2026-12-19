"use strict";

// ============================================================
// 🎲 kakupro Web アプリ（画面まわり）
// 生成ロジックは js/profile-core.js（KakuproCore）に寄せ、ここは DOM と
// ブラウザ API（Canvas / Clipboard / localStorage）の配線だけを行う。
// ============================================================
const Core = window.KakuproCore;

// ------------------------------------------------------------
// 🗝️ 項目ごとの状態（値と固定フラグ）。開いた時点で1人分を生成する
// ------------------------------------------------------------
const state = Core.createState();

// ==================
// 🖥️ DOM 描画
// ==================

// ------------------------
// 🔍 id から要素を取得する
// ------------------------
const $ = (id) => document.getElementById(id);
const listEl = $("profile-list");
const statusEl = $("status");
const shareEl = $("share-text");

// -------------------------
// 📣 ステータス文を表示する
// -------------------------
function setStatus(msg) {
  statusEl.textContent = msg;
}

// -------------------------------
// 🧱 項目ごとの表示行を組み立てる
// -------------------------------
function buildRows() {
  listEl.innerHTML = "";
  for (const f of Core.FIELDS) {
    const row = document.createElement("div");
    row.className = "profile-row";

    const label = document.createElement("span");
    label.className = "label";
    label.textContent = f.label;

    const value = document.createElement("span");
    value.className = "value";
    value.id = "value-" + f.key;
    value.textContent = state[f.key].value;

    const lockLabel = document.createElement("label");
    lockLabel.className = "lock";
    const lockBox = document.createElement("input");
    lockBox.type = "checkbox";
    lockBox.id = "lock-" + f.key;
    lockBox.addEventListener("change", () => {
      state[f.key].locked = lockBox.checked;
      setStatus(f.label + "を" + (lockBox.checked ? "固定しました。" : "固定を解除しました。"));
    });
    lockLabel.append(lockBox, document.createTextNode("固定"));

    const reroll = document.createElement("button");
    reroll.type = "button";
    reroll.className = "reroll";
    reroll.textContent = "再抽選";
    reroll.addEventListener("click", () => {
      Core.rerollField(state, f.key);
      refresh();
      setStatus(f.label + "を引き直しました。");
    });

    row.append(label, value, lockLabel, reroll);
    listEl.appendChild(row);
  }
}

// ---------------------------------------
// 🔄 表示と共有テキスト・カードを更新する
// ---------------------------------------
function refresh() {
  for (const f of Core.FIELDS) {
    $("value-" + f.key).textContent = state[f.key].value;
  }
  shareEl.value = Core.profileText(state);
  drawCard();
}

// =======================
// 🖼️ カード描画（Canvas）
// =======================

// -------------------------------------
// 🖼️ プロフィールカードを Canvas に描く
// -------------------------------------
function drawCard() {
  const canvas = $("card-canvas");
  const ctx = canvas.getContext("2d");
  // ------------------
  // カード画像の大きさ
  // ------------------
  const W = 1200,
    H = 630;

  ctx.fillStyle = "#123a3f";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#0e7c86";
  ctx.fillRect(0, 0, W, 14);
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.fillStyle = "#7dd3d8";
  ctx.font = "700 28px sans-serif";
  ctx.fillText("架空プロフィール", 64, 88);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 64px sans-serif";
  ctx.fillText(state.name.value, 64, 168);

  ctx.font = "30px sans-serif";
  let y = 236;
  for (const key of Core.CARD_ROW_KEYS) {
    const field = Core.FIELDS.find((f) => f.key === key);
    ctx.fillStyle = "#7dd3d8";
    ctx.font = "700 28px sans-serif";
    ctx.fillText(field.label, 64, y);
    ctx.fillStyle = "#ffffff";
    ctx.font = "30px sans-serif";
    ctx.fillText(state[key].value, 250, y);
    y += 48;
  }

  // ------------------------------------------------------------
  // 💬 一言コメントとクレジットが重ならないよう、行間を詰めて下部に余白を確保する
  // ------------------------------------------------------------
  ctx.fillStyle = "#fde68a";
  ctx.font = "700 30px sans-serif";
  ctx.fillText(Core.formatCardComment(state.comment.value), 64, y + 22);

  ctx.fillStyle = "#8fb7ba";
  ctx.font = "24px sans-serif";
  ctx.fillText("kakupro — 架空プロフィール生成器", 64, H - 40);
}

// ==================
// 🔘 ボタン
// ==================

// -----------------------
// 🔄 固定以外を再生成する
// -----------------------
$("btn-regen").addEventListener("click", () => {
  Core.regenerateUnlocked(state);
  refresh();
  setStatus("固定した項目以外を再生成しました。");
});

// -----------------------
// 🎲 全部の項目を作り直す
// -----------------------
$("btn-all-new").addEventListener("click", () => {
  Core.regenerateAll(state);
  refresh();
  setStatus("全部の項目を作り直しました（固定チェックはそのままです）。");
});

// -------------------------------
// 🖼️ カード画像をダウンロードする
// -------------------------------
$("btn-card").addEventListener("click", () => {
  drawCard();
  const a = document.createElement("a");
  a.download = "kakupro-card.png";
  a.href = $("card-canvas").toDataURL("image/png");
  a.click();
  setStatus("プロフィールカードをダウンロードしました。");
});

// ---------------------------
// 📋 共有テキストをコピーする
// ---------------------------
$("btn-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(shareEl.value);
    setStatus("テキストをコピーしました。");
  } catch (e) {
    shareEl.select();
    document.execCommand("copy");
    setStatus("テキストをコピーしました。");
  }
});

// ==================
// 🎨 テーマ切り替え
// ==================

// ---------------------------------------------------
// 💡 見た目のみの切り替え・生成ロジックには触れない
// 🌙 保存済みテーマを復元して切り替えボタンを設定する
// ---------------------------------------------------
(function initTheme() {
  var root = document.documentElement;
  if (!root || !root.getAttribute || !root.setAttribute) return;
  function apply(theme) {
    root.setAttribute("data-theme", theme);
    var btn = document.getElementById("themeToggle");
    // ------------------------------------------------
    // 🎨 アイコン表示は CSS が data-theme で切り替える
    // ------------------------------------------------
  }
  var current = root.getAttribute("data-theme");
  if (current !== "light" && current !== "dark") {
    try {
      current = localStorage.getItem("kakupro-theme");
    } catch (e) {
      current = null;
    }
  }
  apply(current === "light" ? "light" : "dark");
  var btn = document.getElementById("themeToggle");
  if (btn && btn.addEventListener) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(next);
      // -------------------------------------
      // 💾 保存できなくても切り替え自体は有効
      // -------------------------------------
      try {
        localStorage.setItem("kakupro-theme", next);
      } catch (e) {}
    });
  }
})();

// ==================
// 🚀 初期化
// ==================

buildRows();
refresh();
