// 📌 apps.json・README一覧・実フォルダの三者一致を扱う共通ロジック

// 💡 アプリ名はVercelのサブドメインとフォルダ名にそのまま使うため、小文字英数字とハイフンに限る
export const APP_NAME_PATTERN = /^[a-z][a-z0-9-]*[a-z0-9]$/;

// 📏 Markdown表の桁揃えに使う表示幅（全角文字は2として数える）
export function displayWidth(text) {
  let width = 0;
  for (const char of text) {
    const code = char.codePointAt(0);
    const wide =
      (code >= 0x1100 && code <= 0x115f) ||
      (code >= 0x2e80 && code <= 0xa4cf) ||
      (code >= 0xac00 && code <= 0xd7a3) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xfe30 && code <= 0xfe6f) ||
      (code >= 0xff00 && code <= 0xff60) ||
      (code >= 0xffe0 && code <= 0xffe6) ||
      (code >= 0x20000 && code <= 0x3fffd);
    width += wide ? 2 : 1;
  }
  return width;
}

// 📋 READMEのアプリ一覧表から行を取り出す
export function parseReadmeAppRows(text) {
  const rows = [];
  for (const line of text.split("\n")) {
    const match = line.match(
      /^\|\s*\[([a-z0-9-]+)\]\(apps\/([a-z0-9-]+)\/README\.md\)\s*\|([^|]*)\|\s*\[[^\]]*\]\((https:\/\/[^)\s]+)\)\s*\|$/,
    );
    if (!match) continue;
    rows.push({
      name: match[1],
      linkName: match[2],
      description: match[3].trim(),
      homepage: match[4],
    });
  }
  return rows;
}

// 📐 Prettierの表整形に合わせてセル幅をそろえる
export function formatMarkdownTable(header, rows) {
  const widths = header.map((cell, index) =>
    Math.max(displayWidth(cell), ...rows.map((row) => displayWidth(row[index] ?? ""))),
  );
  const formatRow = (cells) =>
    `| ${cells
      .map((cell, index) => cell + " ".repeat(widths[index] - displayWidth(cell)))
      .join(" | ")} |`;
  return [
    formatRow(header),
    `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
    ...rows.map(formatRow),
  ];
}

// 🔢 README冒頭のアプリ件数表記を取り出す（英語版・日本語版の両形式）
export function parseAppCount(text) {
  const english = text.match(/containing (\d+) mabu-works/);
  if (english) return Number(english[1]);
  const japanese = text.match(/Webサービス(\d+)件/);
  if (japanese) return Number(japanese[1]);
  return null;
}

// 🔢 README冒頭のアプリ件数表記を書き換える
export function updateAppCount(text, count) {
  if (/containing \d+ mabu-works/.test(text)) {
    return text.replace(/containing \d+ mabu-works/, `containing ${count} mabu-works`);
  }
  if (/Webサービス\d+件/.test(text)) {
    return text.replace(/Webサービス\d+件/, `Webサービス${count}件`);
  }
  return null;
}

// 📝 READMEのアプリ一覧表へ行を名前順に挿入し、表全体を整形し直す
export function insertReadmeAppRow(text, row) {
  const lines = text.split("\n");
  const rowPattern = /^\|\s*\[([a-z0-9-]+)\]\(apps\/[a-z0-9-]+\/README\.md\)\s*\|/;
  const firstRow = lines.findIndex((line) => rowPattern.test(line));
  if (firstRow < 2) return null;
  let lastRow = firstRow;
  while (lastRow + 1 < lines.length && rowPattern.test(lines[lastRow + 1])) lastRow += 1;
  const header = lines[firstRow - 2]
    .split("|")
    .slice(1, -1)
    .map((cell) => cell.trim());
  if (header.length !== 3) return null;
  const cells = lines.slice(firstRow, lastRow + 1).map((line) =>
    line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim()),
  );
  const newCells = [
    `[${row.name}](apps/${row.name}/README.md)`,
    row.description,
    `[${new URL(row.homepage).host}](${row.homepage})`,
  ];
  const insertAt = cells.findIndex((cell) => {
    const existing = cell[0].match(/^\[([a-z0-9-]+)\]/)?.[1] ?? "";
    return existing > row.name;
  });
  if (insertAt === -1) cells.push(newCells);
  else cells.splice(insertAt, 0, newCells);
  const table = formatMarkdownTable(header, cells);
  return [...lines.slice(0, firstRow - 2), ...table, ...lines.slice(lastRow + 1)].join("\n");
}

// 🧪 三者一致の検査（問題を文字列の配列で返し、空なら一致している）
export function checkRegistryConsistency({ manifest, directories, readmes }) {
  const failures = [];
  const names = manifest.map((app) => app.name);
  const known = new Set(names);
  if (manifest.length === 0) failures.push("apps.json: アプリが1件もありません");
  if (known.size !== names.length) failures.push("apps.json: nameが重複しています");
  const sortedNames = [...names].sort();
  if (names.some((name, index) => name !== sortedNames[index])) {
    failures.push("apps.json: nameが名前順に並んでいません");
  }
  for (const app of manifest) {
    if (!APP_NAME_PATTERN.test(app.name ?? "")) {
      failures.push(`apps.json: ${app.name} のnameの形式が不正です`);
    }
    if (!app.description) failures.push(`apps.json: ${app.name} のdescriptionがありません`);
    if (!app.homepage) failures.push(`apps.json: ${app.name} のhomepageがありません`);
  }
  for (const directory of directories) {
    if (!known.has(directory)) failures.push(`apps/${directory}: apps.jsonに未登録です`);
  }
  for (const name of names) {
    if (!directories.includes(name)) {
      failures.push(`apps/${name}: ディレクトリがありません`);
    }
  }
  for (const readme of readmes) {
    const rows = parseReadmeAppRows(readme.text);
    const rowNames = rows.map((row) => row.name);
    if (new Set(rowNames).size !== rowNames.length) {
      failures.push(`${readme.label}: アプリ一覧に重複があります`);
    }
    const sortedRows = [...rowNames].sort();
    if (rowNames.some((name, index) => name !== sortedRows[index])) {
      failures.push(`${readme.label}: アプリ一覧が名前順に並んでいません`);
    }
    for (const app of manifest) {
      const row = rows.find((candidate) => candidate.name === app.name);
      if (!row) {
        failures.push(`${readme.label}: ${app.name} の行がありません`);
        continue;
      }
      if (row.linkName !== app.name) {
        failures.push(`${readme.label}: ${app.name} のリンク先が一致しません`);
      }
      if (row.homepage !== app.homepage) {
        failures.push(`${readme.label}: ${app.name} の公開URLがapps.jsonと一致しません`);
      }
      if (readme.checkDescription && row.description !== app.description) {
        failures.push(`${readme.label}: ${app.name} の説明がapps.jsonと一致しません`);
      }
    }
    for (const row of rows) {
      if (!known.has(row.name)) {
        failures.push(`${readme.label}: ${row.name} がapps.jsonにありません`);
      }
    }
    const count = parseAppCount(readme.text);
    if (count === null) {
      failures.push(`${readme.label}: アプリ件数の表記が見つかりません`);
    } else if (count !== manifest.length) {
      failures.push(
        `${readme.label}: アプリ件数の表記（${count}件）がapps.json（${manifest.length}件）と一致しません`,
      );
    }
  }
  return failures;
}
