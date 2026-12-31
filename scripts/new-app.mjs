import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  APP_NAME_PATTERN,
  displayWidth,
  formatMarkdownTable,
  insertReadmeAppRow,
  parseReadmeAppRows,
  updateAppCount,
} from "./app-registry.mjs";

// 📌 新規アプリの雛形生成
// 💡 新規ツール雛形を生成する考え方はIT-Toolsを参考にした（文章・コード・素材の転用はない）
// 💡 出典: https://github.com/CorentinTh/it-tools

const USAGE = `使い方:
  npm run new:app -- <name> --title "<表示名>" --description "<日本語の説明>" [--description-en "<English description>"] [--homepage https://<name>.vercel.app] [--vercel-project-id prj_...] [--dry-run]

例:
  npm run new:app -- sampleya --title "さんぷるや" --description "入力した文字をそのまま返す試作ツール" --description-en "Prototype tool that echoes your input"

生成後は次を実行してください:
  npm run check:app -- <name>
  npm run test:app -- <name>
Vercelプロジェクトを作成して vercel-projects.json へIDを登録するまでは、全体の npm run check はその不足を報告します。`;

// 🔤 アプリ名の形式を確かめる（問題があれば案内文を返す）
export function validateAppName(name) {
  if (!name) return "アプリ名を指定してください。";
  if (!APP_NAME_PATTERN.test(name) || name.length > 30) {
    return `アプリ名「${name}」は使えません。小文字英字で始まり、小文字英数字とハイフンだけを使い、30文字以内にしてください（例: sampleya）。`;
  }
  return null;
}

// 🛡️ HTMLへ埋め込む文字列を無害化する
export function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// 📝 Markdown表のセルへ入れる文字列を整える（区切り文字と改行を潰す）
export function escapeMarkdownCell(text) {
  return text.replace(/\s+/g, " ").replaceAll("|", "｜").trim();
}

// 🧹 1行の入力として空白を整える
function singleLine(text) {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

// 📦 生成するアプリ配下ファイルの一覧（パスから内容への対応）
export function scaffoldFiles({ name, title, description, homepage, licenseText }) {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  // 📐 Prettierの行幅（100）に収まらないmetaタグは属性ごとに改行する
  const metaTag = (attribute, value) => {
    const single = `    <meta ${attribute} content="${value}" />`;
    if (displayWidth(single) <= 100) return single;
    return `    <meta\n      ${attribute}\n      content="${value}"\n    />`;
  };
  const taglineSingle = `      <p class="tagline">${safeDescription}</p>`;
  const tagline =
    displayWidth(taglineSingle) <= 100
      ? taglineSingle
      : `      <p class="tagline">\n        ${safeDescription}\n      </p>`;
  const infoTable = formatMarkdownTable(
    ["項目", "内容"],
    [
      ["バージョン", "0.1.0"],
      ["状態", "開発中（雛形）"],
      ["稼働先", `[${new URL(homepage).host}](${homepage})（Vercel）`],
      ["実装", "HTML / CSS / JavaScript（静的サイト）"],
      ["更新履歴", "[CHANGELOG.md](CHANGELOG.md)"],
      ["設計・判断記録", "[DESIGN.md](DESIGN.md)"],
    ],
  ).join("\n");
  const fileTable = formatMarkdownTable(
    ["パス", "役割"],
    [
      ["`index.html`", "ページ本体"],
      ["`app.js`", "純粋ロジックと画面配線"],
      ["`style.css`", "スタイル"],
      ["`sw.js`", "Service Worker"],
      ["`manifest.webmanifest`", "PWAマニフェスト"],
      ["`tests/`", "node:testによるテスト"],
    ],
  ).join("\n");
  const packageJson = {
    name,
    version: "0.1.0",
    description,
    private: true,
    homepage,
    license: "MIT",
    repository: {
      type: "git",
      url: "git+https://github.com/mabu-works/web.git",
      directory: `apps/${name}`,
    },
    bugs: { url: "https://github.com/mabu-works/web/issues" },
    engines: { node: ">=22 <27" },
    scripts: {
      check: `node ../../scripts/check.mjs ${name}`,
      test: "node --test tests/*.test.js",
      dev: "node ../../scripts/serve.mjs .",
    },
  };
  const vercelJson = {
    $schema: "https://openapi.vercel.sh/vercel.json",
    framework: null,
    ignoreCommand: "node ../../scripts/vercel-ignore.mjs",
    headers: [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "public, max-age=0, must-revalidate" }],
      },
    ],
  };
  // 📦 manifestはPrettierのJSON整形（短い配列は1行）に合わせる
  const manifestText = `{
  "name": ${JSON.stringify(title)},
  "short_name": ${JSON.stringify(title)},
  "id": "/",
  "lang": "ja",
  "description": ${JSON.stringify(description)},
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "theme_color": "#0a0f1c",
  "background_color": "#0a0f1c",
  "categories": ["utilities"],
  "icons": [
    {
      "sizes": "any",
      "src": "/icons/icon.svg",
      "type": "image/svg+xml",
      "purpose": "any"
    }
  ]
}
`;
  return {
    "README.md": `# ${title}

> 公開URL: ${homepage}
> このアプリは [mabu-works/web](https://github.com/mabu-works/web) の \`apps/${name}\` にあります。ルートからは \`npm run test:app -- ${name}\`、このディレクトリでは \`npm run dev\` / \`npm test\` / \`npm run check\` を実行します。

${description}

${infoTable}

## 📖 概要

ビルド不要で、ブラウザだけで動作します。入力内容はブラウザ内でのみ処理され、サーバーには何も送信されません。

## ✨ 機能

- TODO: 実装する機能をここへ書く（雛形の入力欄と結果表示を置き換える）

## 🧪 テスト

- \`npm test\`（node:test、依存なし）

## 📁 ファイル構成

${fileTable}

## 📌 公開前の残作業

- アイコンは仮のSVGです。公開前にPNGアイコン（192x192・512x512）へ差し替えてください。
- Vercelプロジェクトを作成し、ルートの \`vercel-projects.json\` へプロジェクトIDを登録してください。
`,
    "index.html": `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
${metaTag('name="description"', safeDescription)}
    <link rel="canonical" href="${homepage}/" />
${metaTag('property="og:title"', safeTitle)}
${metaTag('property="og:description"', safeDescription)}
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${homepage}/" />
    <meta property="og:image" content="${homepage}/icons/icon.svg" />
    <meta name="twitter:card" content="summary" />
    <meta name="theme-color" content="#0a0f1c" />
    <link rel="manifest" href="manifest.webmanifest" />
    <link rel="icon" href="icons/icon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <header class="site-header">
      <h1>${safeTitle}</h1>
${tagline}
    </header>
    <main>
      <section class="card" aria-labelledby="input-title">
        <h2 id="input-title">入力</h2>
        <label for="inputText">文字を入力してください</label>
        <div class="controls">
          <input id="inputText" type="text" autocomplete="off" />
          <button id="runButton" type="button">実行する</button>
        </div>
        <p id="outputText" class="output" aria-live="polite"></p>
      </section>
    </main>
    <footer class="site-footer">
      <p>入力内容はブラウザ内でのみ処理されます。</p>
    </footer>
    <script src="app.js"></script>
    <script>
      // 📦 Service Workerを登録する（オフライン対応）
      if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
          navigator.serviceWorker.register("sw.js").catch(() => {});
        });
      }
    </script>
  </body>
</html>
`,
    "style.css": `/* 🎨 ${title}のスタイル（外部フォント・外部リソースは使わない） */
:root {
  --bg: #0a0f1c;
  --panel: #111a2c;
  --border: #263650;
  --text: #ecf1f8;
  --muted: #9db1c7;
  --accent: #6a8dff;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
  font-family:
    system-ui,
    -apple-system,
    "Hiragino Kaku Gothic ProN",
    "Noto Sans JP",
    sans-serif;
  line-height: 1.7;
}

.site-header,
main,
.site-footer {
  width: min(720px, 100% - 2rem);
  margin-inline: auto;
}

.site-header {
  padding: 3rem 0 1.5rem;
  text-align: center;
}

.site-header h1 {
  margin: 0;
  font-size: clamp(2rem, 8vw, 3rem);
  overflow-wrap: anywhere;
}

.tagline {
  margin: 0.75rem 0 0;
  color: var(--muted);
  overflow-wrap: anywhere;
}

.card {
  padding: 1.5rem;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--panel);
}

.card h2 {
  margin-top: 0;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.controls input {
  flex: 1 1 12rem;
  min-width: 0;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  color: var(--text);
  font: inherit;
}

.controls button {
  padding: 0.65rem 1.2rem;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: #ffffff;
  font: inherit;
  cursor: pointer;
}

.output {
  min-height: 1.7em;
  margin: 1rem 0 0;
  overflow-wrap: anywhere;
}

.site-footer {
  padding: 1.5rem 0 3rem;
  color: var(--muted);
  text-align: center;
}
`,
    "app.js": `"use strict";

// 📌 ${title}の純粋ロジックと画面配線

// 💡 入力を受け付けたことを伝える文を作る（雛形の仮ロジック）
function buildMessage(value) {
  const text = String(value ?? "").trim();
  if (!text) return "文字を入力してください。";
  return text + " を受け付けました。";
}

// 🖥️ 画面がある環境でのみ配線する
if (typeof document !== "undefined") {
  const input = document.getElementById("inputText");
  const button = document.getElementById("runButton");
  const output = document.getElementById("outputText");
  if (input && button && output) {
    button.addEventListener("click", () => {
      output.textContent = buildMessage(input.value);
    });
  }
}

// 🧪 Nodeのテストから純粋ロジックを読み込むための公開口（ブラウザでは無効）
if (typeof module !== "undefined" && module.exports) {
  module.exports = { buildMessage };
}
`,
    "tests/app.test.js": `"use strict";

// 🧪 ${title}の純粋ロジックのテスト（node:test、依存なし）
const test = require("node:test");
const assert = require("node:assert/strict");
const { buildMessage } = require("../app.js");

test("buildMessage: 入力を受け付けた文を返す", () => {
  assert.equal(buildMessage("こんにちは"), "こんにちは を受け付けました。");
});

test("buildMessage: 空入力と空白だけの入力は案内を返す", () => {
  assert.equal(buildMessage(""), "文字を入力してください。");
  assert.equal(buildMessage("   "), "文字を入力してください。");
});
`,
    "package.json": `${JSON.stringify(packageJson, null, 2)}\n`,
    "vercel.json": `${JSON.stringify(vercelJson, null, 2)}\n`,
    "manifest.webmanifest": manifestText,
    "sw.js": `// 📦 ${title}のService Worker（殻をキャッシュしてオフライン対応にする）
const CACHE_NAME = "${name}-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit;
      return fetch(request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      });
    }),
  );
});
`,
    "404.html": `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="ページが見つかりません" />
    <meta name="theme-color" content="#0a0f1c" />
    <link rel="canonical" href="${homepage}/404.html" />
    <meta property="og:title" content="404 | ${safeTitle}" />
    <meta property="og:description" content="ページが見つかりません" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${homepage}/404.html" />
    <meta property="og:image" content="${homepage}/icons/icon.svg" />
    <meta name="twitter:card" content="summary" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="icon" href="/icons/icon.svg" type="image/svg+xml" />
    <title>404 | ${safeTitle}</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        font-family: system-ui, sans-serif;
        background: #0a0f1c;
        color: #f8fafc;
      }
      main {
        text-align: center;
        padding: 2rem;
      }
      a {
        color: #93c5fd;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>404</h1>
      <p>ページが見つかりませんでした。</p>
      <p><a href="/">トップへ戻る</a></p>
    </main>
  </body>
</html>
`,
    "icons/icon.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#0a0f1c" />
  <text x="256" y="330" font-family="sans-serif" font-size="256" fill="#ecf1f8" text-anchor="middle">${escapeHtml(name.slice(0, 1))}</text>
</svg>
`,
    "robots.txt": "User-agent: *\nAllow: /\n",
    ".gitignore": ".vercel\n.env*\nnode_modules/\ndist/\n*.log\n.DS_Store\n",
    ".vercelignore":
      "test/\ntests/\nwindows/\nagent/\n*.md\n.editorconfig\n.prettierrc\n.prettierrc.json\n.prettierignore\n",
    "CHANGELOG.md": `# 更新履歴

更新履歴はこのファイルに記録します。

## [Unreleased]

- 雛形を生成した（v0.1.0として公開準備中）。
`,
    "DESIGN.md": `# ${title}の設計・判断記録

## 目的

${description}

## 判断

- TODO: 方式を選んだ理由と、選ばなかった案をここへ記録する。
`,
    "CONTRIBUTING.md": `# 貢献ガイド

このアプリは [mabu-works/web](https://github.com/mabu-works/web) の \`apps/${name}\` にあります。作業の流れはルートの [CONTRIBUTING.md](../../CONTRIBUTING.md) に従ってください。

確認コマンドはこのディレクトリで \`npm run check\` と \`npm test\` です。
`,
    LICENSE: licenseText.endsWith("\n") ? licenseText : `${licenseText}\n`,
  };
}

// 🎛️ コマンドライン引数を解釈する
export function parseArgs(argv) {
  const options = { dryRun: false };
  const valueOptions = {
    "--title": "title",
    "--description": "description",
    "--description-en": "descriptionEn",
    "--homepage": "homepage",
    "--vercel-project-id": "vercelProjectId",
  };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (valueOptions[arg]) {
      const value = argv[index + 1];
      if (!value || value.startsWith("--")) throw new Error(`${arg} の値がありません。`);
      options[valueOptions[arg]] = value;
      index += 1;
    } else if (arg.startsWith("-")) {
      throw new Error(`未知のオプションです: ${arg}`);
    } else if (!options.name) {
      options.name = arg;
    } else {
      throw new Error(`余分な引数です: ${arg}`);
    }
  }
  return options;
}

// 🏗️ 雛形生成と登録を行う（dryRunでは何も書かない）
export function createApp({
  root,
  name,
  title,
  description,
  descriptionEn,
  homepage,
  vercelProjectId,
  dryRun = false,
}) {
  const nameError = validateAppName(name);
  if (nameError) throw new Error(nameError);
  const cleanTitle = singleLine(title) || name;
  const cleanDescription = escapeMarkdownCell(singleLine(description));
  if (!cleanDescription) {
    throw new Error("説明（--description）が必要です。apps.jsonとREADME一覧へそのまま載ります。");
  }
  const cleanDescriptionEn = escapeMarkdownCell(singleLine(descriptionEn));
  const cleanHomepage = singleLine(homepage) || `https://${name}.vercel.app`;
  if (!/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(cleanHomepage)) {
    throw new Error(
      `公開URL「${cleanHomepage}」は使えません。静的確認の取り決めにより https://<name>.vercel.app 形式にしてください。`,
    );
  }
  if (vercelProjectId && !/^prj_[A-Za-z0-9]+$/.test(vercelProjectId)) {
    throw new Error("VercelプロジェクトIDは prj_ で始まる形式で指定してください。");
  }

  // 📖 書き込み前に必要なファイルを全部読み、衝突と不足を先に検出する
  const readRoot = (file) => readFileSync(path.join(root, file), "utf8");
  const manifest = JSON.parse(readRoot("apps.json"));
  const readmeJa = readRoot("README.md");
  const readmeEn = readRoot("README.en.md");
  const deployTargets = JSON.parse(readRoot("vercel-projects.json"));
  const licenseText = readRoot("LICENSE");
  const appDirectory = path.join(root, "apps", name);
  const collisions = [];
  if (manifest.some((app) => app.name === name)) collisions.push("apps.json");
  if (existsSync(appDirectory)) collisions.push(`apps/${name}`);
  if (deployTargets.projects?.[name]) collisions.push("vercel-projects.json");
  if (parseReadmeAppRows(readmeEn).some((row) => row.name === name)) collisions.push("README.en.md");
  if (parseReadmeAppRows(readmeJa).some((row) => row.name === name)) {
    collisions.push("README.md");
  }
  if (collisions.length > 0) {
    throw new Error(
      `既存アプリ名と衝突しています: ${name}（${collisions.join(" / ")}）。別の名前を指定してください。既存アプリを変更する場合は apps/${name} を直接編集してください。`,
    );
  }

  // 📝 登録先ファイルの新しい内容を先に全部組み立てる
  const entry = { name, description: cleanDescription, homepage: cleanHomepage };
  const nextManifest = [...manifest, entry].sort((a, b) => a.name.localeCompare(b.name));
  const rowEn = {
    name,
    description: cleanDescriptionEn || cleanDescription,
    homepage: cleanHomepage,
  };
  const rowJa = { name, description: cleanDescription, homepage: cleanHomepage };
  const withRowEn = insertReadmeAppRow(readmeEn, rowEn);
  const withRowJa = insertReadmeAppRow(readmeJa, rowJa);
  if (!withRowEn || !withRowJa) {
    throw new Error("READMEのアプリ一覧表が見つからないため、登録できませんでした。");
  }
  const nextReadmeEn = updateAppCount(withRowEn, nextManifest.length);
  const nextReadmeJa = updateAppCount(withRowJa, nextManifest.length);
  if (!nextReadmeEn || !nextReadmeJa) {
    throw new Error("READMEのアプリ件数表記が見つからないため、登録できませんでした。");
  }
  const rootUpdates = {
    "apps.json": `${JSON.stringify(nextManifest, null, 2)}\n`,
    "README.md": nextReadmeJa,
    "README.en.md": nextReadmeEn,
  };
  if (vercelProjectId) {
    const projects = { ...deployTargets.projects, [name]: vercelProjectId };
    const sortedProjects = Object.fromEntries(
      Object.entries(projects).sort(([a], [b]) => a.localeCompare(b)),
    );
    rootUpdates["vercel-projects.json"] =
      `${JSON.stringify({ ...deployTargets, projects: sortedProjects }, null, 2)}\n`;
  }
  const files = scaffoldFiles({
    name,
    title: cleanTitle,
    description: cleanDescription,
    homepage: cleanHomepage,
    licenseText,
  });
  const warnings = [];
  if (!cleanDescriptionEn) {
    warnings.push(
      "英語の説明（--description-en）がないため、README.en.mdへ日本語の説明を入れました。英訳してください。",
    );
  }
  if (!homepage) {
    warnings.push(
      `公開URLは ${cleanHomepage} と仮定しました。ドメインが取得できるか確認してください。`,
    );
  }
  if (!vercelProjectId) {
    warnings.push(
      "Vercelプロジェクトが未登録です。プロジェクトを作成して vercel-projects.json へIDを登録するまで、全体の npm run check は不足を報告し、デプロイ対象にも入りません。",
    );
  }
  warnings.push("アイコンは仮のSVGです。公開前にPNGアイコンへ差し替えてください。");

  const createdFiles = Object.keys(files).map((file) => `apps/${name}/${file}`);
  const updatedFiles = Object.keys(rootUpdates);
  if (dryRun) return { createdFiles, updatedFiles, warnings, dryRun: true };

  // 💾 途中で失敗したら、作ったフォルダと登録先ファイルを元へ戻す
  const originals = Object.fromEntries(updatedFiles.map((file) => [file, readRoot(file)]));
  try {
    for (const [file, content] of Object.entries(files)) {
      const destination = path.join(appDirectory, file);
      mkdirSync(path.dirname(destination), { recursive: true });
      writeFileSync(destination, content);
    }
    for (const [file, content] of Object.entries(rootUpdates)) {
      writeFileSync(path.join(root, file), content);
    }
  } catch (error) {
    rmSync(appDirectory, { recursive: true, force: true });
    for (const [file, content] of Object.entries(originals)) {
      writeFileSync(path.join(root, file), content);
    }
    throw error;
  }
  return { createdFiles, updatedFiles, warnings, dryRun: false };
}

// 🚀 コマンドとして実行されたときの入口
function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2).filter((value) => value !== "--"));
  } catch (error) {
    console.error(`${error.message}\n\n${USAGE}`);
    process.exit(1);
  }
  if (options.help || !options.name) {
    console.log(USAGE);
    process.exit(options.help ? 0 : 1);
  }
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  try {
    const result = createApp({ root, ...options });
    const verb = result.dryRun ? "生成予定" : "生成しました";
    console.log(`${verb}: apps/${options.name}（${result.createdFiles.length}ファイル）`);
    for (const file of result.createdFiles) console.log(`  ${file}`);
    console.log(
      `${result.dryRun ? "更新予定" : "更新しました"}: ${result.updatedFiles.join(" / ")}`,
    );
    for (const warning of result.warnings) console.log(`注意: ${warning}`);
    console.log(`次に実行してください: npm run check:app -- ${options.name}`);
    console.log(`次に実行してください: npm run test:app -- ${options.name}`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
