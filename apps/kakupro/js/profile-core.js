"use strict";

// ============================================================
// 🎲 kakupro コアロジック（DOM非依存）
// データプール・項目定義・生成・状態操作・共有テキストの整形を担う。
// ブラウザでは window.KakuproCore、Node では module.exports として使う。
// 乱数は差し替え可能（既定は Math.random）で、テストで再現できる。
// ============================================================
(function (global) {
  // ===========================================================
  // 🎲 生成データのプール（内容データとして旧実装から引き継ぎ）
  // ===========================================================

  const SURNAMES = [
    "佐藤",
    "鈴木",
    "高橋",
    "田中",
    "渡辺",
    "伊藤",
    "山本",
    "中村",
    "小林",
    "加藤",
    "吉田",
    "山田",
    "佐々木",
    "山口",
    "松本",
    "井上",
    "木村",
    "林",
    "清水",
    "山崎",
    "森",
    "池田",
    "阿部",
    "橋本",
    "山下",
    "石川",
    "中島",
    "石井",
    "前田",
    "藤田",
    "小川",
  ];

  const GIVEN_NAMES = [
    "大翔",
    "陽翔",
    "蓮",
    "湊",
    "蒼",
    "樹",
    "悠真",
    "陽太",
    "健太",
    "翔太",
    "陸",
    "海斗",
    "健一",
    "直樹",
    "翼",
    "悠",
    "葵",
    "結菜",
    "陽葵",
    "莉子",
    "芽依",
    "澪",
    "凛",
    "紬",
    "美咲",
    "七海",
    "さくら",
    "ひなた",
    "楓",
    "裕子",
  ];

  const JOBS = [
    "会社員",
    "教師",
    "医者",
    "看護師",
    "エンジニア",
    "デザイナー",
    "農家",
    "漁師",
    "料理人",
    "パン屋",
    "声優",
    "作家",
    "漫画家",
    "音楽家",
    "画家",
    "写真家",
    "美容師",
    "大工",
    "電気工事士",
    "警察官",
    "消防士",
    "パイロット",
    "宇宙飛行士",
    "研究者",
    "翻訳者",
    "司書",
    "保育士",
    "弁護士",
    "会計士",
    "スポーツ選手",
    "動画配信者",
    "占い師",
    "探偵",
    "花屋",
    "寿司職人",
    "駅員",
  ];

  const SKILLS = [
    "早起き",
    "暗算",
    "料理",
    "歌",
    "ダンス",
    "絵を描くこと",
    "速読",
    "抜群の記憶力",
    "方向感覚",
    "語学",
    "楽器演奏",
    "スポーツ全般",
    "裁縫",
    "DIY",
    "プログラミング",
    "将棋",
    "けん玉",
    "ものまね",
    "書道",
    "水泳",
  ];

  const LIKES = [
    "猫",
    "犬",
    "読書",
    "映画",
    "音楽",
    "ゲーム",
    "旅行",
    "甘いもの",
    "コーヒー",
    "紅茶",
    "海",
    "山",
    "星空",
    "温泉",
    "ラーメン",
    "寿司",
    "散歩",
    "昼寝",
    "写真",
    "植物",
  ];

  const DISLIKES = [
    "虫",
    "高いところ",
    "暗いところ",
    "辛いもの",
    "早起き",
    "満員電車",
    "ホラー映画",
    "注射",
    "大勢の前で話すこと",
    "運動",
    "数学",
    "片付け",
    "暑さ",
    "寒さ",
    "待ち時間",
    "渋滞",
    "人混み",
    "ピーマン",
  ];

  const PHRASES = [
    "なるほどね",
    "まあいっか",
    "とりあえず",
    "実はね",
    "〜なんだよね",
    "知らんけど",
    "まじで？",
    "おっけー",
    "なるほどなるほど",
    "だよね〜",
    "とりあえずお茶",
    "まあまあ",
    "そういうことか",
    "ほんとそれ",
    "一旦落ち着こう",
    "なんとかなる",
  ];

  const COMMENTS = [
    "よろしくお願いします！",
    "毎日が冒険です",
    "のんびり屋ですが頑張ります",
    "好奇心旺盛です",
    "食べることが生きがいです",
    "笑顔が取り柄です",
    "マイペースに生きています",
    "新しいことに挑戦中です",
    "人と話すのが大好きです",
    "静かに燃えるタイプです",
    "趣味に生きています",
    "明日は明日の風が吹く",
    "一期一会を大切にしています",
    "継続は力なり、が座右の銘",
    "いつも眠いです",
    "推し活が生きがいです",
  ];

  // ==================
  // 🗂️ 項目定義
  // ==================

  // ------------------
  // 年齢の下限
  // ------------------
  const AGE_MIN = 6;
  // -------------------
  // 6 + 0..83 = 6〜89歳
  // -------------------
  const AGE_SPAN = 84;

  // ----------------------------
  // 🎲 配列から1件ランダムに選ぶ
  // ----------------------------
  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  // ------------------------------
  // 🎂 年齢文字列を作る（6〜89歳）
  // ------------------------------
  function generateAge(rng) {
    return String(AGE_MIN + Math.floor(rng() * AGE_SPAN)) + "歳";
  }

  const FIELDS = [
    {
      key: "name",
      label: "名前",
      generate: (rng) => pick(rng, SURNAMES) + " " + pick(rng, GIVEN_NAMES),
    },
    { key: "age", label: "年齢", generate: (rng) => generateAge(rng) },
    { key: "job", label: "職業", generate: (rng) => pick(rng, JOBS) },
    { key: "skill", label: "特技", generate: (rng) => pick(rng, SKILLS) },
    { key: "like", label: "好きなもの", generate: (rng) => pick(rng, LIKES) },
    { key: "dislike", label: "苦手なもの", generate: (rng) => pick(rng, DISLIKES) },
    { key: "phrase", label: "口癖", generate: (rng) => "「" + pick(rng, PHRASES) + "」" },
    { key: "comment", label: "一言コメント", generate: (rng) => pick(rng, COMMENTS) },
  ];

  // ------------------------------------------------
  // 🃏 カード画像に並べる項目（名前の次に続く6項目）
  // ------------------------------------------------
  const CARD_ROW_KEYS = ["age", "job", "skill", "like", "dislike", "phrase"];

  // =============================================
  // 🗝️ 状態の操作（項目ごとの { value, locked }）
  // =============================================

  // --------------------------------------------------------
  // 🌱 初期状態を作る（全項目を1回生成し、固定はすべて解除）
  // --------------------------------------------------------
  function createState(rng) {
    const rand = rng || Math.random;
    const state = {};
    for (const f of FIELDS) state[f.key] = { value: f.generate(rand), locked: false };
    return state;
  }

  // ------------------------------------------------------------
  // 🔄 固定されていない項目だけを引き直す（固定チェック自体は保持）
  // ------------------------------------------------------------
  function regenerateUnlocked(state, rng) {
    const rand = rng || Math.random;
    for (const f of FIELDS) {
      if (!state[f.key].locked) state[f.key].value = f.generate(rand);
    }
    return state;
  }

  // -----------------------------------------------------------
  // 🎲 固定を無視して全項目を引き直す（固定チェック自体は保持）
  // -----------------------------------------------------------
  function regenerateAll(state, rng) {
    const rand = rng || Math.random;
    for (const f of FIELDS) state[f.key].value = f.generate(rand);
    return state;
  }

  // ----------------------------------------------
  // 🎯 1項目だけを引き直す（固定中でも引き直せる）
  // ----------------------------------------------
  function rerollField(state, key, rng) {
    const rand = rng || Math.random;
    const field = FIELDS.find((f) => f.key === key);
    if (!field) throw new Error("unknown field key: " + key);
    state[key].value = field.generate(rand);
    return state;
  }

  // =================================
  // 📝 共有テキストとカード表示の整形
  // =================================

  // ------------------------------------------------------------
  // 📝 共有用のプロフィール文を作る（先頭は空行、末尾に #kakupro）
  // ------------------------------------------------------------
  function profileText(state) {
    const lines = [""];
    for (const f of FIELDS) lines.push(f.label + "：" + state[f.key].value);
    lines.push("#kakupro");
    return lines.join("\n");
  }

  // ---------------------------------------------------------
  // 💬 カード用にコメントを括弧で包む（既存の「」は重ねない）
  // ---------------------------------------------------------
  function formatCardComment(value) {
    return "「" + String(value).replace(/^「|」$/g, "") + "」";
  }

  const api = {
    SURNAMES,
    GIVEN_NAMES,
    JOBS,
    SKILLS,
    LIKES,
    DISLIKES,
    PHRASES,
    COMMENTS,
    FIELDS,
    CARD_ROW_KEYS,
    AGE_MIN,
    AGE_SPAN,
    pick,
    generateAge,
    createState,
    regenerateUnlocked,
    regenerateAll,
    rerollField,
    profileText,
    formatCardComment,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    global.KakuproCore = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
