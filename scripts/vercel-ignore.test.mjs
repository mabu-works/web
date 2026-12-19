import assert from "node:assert/strict";
import test from "node:test";
import { isAffected, parseNameStatus } from "./vercel-ignore.mjs";

// ------------------
// Vercel判定のテスト
// ------------------

test("対象アプリの変更ではビルドする", () => {
  assert.equal(isAffected(["apps/amidaya/index.html"], "apps/amidaya"), true);
});

test("無関係なアプリの変更ではビルドを省略する", () => {
  assert.equal(isAffected(["apps/bosai/index.html", "README.md"], "apps/amidaya"), false);
});

test("判定スクリプト自体の変更ではビルドする", () => {
  assert.equal(isAffected(["scripts/vercel-ignore.mjs"], "apps/amidaya"), true);
});

test("renameでは旧パスと新パスの両方を見る", () => {
  assert.deepEqual(
    parseNameStatus("R100\0apps/amidaya/old.js\0apps/bosai/new.js\0M\0README.md\0"),
    ["apps/amidaya/old.js", "apps/bosai/new.js", "README.md"],
  );
});
