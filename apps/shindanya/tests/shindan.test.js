"use strict";

// ------------------------------------------------------------
// 🧪 診断メーカーの純ロジックの単体テスト（Node 標準テストランナー、依存なし）
// ゴールデン値は旧実装の出力から採取したもの。決定的乱数の仕様が変わると落ちる。
// ------------------------------------------------------------

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

const {
  hashString,
  mulberry32,
  todayString,
  THEMES,
  findTheme,
  selectResult,
  buildShareText,
  buildShareUrl,
  resultForText,
  cardFileName,
  wrapText,
} = require("../app.js");

// ----------------------------------
// 🔑 FNV-1a ハッシュ（ゴールデン値）
// ----------------------------------
test("hashString matches golden values from the previous implementation", () => {
  const cases = [
    ["", 2166136261],
    ["a", 3826002220],
    ["診断", 3032270656],
    ["まぶ", 1924684597],
    ["太郎|2026-11-28|weather", 330715279],
    ["x".repeat(50), 2414925613],
  ];
  for (const [input, expected] of cases) {
    assert.equal(hashString(input), expected, `hashString(${JSON.stringify(input)})`);
  }
});

// -----------------------------
// 🎲 mulberry32（ゴールデン値）
// -----------------------------
test("mulberry32 matches golden sequences from the previous implementation", () => {
  const cases = [
    [0, [0.26642920868471265, 0.0003297457005828619, 0.2232720274478197]],
    [1, [0.6270739405881613, 0.002735721180215478, 0.5274470399599522]],
    [42, [0.6011037519201636, 0.44829055899754167, 0.8524657934904099]],
    [3735928559, [0.9413696140982211, 0.26719574979506433, 0.772033357527107]],
    [4294967295, [0.8964226141106337, 0.189478256739676, 0.7156526781618595]],
  ];
  for (const [seed, expected] of cases) {
    const rand = mulberry32(seed);
    assert.deepEqual([rand(), rand(), rand()], expected, `seed=${seed}`);
  }
});

test("mulberry32 output stays within [0, 1)", () => {
  const rand = mulberry32(123456789);
  for (let i = 0; i < 1000; i++) {
    const v = rand();
    assert.ok(v >= 0 && v < 1, `value out of range: ${v}`);
  }
});

// ---------------------
// 📋 診断データの完全性
// ---------------------
test("THEMES has 6 themes in the fixed order with fixed labels and questions", () => {
  assert.deepEqual(
    THEMES.map((t) => [t.id, t.label, t.question]),
    [
      ["weather", "天気", "あなたを天気に例えると"],
      ["color", "色", "あなたのイメージカラーは"],
      ["animal", "動物", "あなたを動物に例えると"],
      ["station", "駅", "あなたを駅に例えると"],
      ["food", "食べ物", "あなたを食べ物に例えると"],
      ["rpg", "RPGジョブ", "あなたのRPGジョブは"],
    ],
  );
});

test("each theme has exactly 8 results (48 in total) with unique titles", () => {
  let total = 0;
  for (const theme of THEMES) {
    assert.equal(theme.results.length, 8, theme.id);
    const titles = theme.results.map((r) => r.title);
    assert.equal(new Set(titles).size, 8, `${theme.id} titles must be unique`);
    for (const r of theme.results) {
      assert.ok(r.title.length > 0);
      assert.ok(r.desc.includes("\n"), `${theme.id}/${r.title} desc must be two paragraphs`);
    }
    total += theme.results.length;
  }
  assert.equal(total, 48);
});

test("THEMES content is byte-identical to the previous implementation (canonical hash)", () => {
  const hash = crypto.createHash("sha256").update(JSON.stringify(THEMES)).digest("hex");
  assert.equal(hash, "6325085220ede6585f630f18997eec7904c0e059f1d00cd0813a7f8835d1de70");
});

// --------------------------------------
// 🎯 結果選択（ゴールデンケース 192 件）
// --------------------------------------
const GOLDEN_CASES = [
  ["まぶ", "2026-11-28", "weather", 5, "雷"],
  ["まぶ", "2026-11-28", "color", 0, "情熱の赤"],
  ["まぶ", "2026-11-28", "animal", 2, "狼"],
  ["まぶ", "2026-11-28", "station", 1, "大宮駅"],
  ["まぶ", "2026-11-28", "food", 1, "寿司"],
  ["まぶ", "2026-11-28", "rpg", 1, "魔法使い"],
  ["まぶ", "2026-01-01", "weather", 2, "曇り"],
  ["まぶ", "2026-01-01", "color", 3, "元気な黄色"],
  ["まぶ", "2026-01-01", "animal", 7, "亀"],
  ["まぶ", "2026-01-01", "station", 3, "新宿駅"],
  ["まぶ", "2026-01-01", "food", 7, "おにぎり"],
  ["まぶ", "2026-01-01", "rpg", 6, "踊り子"],
  ["まぶ", "2025-12-31", "weather", 5, "雷"],
  ["まぶ", "2025-12-31", "color", 1, "誠実な青"],
  ["まぶ", "2025-12-31", "animal", 6, "鷹"],
  ["まぶ", "2025-12-31", "station", 2, "東京駅"],
  ["まぶ", "2025-12-31", "food", 6, "プリン"],
  ["まぶ", "2025-12-31", "rpg", 1, "魔法使い"],
  ["まぶ", "2027-06-15", "weather", 7, "虹"],
  ["まぶ", "2027-06-15", "color", 7, "頼れる黒"],
  ["まぶ", "2027-06-15", "animal", 4, "兎"],
  ["まぶ", "2027-06-15", "station", 4, "池袋駅"],
  ["まぶ", "2027-06-15", "food", 4, "焼肉"],
  ["まぶ", "2027-06-15", "rpg", 4, "盗賊"],
  ["太郎", "2026-11-28", "weather", 2, "曇り"],
  ["太郎", "2026-11-28", "color", 5, "優しいピンク"],
  ["太郎", "2026-11-28", "animal", 0, "猫"],
  ["太郎", "2026-11-28", "station", 3, "新宿駅"],
  ["太郎", "2026-11-28", "food", 1, "寿司"],
  ["太郎", "2026-11-28", "rpg", 1, "魔法使い"],
  ["太郎", "2026-01-01", "weather", 0, "快晴"],
  ["太郎", "2026-01-01", "color", 0, "情熱の赤"],
  ["太郎", "2026-01-01", "animal", 0, "猫"],
  ["太郎", "2026-01-01", "station", 7, "上野駅"],
  ["太郎", "2026-01-01", "food", 4, "焼肉"],
  ["太郎", "2026-01-01", "rpg", 4, "盗賊"],
  ["太郎", "2025-12-31", "weather", 2, "曇り"],
  ["太郎", "2025-12-31", "color", 0, "情熱の赤"],
  ["太郎", "2025-12-31", "animal", 0, "猫"],
  ["太郎", "2025-12-31", "station", 6, "横浜駅"],
  ["太郎", "2025-12-31", "food", 0, "ラーメン"],
  ["太郎", "2025-12-31", "rpg", 6, "踊り子"],
  ["太郎", "2027-06-15", "weather", 3, "小雨"],
  ["太郎", "2027-06-15", "color", 7, "頼れる黒"],
  ["太郎", "2027-06-15", "animal", 2, "狼"],
  ["太郎", "2027-06-15", "station", 0, "高崎駅"],
  ["太郎", "2027-06-15", "food", 2, "カレー"],
  ["太郎", "2027-06-15", "rpg", 4, "盗賊"],
  ["花子", "2026-11-28", "weather", 5, "雷"],
  ["花子", "2026-11-28", "color", 4, "神秘の紫"],
  ["花子", "2026-11-28", "animal", 0, "猫"],
  ["花子", "2026-11-28", "station", 1, "大宮駅"],
  ["花子", "2026-11-28", "food", 5, "そば"],
  ["花子", "2026-11-28", "rpg", 2, "戦士"],
  ["花子", "2026-01-01", "weather", 2, "曇り"],
  ["花子", "2026-01-01", "color", 7, "頼れる黒"],
  ["花子", "2026-01-01", "animal", 2, "狼"],
  ["花子", "2026-01-01", "station", 5, "秋葉原駅"],
  ["花子", "2026-01-01", "food", 4, "焼肉"],
  ["花子", "2026-01-01", "rpg", 5, "賢者"],
  ["花子", "2025-12-31", "weather", 7, "虹"],
  ["花子", "2025-12-31", "color", 0, "情熱の赤"],
  ["花子", "2025-12-31", "animal", 2, "狼"],
  ["花子", "2025-12-31", "station", 1, "大宮駅"],
  ["花子", "2025-12-31", "food", 1, "寿司"],
  ["花子", "2025-12-31", "rpg", 0, "勇者"],
  ["花子", "2027-06-15", "weather", 6, "雪"],
  ["花子", "2027-06-15", "color", 2, "癒やしの緑"],
  ["花子", "2027-06-15", "animal", 0, "猫"],
  ["花子", "2027-06-15", "station", 3, "新宿駅"],
  ["花子", "2027-06-15", "food", 7, "おにぎり"],
  ["花子", "2027-06-15", "rpg", 1, "魔法使い"],
  ["Alice", "2026-11-28", "weather", 3, "小雨"],
  ["Alice", "2026-11-28", "color", 1, "誠実な青"],
  ["Alice", "2026-11-28", "animal", 0, "猫"],
  ["Alice", "2026-11-28", "station", 4, "池袋駅"],
  ["Alice", "2026-11-28", "food", 7, "おにぎり"],
  ["Alice", "2026-11-28", "rpg", 1, "魔法使い"],
  ["Alice", "2026-01-01", "weather", 6, "雪"],
  ["Alice", "2026-01-01", "color", 4, "神秘の紫"],
  ["Alice", "2026-01-01", "animal", 0, "猫"],
  ["Alice", "2026-01-01", "station", 7, "上野駅"],
  ["Alice", "2026-01-01", "food", 2, "カレー"],
  ["Alice", "2026-01-01", "rpg", 0, "勇者"],
  ["Alice", "2025-12-31", "weather", 2, "曇り"],
  ["Alice", "2025-12-31", "color", 5, "優しいピンク"],
  ["Alice", "2025-12-31", "animal", 7, "亀"],
  ["Alice", "2025-12-31", "station", 0, "高崎駅"],
  ["Alice", "2025-12-31", "food", 5, "そば"],
  ["Alice", "2025-12-31", "rpg", 2, "戦士"],
  ["Alice", "2027-06-15", "weather", 7, "虹"],
  ["Alice", "2027-06-15", "color", 5, "優しいピンク"],
  ["Alice", "2027-06-15", "animal", 5, "熊"],
  ["Alice", "2027-06-15", "station", 2, "東京駅"],
  ["Alice", "2027-06-15", "food", 6, "プリン"],
  ["Alice", "2027-06-15", "rpg", 5, "賢者"],
  ["たろう", "2026-11-28", "weather", 6, "雪"],
  ["たろう", "2026-11-28", "color", 6, "純粋な白"],
  ["たろう", "2026-11-28", "animal", 2, "狼"],
  ["たろう", "2026-11-28", "station", 4, "池袋駅"],
  ["たろう", "2026-11-28", "food", 0, "ラーメン"],
  ["たろう", "2026-11-28", "rpg", 7, "商人"],
  ["たろう", "2026-01-01", "weather", 0, "快晴"],
  ["たろう", "2026-01-01", "color", 2, "癒やしの緑"],
  ["たろう", "2026-01-01", "animal", 7, "亀"],
  ["たろう", "2026-01-01", "station", 5, "秋葉原駅"],
  ["たろう", "2026-01-01", "food", 7, "おにぎり"],
  ["たろう", "2026-01-01", "rpg", 7, "商人"],
  ["たろう", "2025-12-31", "weather", 0, "快晴"],
  ["たろう", "2025-12-31", "color", 4, "神秘の紫"],
  ["たろう", "2025-12-31", "animal", 4, "兎"],
  ["たろう", "2025-12-31", "station", 0, "高崎駅"],
  ["たろう", "2025-12-31", "food", 3, "パンケーキ"],
  ["たろう", "2025-12-31", "rpg", 3, "僧侶"],
  ["たろう", "2027-06-15", "weather", 6, "雪"],
  ["たろう", "2027-06-15", "color", 7, "頼れる黒"],
  ["たろう", "2027-06-15", "animal", 0, "猫"],
  ["たろう", "2027-06-15", "station", 1, "大宮駅"],
  ["たろう", "2027-06-15", "food", 6, "プリン"],
  ["たろう", "2027-06-15", "rpg", 0, "勇者"],
  ["山田太郎", "2026-11-28", "weather", 5, "雷"],
  ["山田太郎", "2026-11-28", "color", 6, "純粋な白"],
  ["山田太郎", "2026-11-28", "animal", 3, "狐"],
  ["山田太郎", "2026-11-28", "station", 7, "上野駅"],
  ["山田太郎", "2026-11-28", "food", 1, "寿司"],
  ["山田太郎", "2026-11-28", "rpg", 0, "勇者"],
  ["山田太郎", "2026-01-01", "weather", 5, "雷"],
  ["山田太郎", "2026-01-01", "color", 3, "元気な黄色"],
  ["山田太郎", "2026-01-01", "animal", 1, "犬"],
  ["山田太郎", "2026-01-01", "station", 4, "池袋駅"],
  ["山田太郎", "2026-01-01", "food", 3, "パンケーキ"],
  ["山田太郎", "2026-01-01", "rpg", 6, "踊り子"],
  ["山田太郎", "2025-12-31", "weather", 2, "曇り"],
  ["山田太郎", "2025-12-31", "color", 1, "誠実な青"],
  ["山田太郎", "2025-12-31", "animal", 2, "狼"],
  ["山田太郎", "2025-12-31", "station", 3, "新宿駅"],
  ["山田太郎", "2025-12-31", "food", 3, "パンケーキ"],
  ["山田太郎", "2025-12-31", "rpg", 1, "魔法使い"],
  ["山田太郎", "2027-06-15", "weather", 6, "雪"],
  ["山田太郎", "2027-06-15", "color", 5, "優しいピンク"],
  ["山田太郎", "2027-06-15", "animal", 4, "兎"],
  ["山田太郎", "2027-06-15", "station", 2, "東京駅"],
  ["山田太郎", "2027-06-15", "food", 7, "おにぎり"],
  ["山田太郎", "2027-06-15", "rpg", 0, "勇者"],
  ["a", "2026-11-28", "weather", 7, "虹"],
  ["a", "2026-11-28", "color", 2, "癒やしの緑"],
  ["a", "2026-11-28", "animal", 7, "亀"],
  ["a", "2026-11-28", "station", 5, "秋葉原駅"],
  ["a", "2026-11-28", "food", 4, "焼肉"],
  ["a", "2026-11-28", "rpg", 5, "賢者"],
  ["a", "2026-01-01", "weather", 1, "晴れのち笑顔"],
  ["a", "2026-01-01", "color", 4, "神秘の紫"],
  ["a", "2026-01-01", "animal", 3, "狐"],
  ["a", "2026-01-01", "station", 5, "秋葉原駅"],
  ["a", "2026-01-01", "food", 1, "寿司"],
  ["a", "2026-01-01", "rpg", 1, "魔法使い"],
  ["a", "2025-12-31", "weather", 7, "虹"],
  ["a", "2025-12-31", "color", 7, "頼れる黒"],
  ["a", "2025-12-31", "animal", 0, "猫"],
  ["a", "2025-12-31", "station", 0, "高崎駅"],
  ["a", "2025-12-31", "food", 5, "そば"],
  ["a", "2025-12-31", "rpg", 7, "商人"],
  ["a", "2027-06-15", "weather", 6, "雪"],
  ["a", "2027-06-15", "color", 0, "情熱の赤"],
  ["a", "2027-06-15", "animal", 5, "熊"],
  ["a", "2027-06-15", "station", 7, "上野駅"],
  ["a", "2027-06-15", "food", 1, "寿司"],
  ["a", "2027-06-15", "rpg", 0, "勇者"],
  ["𐮷野家", "2026-11-28", "weather", 1, "晴れのち笑顔"],
  ["𐮷野家", "2026-11-28", "color", 4, "神秘の紫"],
  ["𐮷野家", "2026-11-28", "animal", 5, "熊"],
  ["𐮷野家", "2026-11-28", "station", 3, "新宿駅"],
  ["𐮷野家", "2026-11-28", "food", 7, "おにぎり"],
  ["𐮷野家", "2026-11-28", "rpg", 4, "盗賊"],
  ["𐮷野家", "2026-01-01", "weather", 3, "小雨"],
  ["𐮷野家", "2026-01-01", "color", 2, "癒やしの緑"],
  ["𐮷野家", "2026-01-01", "animal", 4, "兎"],
  ["𐮷野家", "2026-01-01", "station", 3, "新宿駅"],
  ["𐮷野家", "2026-01-01", "food", 1, "寿司"],
  ["𐮷野家", "2026-01-01", "rpg", 6, "踊り子"],
  ["𐮷野家", "2025-12-31", "weather", 3, "小雨"],
  ["𐮷野家", "2025-12-31", "color", 2, "癒やしの緑"],
  ["𐮷野家", "2025-12-31", "animal", 0, "猫"],
  ["𐮷野家", "2025-12-31", "station", 5, "秋葉原駅"],
  ["𐮷野家", "2025-12-31", "food", 6, "プリン"],
  ["𐮷野家", "2025-12-31", "rpg", 3, "僧侶"],
  ["𐮷野家", "2027-06-15", "weather", 1, "晴れのち笑顔"],
  ["𐮷野家", "2027-06-15", "color", 2, "癒やしの緑"],
  ["𐮷野家", "2027-06-15", "animal", 2, "狼"],
  ["𐮷野家", "2027-06-15", "station", 5, "秋葉原駅"],
  ["𐮷野家", "2027-06-15", "food", 5, "そば"],
  ["𐮷野家", "2027-06-15", "rpg", 6, "踊り子"],
];

test("selectResult reproduces all golden cases from the previous implementation", () => {
  assert.equal(GOLDEN_CASES.length, 192);
  for (const [name, date, themeId, index, title] of GOLDEN_CASES) {
    const picked = selectResult(name, date, themeId);
    assert.ok(picked, `${name}/${date}/${themeId}`);
    assert.equal(picked.index, index, `${name}/${date}/${themeId} index`);
    assert.equal(picked.result.title, title, `${name}/${date}/${themeId} title`);
    assert.equal(picked.theme.id, themeId);
  }
});

test("selectResult is deterministic for the same input", () => {
  const a = selectResult("まぶ", "2026-11-28", "weather");
  const b = selectResult("まぶ", "2026-11-28", "weather");
  assert.deepEqual(a, b);
});

test("selectResult returns null for an unknown theme", () => {
  assert.equal(selectResult("まぶ", "2026-11-28", "no-such-theme"), null);
  assert.equal(findTheme("no-such-theme"), null);
  assert.equal(findTheme("weather").label, "天気");
});

// -----------------------------
// 🐦 共有文・見出し・ファイル名
// -----------------------------
test("share text and URL follow the fixed format", () => {
  const theme = findTheme("weather");
  const result = theme.results[0];
  assert.equal(
    buildShareText("まぶ", theme, result),
    "まぶさんを天気に例えると「快晴」でした！ #診断メーカー",
  );
  const url = buildShareUrl("まぶ", theme, result);
  assert.ok(url.startsWith("https://twitter.com/intent/tweet?text="));
  assert.equal(
    decodeURIComponent(url.slice("https://twitter.com/intent/tweet?text=".length)),
    "まぶさんを天気に例えると「快晴」でした！ #診断メーカー",
  );
});

test("result heading and card file name follow the fixed format", () => {
  assert.equal(resultForText("まぶ", "2026-11-28"), "まぶ さんの診断結果（2026-11-28）");
  assert.equal(cardFileName("weather", "2026-11-28"), "shindan-weather-2026-11-28.png");
});

// ------------------
// 📅 日付
// ------------------
test("todayString returns a YYYY-MM-DD string", () => {
  assert.match(todayString(), /^\d{4}-\d{2}-\d{2}$/);
});

// ------------------
// 📐 Canvas 折り返し
// ------------------
test("wrapText wraps by measured width and keeps paragraph breaks", () => {
  const ctx = { measureText: (s) => ({ width: [...s].length * 10 }) };
  // --------------------
  // 幅 30（3文字）で折る
  // --------------------
  assert.deepEqual(wrapText(ctx, "abcdefg", 30), ["abc", "def", "g"]);
  // ------------------------
  // 改行は段落として保持する
  // ------------------------
  assert.deepEqual(wrapText(ctx, "ab\ncd", 100), ["ab", "cd"]);
  // --------------------------------
  // ちょうど幅に収まる場合は折らない
  // --------------------------------
  assert.deepEqual(wrapText(ctx, "abc", 30), ["abc"]);
  // ------------------
  // 空文字列は空行1つ
  // ------------------
  assert.deepEqual(wrapText(ctx, "", 30), [""]);
});
