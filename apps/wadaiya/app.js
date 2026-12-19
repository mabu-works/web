"use strict";
// ============================================================
// 🎰 話題ガチャ - 画面の動作
// 話題データは topics.js（TOPIC_BANK）、純粋な計算は gacha-core.js
// （GachaCore）にあり、このファイルは DOM とのつなぎ込みだけを行う。
// ============================================================

// ------------------
// 📌 定数
// ------------------
const TOPICS = TOPIC_BANK;
const ALL = GachaCore.ALL;
const FAV_KEY = "wadai-gacha-favorites-v1";
const THEME_KEY = "wadaiya-theme";
// --------------------
// シャッフル演出の長さ
// --------------------
const SPIN_MS = 900;
// ----------------------------
// シャッフル演出の切り替え間隔
// ----------------------------
const SPIN_STEP = 70;

// ------------------
// 📊 状態
// ------------------
let selectedCategory = ALL;
// ---------------------------------
// 現在表示中の話題 {category, text}
// ---------------------------------
let current = null;
// ----------------------------------------
// 直前に引いた話題の文（連続重複の回避用）
// ----------------------------------------
let lastText = null;
// --------------------------------------
// このセッションで引いた履歴（新しい順）
// --------------------------------------
let history = [];
let favorites = loadFavorites();
let spinning = false;

// ------------------
// 🧩 DOM 要素
// ------------------
const $ = (id) => document.getElementById(id);
const els = {
  chips: $("categoryChips"),
  card: $("topicCard"),
  machine: document.querySelector(".capsule-machine"),
  category: $("topicCategory"),
  text: $("topicText"),
  meta: $("topicMeta"),
  gachaBtn: $("gachaBtn"),
  note: $("gachaNote"),
  copyBtn: $("copyBtn"),
  shareLink: $("shareLink"),
  favBtn: $("favBtn"),
  toast: $("toast"),
  statTotal: $("statTotal"),
  statPool: $("statPool"),
  statRemaining: $("statRemaining"),
  statDrawn: $("statDrawn"),
  historyList: $("historyList"),
  historyEmpty: $("historyEmpty"),
  historyCount: $("historyCount"),
  favList: $("favList"),
  favEmpty: $("favEmpty"),
  favCount: $("favCount"),
};

// ---------------------------------------------------------
// ⭐ お気に入りの読み書き（localStorage）
// 💾 保存済みお気に入りを読み込む（実在する話題だけを残す）
// ---------------------------------------------------------
function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    if (!raw) return [];
    return GachaCore.filterValidFavorites(TOPICS, JSON.parse(raw));
  } catch (e) {
    return [];
  }
}
// -----------------------------------------------------------
// 💾 お気に入りを保存する（保存できない環境でも動作は続ける）
// -----------------------------------------------------------
function saveFavorites() {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  } catch (e) {
    // -----------------------
    // 💾 保存不可でも動作継続
    // -----------------------
  }
}

// ------------------
// 🎲 抽選対象
// ------------------
function getPool() {
  return GachaCore.poolFor(TOPICS, selectedCategory);
}

// ------------------
// 📌 トースト
// ------------------
function showToast(msg) {
  els.toast.textContent = msg;
  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => {
    els.toast.textContent = "";
  }, 2600);
}

// ------------------
// 🗂️ カテゴリチップ
// ------------------
function renderChips() {
  els.chips.innerHTML = "";
  const counts = GachaCore.countByCategory(TOPICS);
  const defs = [{ name: ALL, count: TOPICS.length }].concat(
    GachaCore.categoriesOf(TOPICS).map((c) => ({ name: c, count: counts[c] })),
  );
  for (const d of defs) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (selectedCategory === d.name ? " active" : "");
    b.setAttribute("aria-pressed", selectedCategory === d.name ? "true" : "false");
    b.appendChild(document.createTextNode(d.name));
    const sm = document.createElement("small");
    sm.textContent = d.count + "件";
    b.appendChild(sm);
    b.addEventListener("click", () => {
      selectedCategory = d.name;
      renderChips();
      updateStats();
      els.note.textContent = GachaCore.buildNoteText(TOPICS, selectedCategory, d.count);
    });
    els.chips.appendChild(b);
  }
}

// -------------------
// 📊 統計と件数バッジ
// -------------------
function updateStats() {
  const stats = GachaCore.computeStats(TOPICS, getPool(), history);
  els.statTotal.textContent = String(stats.total);
  els.statPool.textContent = String(stats.poolSize);
  els.statRemaining.textContent = String(stats.remaining);
  els.statDrawn.textContent = String(stats.drawn);
  els.historyCount.textContent = String(history.length);
  els.favCount.textContent = String(favorites.length);
}

// -------------------------
// 📊 アクションボタンの状態
// -------------------------
function updateActions() {
  const has = !!current;
  els.copyBtn.disabled = !has;
  els.favBtn.disabled = !has;
  if (has) {
    els.shareLink.href = GachaCore.buildShareUrl(current);
    els.shareLink.removeAttribute("aria-disabled");
    const fav = GachaCore.isFavorite(favorites, current.text);
    els.favBtn.textContent = fav ? "★ お気に入り済み" : "☆ お気に入り";
    els.favBtn.classList.toggle("is-fav", fav);
  } else {
    els.shareLink.href = "#";
    els.shareLink.setAttribute("aria-disabled", "true");
    els.favBtn.textContent = "☆ お気に入り";
    els.favBtn.classList.remove("is-fav");
  }
}

// -------------------
// 💬 話題カードの表示
// -------------------
function displayTopic(topic, count) {
  current = topic;
  els.category.textContent = topic.category;
  els.text.textContent = topic.text;
  els.meta.textContent = count ? "通算 " + count + " 回目に引いた話題" : "";
  els.card.classList.remove("pop");
  // ----------------------------
  // アニメーションを再発火させる
  // ----------------------------
  void els.card.offsetWidth;
  els.card.classList.add("pop");
  updateActions();
}

// -----------------------------------
// 🎰 ガチャ本体（シャッフル演出つき）
// -----------------------------------
function spin() {
  if (spinning) return;
  const pool = getPool();
  if (pool.length === 0) {
    showToast("対象の話題がありません");
    return;
  }
  // -----------------------------------------------
  // 💬 当たりは先に決める（直前と同じ話題は避ける）
  // -----------------------------------------------
  const finalTopic = GachaCore.drawTopic(pool, lastText);

  spinning = true;
  els.gachaBtn.disabled = true;
  els.card.classList.add("shuffling");
  if (els.machine) els.machine.classList.add("spinning");

  const started = Date.now();
  const timer = window.setInterval(() => {
    const r = pool[Math.floor(Math.random() * pool.length)];
    els.category.textContent = r.category;
    els.text.textContent = r.text;
    if (Date.now() - started >= SPIN_MS) {
      window.clearInterval(timer);
      spinning = false;
      els.gachaBtn.disabled = false;
      els.card.classList.remove("shuffling");
      if (els.machine) els.machine.classList.remove("spinning");
      lastText = finalTopic.text;
      history.unshift(finalTopic);
      displayTopic(finalTopic, history.length);
      renderHistory();
      updateStats();
    }
  }, SPIN_STEP);
}

// ------------------------------------------------------------
// 📜 履歴・お気に入りの一覧
// 📋 一覧の1行を作る（クリックでカードに表示、お気に入り一覧では解除ボタン付き）
// ------------------------------------------------------------
function makeListItem(topic, isFavList) {
  const li = document.createElement("li");
  const main = document.createElement("div");
  main.className = "li-main";
  const cat = document.createElement("span");
  cat.className = "li-cat";
  cat.textContent = topic.category;
  const tx = document.createElement("span");
  tx.className = "li-text";
  tx.textContent = topic.text;
  main.appendChild(cat);
  main.appendChild(tx);
  main.title = "タップで表示";
  main.addEventListener("click", () => {
    displayTopic(topic, 0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  li.appendChild(main);
  if (isFavList) {
    const del = document.createElement("button");
    del.type = "button";
    del.className = "li-del";
    del.textContent = "★";
    del.title = "お気に入りから外す";
    del.setAttribute("aria-label", "お気に入りから外す: " + topic.text);
    del.addEventListener("click", () => {
      favorites = favorites.filter((f) => f.text !== topic.text);
      saveFavorites();
      renderFavorites();
      showToast("お気に入りから外しました");
    });
    li.appendChild(del);
  }
  return li;
}

// ---------------------
// 📜 履歴一覧を描画する
// ---------------------
function renderHistory() {
  els.historyList.innerHTML = "";
  els.historyEmpty.style.display = history.length ? "none" : "";
  for (const h of history) {
    els.historyList.appendChild(makeListItem(h, false));
  }
}

// ---------------------------
// ⭐ お気に入り一覧を描画する
// ---------------------------
function renderFavorites() {
  els.favList.innerHTML = "";
  els.favEmpty.style.display = favorites.length ? "none" : "";
  for (const f of favorites) {
    els.favList.appendChild(makeListItem(f, true));
  }
  updateStats();
  updateActions();
}

// ------------------
// 📌 イベント
// ------------------
els.gachaBtn.addEventListener("click", spin);

els.copyBtn.addEventListener("click", async () => {
  if (!current) return;
  const text = current.text;
  try {
    await navigator.clipboard.writeText(text);
    showToast("コピーしました");
  } catch (e) {
    // ---------------------------------------------------
    // ⚠️ Clipboard API が使えない環境向けのフォールバック
    // ---------------------------------------------------
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("コピーしました");
    } catch (e2) {
      showToast("コピーできませんでした");
    }
    document.body.removeChild(ta);
  }
});

els.favBtn.addEventListener("click", () => {
  if (!current) return;
  if (GachaCore.isFavorite(favorites, current.text)) {
    favorites = favorites.filter((f) => f.text !== current.text);
    showToast("お気に入りから外しました");
  } else {
    favorites.unshift({ category: current.category, text: current.text });
    showToast("お気に入りに保存しました");
  }
  saveFavorites();
  renderFavorites();
});

$("clearHistoryBtn").addEventListener("click", () => {
  history = [];
  lastText = current ? current.text : null;
  renderHistory();
  updateStats();
  showToast("履歴を消しました");
});

$("clearFavBtn").addEventListener("click", () => {
  favorites = [];
  saveFavorites();
  renderFavorites();
  showToast("お気に入りを全部外しました");
});

// -----------------------------------------------------------
// 🌙 テーマ（ダーク既定＋ライト切り替え、選択を保存）
// アイコンの出し分けは style.css の data-theme セレクタが行う
// -----------------------------------------------------------
(function initTheme() {
  const root = document.documentElement;
  if (!root || !root.getAttribute || !root.setAttribute) return;
  function apply(theme) {
    root.setAttribute("data-theme", theme);
  }
  let theme = root.getAttribute("data-theme");
  if (theme !== "light" && theme !== "dark") {
    try {
      theme = localStorage.getItem(THEME_KEY);
    } catch (e) {
      theme = null;
    }
  }
  apply(theme === "light" ? "light" : "dark");
  const btn = $("themeToggle");
  if (btn && btn.addEventListener) {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        // -------------------------------------
        // 💾 保存できなくても切り替え自体は有効
        // -------------------------------------
      }
    });
  }
})();

// ------------------
// 🚀 初期化
// ------------------
renderChips();
renderHistory();
renderFavorites();
updateStats();
updateActions();
