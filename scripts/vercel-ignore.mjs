import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

// --------------------------------------------------
// VercelのIgnored Build Step判定
// 終了コード0でビルドを省略し、1でビルドを続行する。
// --------------------------------------------------

function git(args, cwd) {
  return spawnSync("git", args, { cwd, encoding: "utf8" });
}

export function isAffected(changedFiles, appDirectory) {
  return changedFiles.some(
    (file) =>
      file === appDirectory ||
      file.startsWith(`${appDirectory}/`) ||
      file === "scripts/vercel-ignore.mjs",
  );
}

export function parseNameStatus(output) {
  const fields = output.split("\0").filter(Boolean);
  const files = [];
  for (let i = 0; i < fields.length; i += 1) {
    const status = fields[i];
    if (/^[RC]/.test(status)) {
      files.push(fields[i + 1], fields[i + 2]);
      i += 2;
    } else {
      files.push(fields[i + 1]);
      i += 1;
    }
  }
  return files.filter(Boolean);
}

function main() {
  const appRoot = process.cwd();
  const topLevel = git(["rev-parse", "--show-toplevel"], appRoot);
  if (topLevel.status !== 0) process.exit(1);
  const repoRoot = topLevel.stdout.trim();
  const appDirectory = path.relative(repoRoot, appRoot).split(path.sep).join("/");
  if (!/^apps\/[a-z0-9-]+$/.test(appDirectory)) process.exit(1);
  const previousSha = process.env.VERCEL_GIT_PREVIOUS_SHA;
  if (!previousSha) process.exit(1);
  const diff = git(["diff", "--name-status", "-z", previousSha, "HEAD"], repoRoot);
  if (diff.status !== 0) process.exit(1);
  process.exit(isAffected(parseNameStatus(diff.stdout), appDirectory) ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
