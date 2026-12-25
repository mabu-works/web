import assert from "node:assert/strict";
import test from "node:test";
import {
  checkRegistryConsistency,
  formatMarkdownTable,
  insertReadmeAppRow,
  parseReadmeAppRows,
} from "./app-registry.mjs";

// 🧪 三者一致検査のテスト

const manifest = [
  { name: "alpha", description: "甲の道具", homepage: "https://alpha.vercel.app" },
  { name: "beta", description: "乙の道具", homepage: "https://beta.vercel.app" },
];

function readme(count, rows, japanese) {
  const heading = japanese
    ? `mabu-works のWebサービス${count}件をまとめたモノレポです。`
    : `A monorepo containing ${count} mabu-works web services.`;
  const table = formatMarkdownTable(
    japanese ? ["アプリ", "説明", "公開URL"] : ["App", "Description", "URL"],
    rows,
  );
  return `${heading}\n\n${table.join("\n")}\n`;
}

function fixture() {
  const rowsJa = manifest.map((app) => [
    `[${app.name}](apps/${app.name}/README.md)`,
    app.description,
    `[${app.name}.vercel.app](${app.homepage})`,
  ]);
  const rowsEn = manifest.map((app) => [
    `[${app.name}](apps/${app.name}/README.md)`,
    `${app.name} tool`,
    `[${app.name}.vercel.app](${app.homepage})`,
  ]);
  return {
    manifest,
    directories: ["alpha", "beta"],
    readmes: [
      { label: "README.md", text: readme(2, rowsEn, false), checkDescription: false },
      { label: "README.ja.md", text: readme(2, rowsJa, true), checkDescription: true },
    ],
  };
}

test("一致していれば問題なし", () => {
  assert.deepEqual(checkRegistryConsistency(fixture()), []);
});

test("実フォルダの過不足を検出する", () => {
  const input = fixture();
  input.directories = ["alpha", "gamma"];
  const failures = checkRegistryConsistency(input);
  assert.ok(failures.some((failure) => failure.includes("apps/gamma")));
  assert.ok(failures.some((failure) => failure.includes("apps/beta")));
});

test("READMEの行不足・説明ずれ・件数ずれを検出する", () => {
  const input = fixture();
  input.readmes[1].text = readme(
    3,
    [["[alpha](apps/alpha/README.md)", "違う説明", "[alpha.vercel.app](https://alpha.vercel.app)"]],
    true,
  );
  const failures = checkRegistryConsistency(input);
  assert.ok(failures.some((failure) => failure.includes("beta の行がありません")));
  assert.ok(failures.some((failure) => failure.includes("alpha の説明")));
  assert.ok(failures.some((failure) => failure.includes("アプリ件数")));
});

test("READMEにだけある行と名前順の崩れを検出する", () => {
  const input = fixture();
  input.manifest = [manifest[1], manifest[0]];
  input.readmes[0].text = readme(
    2,
    [
      ["[beta](apps/beta/README.md)", "beta tool", "[beta.vercel.app](https://beta.vercel.app)"],
      [
        "[gamma](apps/gamma/README.md)",
        "gamma tool",
        "[gamma.vercel.app](https://gamma.vercel.app)",
      ],
    ],
    false,
  );
  const failures = checkRegistryConsistency(input);
  assert.ok(failures.some((failure) => failure.includes("名前順")));
  assert.ok(failures.some((failure) => failure.includes("gamma がapps.jsonにありません")));
});

test("一覧表への挿入は名前順で、読み戻せる", () => {
  const text = readme(
    1,
    [["[beta](apps/beta/README.md)", "乙の道具", "[beta.vercel.app](https://beta.vercel.app)"]],
    true,
  );
  const next = insertReadmeAppRow(text, {
    name: "alpha",
    description: "甲の道具",
    homepage: "https://alpha.vercel.app",
  });
  assert.deepEqual(
    parseReadmeAppRows(next).map((row) => row.name),
    ["alpha", "beta"],
  );
});
