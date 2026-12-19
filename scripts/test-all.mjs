import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ----------------------
// アプリ単位のテスト実行
// ----------------------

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
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const failures = [];
const started = Date.now();

for (const app of apps) {
  const cwd = path.join(root, "apps", app.name);
  console.log(`\n=== ${app.name} ===`);
  const lock = path.join(cwd, "package-lock.json");
  const modules = path.join(cwd, "node_modules");
  const needsInstall =
    existsSync(lock) &&
    (!existsSync(modules) || statSync(lock).mtimeMs > statSync(modules).mtimeMs);
  if (needsInstall) {
    const install = spawnSync(npm, ["ci"], { cwd, stdio: "inherit" });
    if (install.status !== 0) {
      failures.push(`${app.name}: npm ci`);
      continue;
    }
  }
  const result = spawnSync(npm, ["test"], { cwd, stdio: "inherit" });
  if (result.status !== 0) failures.push(`${app.name}: npm test`);
}

const seconds = ((Date.now() - started) / 1000).toFixed(1);
if (failures.length > 0) {
  console.error(`\n失敗 ${failures.length}件: ${failures.join(", ")} (${seconds}秒)`);
  process.exit(1);
}
console.log(`\n成功 ${apps.length}アプリ、失敗 0件 (${seconds}秒)`);
