import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkRegistryConsistency } from "./app-registry.mjs";

// 🧪 全アプリの静的確認

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(path.join(root, "apps.json"), "utf8"));
const requested = process.argv.slice(2).filter((value) => value !== "--");
const known = new Set(manifest.map((app) => app.name));
const unknown = requested.filter((name) => !known.has(name));
if (unknown.length > 0) {
  console.error(`対象アプリが見つかりません: ${unknown.join(", ")}`);
  process.exit(1);
}
const apps =
  requested.length === 0
    ? manifest
    : [...new Set(requested)].map((name) => manifest.find((app) => app.name === name));
const failures = [];

// 🔐 秘密情報パターン（検出値は出さず、ファイルと分類だけを報告する）
const secretPatterns = [
  { category: "秘密鍵", re: /BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/ },
  { category: "GitHubトークン", re: /ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/ },
  { category: "AWSアクセスキー", re: /AKIA[0-9A-Z]{16}/ },
  { category: "Slackトークン", re: /xox[baprs]-[A-Za-z0-9-]{10,}/ },
  { category: "JWT", re: /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
  { category: "Bearerトークン", re: /Bearer\s+([A-Za-z0-9._-]{24,})/, valueGroup: 1 },
  {
    category: "資格情報の代入",
    re: /(?:^|[^A-Za-z])(?:token|secret|password|passwd|api[_-]?key)\s*[:=]\s*["']([^"'\s]{8,})["']/i,
    valueGroup: 1,
  },
  {
    category: "環境変数形式の資格情報",
    re: /^\s*(?:export\s+)?[A-Z0-9_]*(?:PASSWORD|SECRET|TOKEN|API[_-]?KEY)[A-Z0-9_]*=([^\s#]{8,})/m,
    valueGroup: 1,
  },
  {
    category: "Tailscaleアドレス",
    re: /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/,
  },
];
const placeholderRe =
  /^(?:\$|\{\{|<|x+$)|test|fake|example|dummy|sample|placeholder|change[-_]?me|your[-_]|choose/i;
const binaryExt = /\.(?:png|jpe?g|gif|webp|ico|woff2?|ttf|otf|mp3|mp4|zip|pdf|dll|exe|jar|class)$/i;

function scanSecrets(file) {
  const relative = path.relative(root, file);
  const base = path.basename(file);
  const forbidden =
    (base.startsWith(".env") && base !== ".env.example") ||
    /\.(?:pem|key|keystore|jks|p12)$/i.test(base);
  if (forbidden) {
    failures.push(`${relative}: 秘密情報を含むファイルは置けません`);
    return;
  }
  if (binaryExt.test(file)) return;
  const text = readFileSync(file, "utf8");
  for (const { category, re, valueGroup } of secretPatterns) {
    const match = text.match(re);
    if (!match) continue;
    if (valueGroup && placeholderRe.test(match[valueGroup])) continue;
    failures.push(`${relative}: 秘密情報パターン（${category}）`);
  }
}

function walk(directory) {
  const entries = readdirSync(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) {
      failures.push(`${path.relative(root, fullPath)}: symlinkは使えません`);
      continue;
    }
    if (entry.isDirectory()) files.push(...walk(fullPath));
    if (entry.isFile()) files.push(fullPath);
  }
  return files;
}

function checkJson(file, label) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    failures.push(`${label}: JSONとして読めません (${error.message})`);
    return null;
  }
}

function localReferenceExists(baseFile, reference) {
  if (
    !reference ||
    reference.startsWith("#") ||
    reference.startsWith("data:") ||
    reference.startsWith("blob:") ||
    reference.startsWith("mailto:") ||
    reference.startsWith("tel:") ||
    /^[a-z][a-z0-9+.-]*:/i.test(reference)
  ) {
    return true;
  }
  let clean;
  try {
    clean = decodeURIComponent(reference.split("#")[0].split("?")[0]);
  } catch {
    return false;
  }
  if (!clean) return true;
  const appRoot = path.join(
    root,
    "apps",
    path.relative(path.join(root, "apps"), baseFile).split(path.sep)[0],
  );
  const candidates = clean.startsWith("/")
    ? [path.join(appRoot, clean.slice(1)), path.join(appRoot, "public", clean.slice(1))]
    : [path.resolve(path.dirname(baseFile), clean)];
  return candidates.some((candidate) => {
    // 💡 アプリの外（他アプリ等）を指す参照はデプロイ先で解決できない
    const inside = path.relative(appRoot, candidate);
    if (inside.startsWith("..") || path.isAbsolute(inside)) return false;
    if (existsSync(candidate)) return true;
    if (clean.endsWith("/")) return existsSync(path.join(candidate, "index.html"));
    return existsSync(path.join(candidate, "index.html"));
  });
}

if (requested.length === 0) {
  const names = manifest.map((app) => app.name);
  const directories = readdirSync(path.join(root, "apps"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  // 💡 apps.json・README一覧（英日）・実フォルダの三者一致を自動検査する
  failures.push(
    ...checkRegistryConsistency({
      manifest,
      directories,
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
    }),
  );
  // 💡 デプロイ対象（vercel-projects.json）とapps.jsonがずれると、
  // 変更されたアプリが黙ってデプロイ対象から外れる
  const deployTargets = checkJson(path.join(root, "vercel-projects.json"), "vercel-projects.json");
  if (deployTargets) {
    const projectNames = Object.keys(deployTargets.projects ?? {});
    for (const name of names) {
      if (!projectNames.includes(name)) {
        failures.push(`vercel-projects.json: ${name} のプロジェクトがありません`);
      }
      if (!deployTargets.projects?.[name]) {
        failures.push(`vercel-projects.json: ${name} のプロジェクトIDが空です`);
      }
    }
    for (const name of projectNames) {
      if (!known.has(name)) {
        failures.push(`vercel-projects.json: ${name} がapps.jsonにありません`);
      }
    }
    if (!deployTargets.orgId) failures.push("vercel-projects.json: orgIdが空です");
  }
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.isFile()) scanSecrets(path.join(root, entry.name));
  }
  for (const directory of [".github", "docs", "scripts"]) {
    for (const file of walk(path.join(root, directory))) scanSecrets(file);
  }
  for (const file of walk(path.join(root, "scripts"))) {
    if (/\.(?:js|mjs|cjs)$/.test(file)) {
      const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
      if (result.status !== 0) {
        failures.push(
          `${path.relative(root, file)}: ${result.stderr.trim() || result.error?.message}`,
        );
      }
    }
  }
}

if (requested.length === 0) {
  // 🔗 Markdownの相対リンク切れを検査する（外部URL・アンカーは対象外）
  for (const file of walk(root)) {
    if (!file.endsWith(".md")) continue;
    const relative = path.relative(root, file);
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      const reference = match[1].trim().replace(/^<|>$/g, "").split(/\s+/)[0];
      if (
        !reference ||
        reference.startsWith("#") ||
        /^[a-z][a-z0-9+.-]*:/i.test(reference) ||
        reference.startsWith("//")
      ) {
        continue;
      }
      let clean;
      try {
        clean = decodeURIComponent(reference.split("#")[0].split("?")[0]);
      } catch {
        failures.push(`${relative}: リンクとして読めません (${reference})`);
        continue;
      }
      if (!clean) continue;
      const candidate = path.resolve(path.dirname(file), clean);
      const inside = path.relative(root, candidate);
      if (inside.startsWith("..") || path.isAbsolute(inside) || !existsSync(candidate)) {
        failures.push(`${relative}: 参照先がありません (${reference})`);
      }
    }
  }
}

for (const app of apps) {
  const appRoot = path.join(root, "apps", app.name);
  if (!existsSync(appRoot)) {
    failures.push(`${app.name}: apps/${app.name} がありません`);
    continue;
  }
  if (!/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(app.homepage)) {
    failures.push(`${app.name}: homepageの形式が不正です`);
  }
  const hasIndex =
    existsSync(path.join(appRoot, "index.html")) ||
    existsSync(path.join(appRoot, "public", "index.html"));
  if (!hasIndex) failures.push(`${app.name}: index.html がありません`);

  const packageJson = checkJson(path.join(appRoot, "package.json"), `${app.name}/package.json`);
  if (packageJson) {
    if (packageJson.name !== app.name)
      failures.push(`${app.name}: package.jsonのnameが一致しません`);
    if (!packageJson.description)
      failures.push(`${app.name}: package.jsonにdescriptionがありません`);
    if (packageJson.homepage !== app.homepage)
      failures.push(`${app.name}: package.jsonのhomepageが一致しません`);
    if (packageJson.repository?.directory !== `apps/${app.name}`) {
      failures.push(`${app.name}: package.jsonのrepository.directoryが不正です`);
    }
    for (const script of ["dev", "check", "test"]) {
      if (!packageJson.scripts?.[script])
        failures.push(`${app.name}: package.jsonに${script}がありません`);
    }
    if (!packageJson.engines?.node) {
      failures.push(`${app.name}: package.jsonにengines.nodeがありません`);
    }
    const dependencyCount =
      Object.keys(packageJson.dependencies ?? {}).length +
      Object.keys(packageJson.devDependencies ?? {}).length;
    if (dependencyCount > 0 && !existsSync(path.join(appRoot, "package-lock.json"))) {
      failures.push(`${app.name}: 依存があるのにpackage-lock.jsonがありません`);
    }
  }

  const vercel = checkJson(path.join(appRoot, "vercel.json"), `${app.name}/vercel.json`);
  if (vercel) {
    if (vercel.ignoreCommand !== "node ../../scripts/vercel-ignore.mjs") {
      failures.push(`${app.name}: vercel.jsonのignoreCommandが不正です`);
    }
    if (vercel.framework !== null)
      failures.push(`${app.name}: vercel.jsonのframeworkはnullにしてください`);
    const headers = JSON.stringify(vercel.headers ?? []);
    if (!headers.includes("X-Content-Type-Options"))
      failures.push(`${app.name}: nosniffヘッダーがありません`);
    if (!headers.includes("Referrer-Policy"))
      failures.push(`${app.name}: Referrer-Policyがありません`);
    if (!headers.includes("/sw.js"))
      failures.push(`${app.name}: /sw.jsのキャッシュ設定がありません`);
  }
  if (!existsSync(path.join(appRoot, ".vercelignore"))) {
    failures.push(`${app.name}: .vercelignoreがありません`);
  }

  const appFiles = walk(appRoot);
  const testFiles = appFiles.filter((file) =>
    /\/(?:test|tests)\/[^/]+\.test\.(?:js|mjs)$/.test(file.split(path.sep).join("/")),
  );
  if (testFiles.length === 0) {
    failures.push(`${app.name}: テストファイルがありません`);
  }
  for (const file of appFiles) {
    const relative = path.relative(root, file);
    scanSecrets(file);
    if (/\.(?:js|mjs|cjs)$/.test(file)) {
      const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
      if (result.status !== 0) {
        failures.push(
          `${relative}: ${result.stderr.trim() || result.error?.message || "構文確認に失敗しました"}`,
        );
      }
    }
    if (file.endsWith(".json") || file.endsWith(".webmanifest")) {
      checkJson(file, relative);
    }
    if (file.endsWith(".html") && !relative.includes("/test/") && !relative.includes("/tests/")) {
      const text = readFileSync(file, "utf8");
      const references = [];
      for (const match of text.matchAll(/\b(?:href|src)=(?:"([^"]+)"|'([^']+)')/g)) {
        references.push(match[1] ?? match[2]);
      }
      for (const match of text.matchAll(/\bsrcset=(?:"([^"]+)"|'([^']+)')/g)) {
        for (const part of (match[1] ?? match[2]).split(",")) {
          references.push(part.trim().split(/\s+/)[0]);
        }
      }
      for (const reference of references) {
        if (!localReferenceExists(file, reference)) {
          failures.push(`${relative}: 参照先がありません (${reference})`);
        }
      }
      if (!text.includes('rel="canonical"')) failures.push(`${relative}: canonicalがありません`);
      if (!text.includes('property="og:title"')) failures.push(`${relative}: og:titleがありません`);
    }
    if (path.basename(file) === "manifest.webmanifest") {
      const manifestData = checkJson(file, relative);
      if (manifestData) {
        for (const key of [
          "name",
          "short_name",
          "id",
          "lang",
          "description",
          "start_url",
          "scope",
          "display",
          "theme_color",
          "background_color",
          "categories",
          "icons",
        ]) {
          if (!manifestData[key]) failures.push(`${relative}: ${key}がありません`);
        }
        for (const icon of manifestData.icons ?? []) {
          if (!localReferenceExists(file, icon.src))
            failures.push(`${relative}: アイコンがありません (${icon.src})`);
        }
      }
    }
    if (path.basename(file) === "sw.js") {
      const text = readFileSync(file, "utf8");
      for (const match of text.matchAll(/["'](\.\/[^"']+|\/[^"']+)["']/g)) {
        const reference = match[1];
        if (reference.includes("${") || reference === "/" || reference === "./") continue;
        if (!localReferenceExists(file, reference)) {
          failures.push(`${relative}: precache対象がありません (${reference})`);
        }
      }
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`${apps.length}アプリの静的確認が完了しました`);
