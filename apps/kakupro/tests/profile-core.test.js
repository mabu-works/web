"use strict";

// ============================================================
// 🧪 kakupro コアロジックのテスト（node:test、依存なし）
// プールの件数・重複なし、生成の不変条件、固定／再抽選の意味、
// 共有テキストとカード用コメントの整形を固定する。
// ============================================================
const test = require("node:test");
const assert = require("node:assert/strict");
const Core = require("../js/profile-core.js");

// ---------------------------------------------------------
// 🎲 決定的な乱数（mulberry32）— 生成テストを再現可能にする
// ---------------------------------------------------------
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const POOLS = {
  SURNAMES: 31,
  GIVEN_NAMES: 30,
  JOBS: 36,
  SKILLS: 20,
  LIKES: 20,
  DISLIKES: 18,
  PHRASES: 16,
  COMMENTS: 16,
};

// ==================
// 🎲 データプール
// ==================

test("プールの件数が仕様どおり", () => {
  for (const [name, count] of Object.entries(POOLS)) {
    assert.equal(Core[name].length, count, name);
  }
});

test("プール内に重複と空文字がない", () => {
  for (const name of Object.keys(POOLS)) {
    const pool = Core[name];
    assert.equal(new Set(pool).size, pool.length, name + " に重複あり");
    for (const v of pool) {
      assert.equal(typeof v, "string");
      assert.ok(v.length > 0, name + " に空文字");
    }
  }
});

// ==================
// 🗂️ 項目定義
// ==================

test("項目は8つで、キーとラベルの並びが仕様どおり", () => {
  assert.deepEqual(
    Core.FIELDS.map((f) => f.key),
    ["name", "age", "job", "skill", "like", "dislike", "phrase", "comment"],
  );
  assert.deepEqual(
    Core.FIELDS.map((f) => f.label),
    ["名前", "年齢", "職業", "特技", "好きなもの", "苦手なもの", "口癖", "一言コメント"],
  );
});

test("カードに並ぶ項目は名前の次の6項目", () => {
  assert.deepEqual(Core.CARD_ROW_KEYS, ["age", "job", "skill", "like", "dislike", "phrase"]);
});

// ==================
// 🎲 生成の不変条件
// ==================

test("pick は乱数の端で先頭と末尾を返す", () => {
  assert.equal(
    Core.pick(() => 0, Core.JOBS),
    Core.JOBS[0],
  );
  assert.equal(
    Core.pick(() => 0.999999, Core.JOBS),
    Core.JOBS[Core.JOBS.length - 1],
  );
});

test("年齢は6〜89歳の範囲で、端の値も出る", () => {
  assert.equal(
    Core.generateAge(() => 0),
    "6歳",
  );
  assert.equal(
    Core.generateAge(() => 0.999999),
    "89歳",
  );
  const rng = mulberry32(42);
  for (let i = 0; i < 2000; i++) {
    const age = Core.generateAge(rng);
    const n = Number(age.replace("歳", ""));
    assert.ok(age.endsWith("歳"));
    assert.ok(Number.isInteger(n) && n >= 6 && n <= 89, age);
  }
});

test("生成された各項目の値が必ずプール由来になる", () => {
  const rng = mulberry32(7);
  for (let i = 0; i < 500; i++) {
    const s = Core.createState(rng);
    const [surname, given] = s.name.value.split(" ");
    assert.ok(Core.SURNAMES.includes(surname), s.name.value);
    assert.ok(Core.GIVEN_NAMES.includes(given), s.name.value);
    assert.ok(Core.JOBS.includes(s.job.value));
    assert.ok(Core.SKILLS.includes(s.skill.value));
    assert.ok(Core.LIKES.includes(s.like.value));
    assert.ok(Core.DISLIKES.includes(s.dislike.value));
    assert.ok(s.phrase.value.startsWith("「") && s.phrase.value.endsWith("」"));
    assert.ok(Core.PHRASES.includes(s.phrase.value.slice(1, -1)));
    assert.ok(Core.COMMENTS.includes(s.comment.value));
  }
});

test("同じシードでは同じプロフィールが再現される", () => {
  const a = Core.createState(mulberry32(123));
  const b = Core.createState(mulberry32(123));
  for (const f of Core.FIELDS) assert.equal(a[f.key].value, b[f.key].value);
});

test("初期状態は全項目が未固定", () => {
  const s = Core.createState(mulberry32(1));
  for (const f of Core.FIELDS) assert.equal(s[f.key].locked, false);
});

// =======================
// 🗝️ 固定・再生成・再抽選
// =======================

// ------------------------------------------------------------
// 🧪 プールに存在しない番兵値で状態を作る（引き直しの有無を確実に判定するため）
// ------------------------------------------------------------
function sentinelState() {
  const s = {};
  for (const f of Core.FIELDS) s[f.key] = { value: "__sentinel_" + f.key + "__", locked: false };
  return s;
}

test("再生成（固定以外）は固定した項目を変えず、固定フラグも保持する", () => {
  const s = sentinelState();
  s.name.locked = true;
  s.job.locked = true;
  Core.regenerateUnlocked(s, mulberry32(9));
  assert.equal(s.name.value, "__sentinel_name__");
  assert.equal(s.job.value, "__sentinel_job__");
  assert.equal(s.name.locked, true);
  assert.equal(s.job.locked, true);
  assert.ok(Core.SKILLS.includes(s.skill.value));
  assert.ok(Core.LIKES.includes(s.like.value));
  assert.ok(Core.COMMENTS.includes(s.comment.value));
});

test("全部作り直すは固定中でも全項目を引き直し、固定フラグは保持する", () => {
  const s = sentinelState();
  for (const f of Core.FIELDS) s[f.key].locked = true;
  Core.regenerateAll(s, mulberry32(11));
  for (const f of Core.FIELDS) {
    assert.notEqual(s[f.key].value, "__sentinel_" + f.key + "__", f.key);
    assert.equal(s[f.key].locked, true, f.key);
  }
  assert.ok(Core.JOBS.includes(s.job.value));
});

test("再抽選は対象の1項目だけを引き直す（固定中でも可）", () => {
  const s = sentinelState();
  s.like.locked = true;
  Core.rerollField(s, "like", mulberry32(3));
  assert.ok(Core.LIKES.includes(s.like.value));
  for (const f of Core.FIELDS) {
    if (f.key !== "like") assert.equal(s[f.key].value, "__sentinel_" + f.key + "__", f.key);
  }
});

test("再抽選に未知のキーを渡すとエラーになる", () => {
  const s = sentinelState();
  assert.throws(() => Core.rerollField(s, "nope", mulberry32(1)), /unknown field key/);
});

// ==================
// 📝 整形
// ==================

test("共有テキストは空行始まり・「ラベル：値」・末尾 #kakupro の形式", () => {
  const s = {
    name: { value: "佐藤 大翔", locked: false },
    age: { value: "25歳", locked: false },
    job: { value: "探偵", locked: false },
    skill: { value: "暗算", locked: false },
    like: { value: "猫", locked: false },
    dislike: { value: "虫", locked: false },
    phrase: { value: "「知らんけど」", locked: false },
    comment: { value: "よろしくお願いします！", locked: false },
  };
  const expected = [
    "",
    "名前：佐藤 大翔",
    "年齢：25歳",
    "職業：探偵",
    "特技：暗算",
    "好きなもの：猫",
    "苦手なもの：虫",
    "口癖：「知らんけど」",
    "一言コメント：よろしくお願いします！",
    "#kakupro",
  ].join("\n");
  assert.equal(Core.profileText(s), expected);
});

test("カード用コメントは「」で包み、既存の括弧を二重にしない", () => {
  assert.equal(Core.formatCardComment("毎日が冒険です"), "「毎日が冒険です」");
  assert.equal(Core.formatCardComment("「毎日が冒険です」"), "「毎日が冒険です」");
  assert.equal(Core.formatCardComment("「毎日が冒険です"), "「毎日が冒険です」");
});
