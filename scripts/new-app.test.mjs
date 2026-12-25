import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { checkRegistryConsistency, formatMarkdownTable } from "./app-registry.mjs";
import {
  createApp,
  escapeHtml,
  escapeMarkdownCell,
  parseArgs,
  validateAppName,
} from "./new-app.mjs";

// 🧪 新規アプリ雛形生成のテスト

// 🏗️ 最小構成のリポジトリ写しを作る
function makeRoot() {
  const root = mkdtempSync(path.join(tmpdir(), "web-new-app-"));
  mkdirSync(path.join(root, "apps", "alpha"), { recursive: true });
  const manifest = [
    { name: "alpha", description: "甲の道具", homepage: "https://alpha.vercel.app" },
  ];
  writeFileSync(path.join(root, "apps.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  const rowEn = [
    "[alpha](apps/alpha/README.md)",
    "Alpha tool",
    "[alpha.vercel.app](https://alpha.vercel.app)",
  ];
  const rowJa = [
    "[alpha](apps/alpha/README.md)",
    "甲の道具",
    "[alpha.vercel.app](https://alpha.vercel.app)",
  ];
  writeFileSync(
    path.join(root, "README.md"),
    `A monorepo containing 1 mabu-works web services.\n\n${formatMarkdownTable(["App", "Description", "URL"], [rowEn]).join("\n")}\n`,
  );
  writeFileSync(
    path.join(root, "README.ja.md"),
    `mabu-works のWebサービス1件をまとめたモノレポです。\n\n${formatMarkdownTable(["アプリ", "説明", "公開URL"], [rowJa]).join("\n")}\n`,
  );
  writeFileSync(
    path.join(root, "vercel-projects.json"),
    `${JSON.stringify({ orgId: "team_example", projects: { alpha: "prj_alpha" } }, null, 2)}\n`,
  );
  writeFileSync(path.join(root, "LICENSE"), "MIT License\n");
  return root;
}

const betaOptions = {
  name: "beta",
  title: "べーたや",
  description: "乙の道具",
  descriptionEn: "Beta tool",
};

test("validateAppName: 使える名前と使えない名前", () => {
  assert.equal(validateAppName("sampleya"), null);
  assert.equal(validateAppName("my-tool2"), null);
  assert.ok(validateAppName("SampleYa"));
  assert.ok(validateAppName("2ya"));
  assert.ok(validateAppName("-ya"));
  assert.ok(validateAppName(""));
});

test("escapeHtmlとescapeMarkdownCell", () => {
  assert.equal(escapeHtml('<a href="x">&'), "&lt;a href=&quot;x&quot;&gt;&amp;");
  assert.equal(escapeMarkdownCell("甲|乙\n丙"), "甲｜乙 丙");
});

test("parseArgs: オプションと未知の引数", () => {
  const options = parseArgs(["beta", "--title", "べーたや", "--dry-run"]);
  assert.equal(options.name, "beta");
  assert.equal(options.title, "べーたや");
  assert.equal(options.dryRun, true);
  assert.throws(() => parseArgs(["beta", "--unknown"]), /未知のオプション/);
  assert.throws(() => parseArgs(["beta", "--title"]), /値がありません/);
});

test("dry-runでは何も書かない", () => {
  const root = makeRoot();
  const result = createApp({ root, ...betaOptions, dryRun: true });
  assert.equal(result.dryRun, true);
  assert.equal(existsSync(path.join(root, "apps", "beta")), false);
  assert.equal(JSON.parse(readFileSync(path.join(root, "apps.json"), "utf8")).length, 1);
});

test("生成と登録が三者一致し、最小構成がそろう", () => {
  const root = makeRoot();
  const result = createApp({ root, ...betaOptions, vercelProjectId: "prj_beta" });
  for (const file of [
    "README.md",
    "index.html",
    "style.css",
    "app.js",
    "tests/app.test.js",
    "package.json",
    "vercel.json",
    "manifest.webmanifest",
    "sw.js",
    "404.html",
    "icons/icon.svg",
    "CHANGELOG.md",
    "LICENSE",
  ]) {
    assert.ok(existsSync(path.join(root, "apps", "beta", file)), file);
  }
  const manifest = JSON.parse(readFileSync(path.join(root, "apps.json"), "utf8"));
  assert.deepEqual(
    manifest.map((app) => app.name),
    ["alpha", "beta"],
  );
  const failures = checkRegistryConsistency({
    manifest,
    directories: ["alpha", "beta"],
    readmes: [
      {
        label: "README.md",
        text: readFileSync(path.join(root, "README.md"), "utf8"),
        checkDescription: false,
      },
      {
        label: "README.ja.md",
        text: readFileSync(path.join(root, "README.ja.md"), "utf8"),
        checkDescription: true,
      },
    ],
  });
  assert.deepEqual(failures, []);
  const deployTargets = JSON.parse(readFileSync(path.join(root, "vercel-projects.json"), "utf8"));
  assert.equal(deployTargets.projects.beta, "prj_beta");
  const index = readFileSync(path.join(root, "apps", "beta", "index.html"), "utf8");
  assert.ok(index.includes('rel="canonical" href="https://beta.vercel.app/"'));
  assert.ok(index.includes('property="og:title"'));
  const packageJson = JSON.parse(
    readFileSync(path.join(root, "apps", "beta", "package.json"), "utf8"),
  );
  assert.equal(packageJson.version, "0.1.0");
  assert.equal(packageJson.scripts.check, "node ../../scripts/check.mjs beta");
  assert.ok(result.warnings.some((warning) => warning.includes("仮のSVG")));
});

test("既存名との衝突は案内付きで失敗し、何も変えない", () => {
  const root = makeRoot();
  assert.throws(
    () => createApp({ root, ...betaOptions, name: "alpha" }),
    /既存アプリ名と衝突しています: alpha.*別の名前を指定してください/,
  );
  assert.equal(JSON.parse(readFileSync(path.join(root, "apps.json"), "utf8")).length, 1);
});

test("説明なしと不正な公開URLは失敗する", () => {
  const root = makeRoot();
  assert.throws(() => createApp({ root, name: "beta" }), /説明（--description）が必要です/);
  assert.throws(
    () => createApp({ root, ...betaOptions, homepage: "https://example.com" }),
    /公開URL/,
  );
  assert.equal(existsSync(path.join(root, "apps", "beta")), false);
});
