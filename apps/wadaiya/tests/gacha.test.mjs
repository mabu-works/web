// ------------------------------------------------
// 🧪 ガチャのコアロジック（gacha-core.js）のテスト
// ------------------------------------------------
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const TOPICS = require("../topics.js");
const core = require("../gacha-core.js");

const SAMPLE = [
  { category: "A", text: "a1" },
  { category: "A", text: "a2" },
  { category: "B", text: "b1" },
];

test("categoriesOf は出現順に重複なくカテゴリを返す", () => {
  assert.deepEqual(core.categoriesOf(SAMPLE), ["A", "B"]);
  assert.deepEqual(core.categoriesOf(TOPICS), [
    "最近のこと",
    "好み・趣味",
    "もしも話",
    "思い出",
    "ゲーム・音楽・アニメ",
    "食べ物",
    "季節・日常",
  ]);
});

test("countByCategory はカテゴリごとの件数を返す", () => {
  assert.deepEqual(core.countByCategory(SAMPLE), { A: 2, B: 1 });
  const counts = core.countByCategory(TOPICS);
  assert.equal(
    Object.values(counts).reduce((a, b) => a + b, 0),
    109,
  );
});

test("poolFor は「すべて」で全件のコピーを返す", () => {
  const pool = core.poolFor(SAMPLE, core.ALL);
  assert.deepEqual(pool, SAMPLE);
  // ------------------
  // 元配列を共有しない
  // ------------------
  assert.notEqual(pool, SAMPLE);
});

test("poolFor はカテゴリで絞り込む", () => {
  assert.deepEqual(core.poolFor(SAMPLE, "A"), [SAMPLE[0], SAMPLE[1]]);
  assert.deepEqual(core.poolFor(SAMPLE, "B"), [SAMPLE[2]]);
  assert.deepEqual(core.poolFor(SAMPLE, "存在しない"), []);
});

test("drawTopic は rng に応じて候補から1件返す", () => {
  assert.equal(
    core.drawTopic(SAMPLE, null, () => 0),
    SAMPLE[0],
  );
  assert.equal(
    core.drawTopic(SAMPLE, null, () => 0.999),
    SAMPLE[2],
  );
});

test("drawTopic は空の候補で null を返す", () => {
  assert.equal(
    core.drawTopic([], null, () => 0),
    null,
  );
  assert.equal(
    core.drawTopic(null, null, () => 0),
    null,
  );
});

test("drawTopic は直前と同じ話題を避ける（候補が2件以上）", () => {
  // --------------------------------------------------------
  // lastText = a1 のとき、rng が a1 を指しても a1 は返らない
  // --------------------------------------------------------
  for (const v of [0, 0.25, 0.5, 0.75, 0.999]) {
    const got = core.drawTopic(SAMPLE, "a1", () => v);
    assert.notEqual(got.text, "a1", "rng=" + v);
  }
  // -------------------------------
  // 2件プールでは常にもう一方になる
  // -------------------------------
  const two = [SAMPLE[0], SAMPLE[1]];
  assert.equal(core.drawTopic(two, "a1", () => 0).text, "a2");
  assert.equal(core.drawTopic(two, "a2", () => 0.999).text, "a1");
});

test("drawTopic は候補が1件だけなら直前と同じでも返す", () => {
  const one = [SAMPLE[2]];
  assert.equal(core.drawTopic(one, "b1", () => 0).text, "b1");
});

test("drawTopic は実際の話題バンクでも直前を避ける", () => {
  const pool = core.poolFor(TOPICS, core.ALL);
  for (let i = 0; i < 50; i++) {
    const got = core.drawTopic(pool, "最近ハマっていることは？");
    assert.notEqual(got.text, "最近ハマっていることは？");
    assert.ok(pool.includes(got));
  }
});

test("filterValidFavorites は実在する話題だけを残す", () => {
  const favs = [
    { category: "A", text: "a1" },
    { category: "X", text: "存在しない話題" },
    null,
    { category: "B" },
    "a2",
  ];
  assert.deepEqual(core.filterValidFavorites(SAMPLE, favs), [{ category: "A", text: "a1" }]);
  assert.deepEqual(core.filterValidFavorites(SAMPLE, null), []);
  assert.deepEqual(core.filterValidFavorites(SAMPLE, "x"), []);
});

test("isFavorite はお気に入り済みかを判定する", () => {
  const favs = [{ category: "A", text: "a1" }];
  assert.equal(core.isFavorite(favs, "a1"), true);
  assert.equal(core.isFavorite(favs, "a2"), false);
});

test("buildShareText / buildShareUrl の形式が一致する", () => {
  const topic = { category: "食べ物", text: "好きなアイスの味は？" };
  assert.equal(
    core.buildShareText(topic),
    "好きなアイスの味は？（カテゴリ: 食べ物） #話題ガチャ #まぶ鯖",
  );
  const url = core.buildShareUrl(topic);
  assert.ok(url.startsWith("https://twitter.com/intent/tweet?text="));
  assert.equal(decodeURIComponent(url.split("?text=")[1]), core.buildShareText(topic));
});

test("buildNoteText は全件とカテゴリ別で文面を切り替える", () => {
  assert.equal(
    core.buildNoteText(TOPICS, core.ALL, 109),
    "全109件からランダム表示（直前と同じ話題は出ません）",
  );
  assert.equal(
    core.buildNoteText(TOPICS, "食べ物", 15),
    "「食べ物」の 15 件からランダム表示（直前と同じ話題は出ません）",
  );
});

test("computeStats は残り件数と引いた回数を計算する", () => {
  const pool = core.poolFor(SAMPLE, "A");
  assert.deepEqual(core.computeStats(SAMPLE, pool, []), {
    total: 3,
    poolSize: 2,
    remaining: 2,
    drawn: 0,
  });
  // ------------------------------------
  // プール外の履歴は残り件数に影響しない
  // ------------------------------------
  const history = [SAMPLE[0], SAMPLE[0], SAMPLE[2]];
  assert.deepEqual(core.computeStats(SAMPLE, pool, history), {
    total: 3,
    poolSize: 2,
    remaining: 1,
    drawn: 3,
  });
});
