"use strict";
// ============================================================
// 🎰 ガチャのコアロジック（DOM に触れない純粋関数）
// 抽選・絞り込み・お気に入りの検証・統計計算・シェア文面の組み立てを
// ここに集約する。ブラウザでは通常スクリプトとして読み込まれて
// グローバル GachaCore を提供し、Node ではテスト用に export される。
// ============================================================

const GachaCore = (() => {
  // -----------------------------
  // 🗂️ 「すべて」を表す絞り込み値
  // -----------------------------
  const ALL = "すべて";

  // ---------------------------------------------------
  // 📋 カテゴリ一覧を、データに現れる順序で重複なく返す
  // ---------------------------------------------------
  function categoriesOf(topics) {
    const seen = new Set();
    const result = [];
    for (const t of topics) {
      if (!seen.has(t.category)) {
        seen.add(t.category);
        result.push(t.category);
      }
    }
    return result;
  }

  // -----------------------------------------------------------
  // 🔢 カテゴリごとの件数を返す（キーの順序はカテゴリの出現順）
  // -----------------------------------------------------------
  function countByCategory(topics) {
    const counts = {};
    for (const t of topics) {
      counts[t.category] = (counts[t.category] || 0) + 1;
    }
    return counts;
  }

  // ------------------------------------------------------------
  // 🎲 選択中カテゴリで抽選対象を絞り込む（ALL なら全件のコピー）
  // ------------------------------------------------------------
  function poolFor(topics, selectedCategory) {
    if (selectedCategory === ALL) return topics.slice();
    return topics.filter((t) => t.category === selectedCategory);
  }

  // ------------------------------------------------------------
  // 🎲 候補から1件引く。候補が2件以上あり lastText があれば直前と同じ話題を避ける。
  // 候補が空なら null。rng は [0, 1) を返す関数（テストで差し替え可能）。
  // ------------------------------------------------------------
  function drawTopic(pool, lastText, rng) {
    if (!pool || pool.length === 0) return null;
    const random = typeof rng === "function" ? rng : Math.random;
    let candidates = pool;
    if (pool.length > 1 && lastText) {
      const filtered = pool.filter((t) => t.text !== lastText);
      if (filtered.length > 0) candidates = filtered;
    }
    return candidates[Math.floor(random() * candidates.length)];
  }

  // ---------------------------------------------------
  // 💾 保存済みお気に入りのうち、実在する話題だけを残す
  // ---------------------------------------------------
  function filterValidFavorites(topics, favorites) {
    if (!Array.isArray(favorites)) return [];
    return favorites.filter(
      (x) => x && typeof x.text === "string" && topics.some((t) => t.text === x.text),
    );
  }

  // -------------------------------
  // ⭐ 話題がお気に入り済みか調べる
  // -------------------------------
  function isFavorite(favorites, text) {
    return favorites.some((f) => f.text === text);
  }

  // -------------------------------
  // 💬 X シェア用の文面を組み立てる
  // -------------------------------
  function buildShareText(topic) {
    return "" + topic.text + "（カテゴリ: " + topic.category + "） #話題ガチャ #まぶ鯖";
  }

  // --------------------------------
  // 🔗 X シェア用の URL を組み立てる
  // --------------------------------
  function buildShareUrl(topic) {
    return "https://twitter.com/intent/tweet?text=" + encodeURIComponent(buildShareText(topic));
  }

  // ------------------------------------------------------------
  // 🎰 ガチャ下部の注記文（カテゴリ選択時に表示する説明）を組み立てる
  // ------------------------------------------------------------
  function buildNoteText(topics, selectedCategory, poolSize) {
    if (selectedCategory === ALL) {
      return "全" + topics.length + "件からランダム表示（直前と同じ話題は出ません）";
    }
    return (
      "「" +
      selectedCategory +
      "」の " +
      poolSize +
      " 件からランダム表示（直前と同じ話題は出ません）"
    );
  }

  // ----------------------------------------------------------
  // 📊 統計表示の値を計算する
  // remaining は「現在のプールの中でまだ引いていない話題の数」
  // ----------------------------------------------------------
  function computeStats(topics, pool, history) {
    const drawnInPool = new Set(
      history.filter((h) => pool.some((p) => p.text === h.text)).map((h) => h.text),
    );
    return {
      total: topics.length,
      poolSize: pool.length,
      remaining: Math.max(0, pool.length - drawnInPool.size),
      drawn: history.length,
    };
  }

  return {
    ALL,
    categoriesOf,
    countByCategory,
    poolFor,
    drawTopic,
    filterValidFavorites,
    isFavorite,
    buildShareText,
    buildShareUrl,
    buildNoteText,
    computeStats,
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = GachaCore;
}
