// ------------------------------------------------------------
// 🧪 話題データの完全性テスト
// 話題バンクはコンテンツデータとして引き継いだものなので、件数・カテゴリ構成・
// 重複なしをここで固定し、Web版と Windows版でデータが食い違わないことも確認する。
// ------------------------------------------------------------
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const TOPICS = require("../topics.js");
const here = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------
// 📌 期待するカテゴリ構成（出現順と件数）
// ---------------------------------------
const EXPECTED = [
  ["最近のこと", 16],
  ["好み・趣味", 16],
  ["もしも話", 16],
  ["思い出", 15],
  ["ゲーム・音楽・アニメ", 16],
  ["食べ物", 15],
  ["季節・日常", 15],
];

test("話題は全109件", () => {
  assert.equal(TOPICS.length, 109);
});

test("カテゴリは7つで、出現順と件数が一致する", () => {
  const counts = new Map();
  for (const t of TOPICS) counts.set(t.category, (counts.get(t.category) || 0) + 1);
  assert.deepEqual([...counts.entries()], EXPECTED);
});

test("すべての話題にカテゴリと本文があり、空でない", () => {
  for (const t of TOPICS) {
    assert.equal(typeof t.category, "string");
    assert.equal(typeof t.text, "string");
    assert.notEqual(t.category.trim(), "");
    assert.notEqual(t.text.trim(), "");
  }
});

test("本文に重複がない", () => {
  const texts = TOPICS.map((t) => t.text);
  assert.equal(new Set(texts).size, texts.length);
});

test("（カテゴリ, 本文）の組に重複がない", () => {
  const pairs = TOPICS.map((t) => t.category + "|" + t.text);
  assert.equal(new Set(pairs).size, pairs.length);
});

test("カテゴリは想定した7つ以外に存在しない", () => {
  const allowed = new Set(EXPECTED.map(([name]) => name));
  for (const t of TOPICS) {
    assert.ok(allowed.has(t.category), "未知のカテゴリ: " + t.category);
  }
});

test("Windows版（Program.cs）の話題データが Web版と完全一致する", () => {
  const cs = readFileSync(join(here, "..", "windows", "Program.cs"), "utf8");
  const unesc = (s) => s.replace(/\\(.)/g, "$1");
  const found = [];
  const re = /^\s*\("((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)"\),$/gm;
  let m;
  while ((m = re.exec(cs)) !== null) {
    found.push({ category: unesc(m[1]), text: unesc(m[2]) });
  }
  assert.equal(found.length, TOPICS.length);
  assert.deepEqual(
    found,
    TOPICS.map((t) => ({ category: t.category, text: t.text })),
  );
});
