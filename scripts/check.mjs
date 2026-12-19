import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ------------------
// 全アプリの静的確認
// ------------------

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
  const clean = decodeURIComponent(reference.split("#")[0].split("?")[0]);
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
    if (existsSync(candidate)) return true;
    if (clean.endsWith("/")) return existsSync(path.join(candidate, "index.html"));
    return existsSync(path.join(candidate, "index.html"));
  });
}

if (requested.length === 0) {
  const names = manifest.map((app) => app.name);
  if (new Set(names).size !== names.length) failures.push("apps.json: nameが重複しています");
  const directories = readdirSync(path.join(root, "apps"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  for (const directory of directories) {
    if (!known.has(directory)) failures.push(`apps/${directory}: apps.jsonに未登録です`);
  }
  for (const name of names) {
    if (!directories.includes(name)) failures.push(`apps/${name}: ディレクトリがありません`);
  }
  const readme = readFileSync(path.join(root, "README.md"), "utf8");
  for (const app of manifest) {
    if (!readme.includes(`apps/${app.name}/README.md`)) {
      failures.push(`README.md: ${app.name} のリンクがありません`);
    }
    if (!readme.includes(app.homepage))
      failures.push(`README.md: ${app.name} の公開URLがありません`);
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

  for (const file of walk(appRoot)) {
    const relative = path.relative(root, file);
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
      for (const match of text.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
        if (!localReferenceExists(file, match[1])) {
          failures.push(`${relative}: 参照先がありません (${match[1]})`);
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
