# 📜 更新履歴

更新履歴はこのファイルに記録します。

## v1.1.1（2026-12-09）

### 変更

- コード整形の基準として `.prettierrc.json`（printWidth 100、インデント2、ダブルクォート、セミコロンあり、末尾カンマ all）と `.editorconfig`（UTF-8 / LF / インデント2 / 最終行に改行）を追加し、`index.html` / `style.css` / `app.js` / `sw.js` / `tests/fortune.test.js` / `manifest.webmanifest` / `package.json` を Prettier 3 で整形。整形は見た目のみで、ロジック・文言・スタイルの値（数値表記 `0.10` → `0.1` の正規化を除く）は変更なし。単体テストは全21件パス。
- ディレクトリ構造を見直し、sabasute など小規模ツールサイト群の型（ルートに `index.html` / `style.css` / `app.js` / `sw.js` / `manifest.webmanifest`、アイコンは `icons/`、テストは `tests/`）と既に一致していることを確認したため、公開URLと資産パスは変更しない（`app.js` の `js/` への移動は、テスト・Service Worker・`package.json` の参照を壊すリスクに対して利益がないため見送り）。
- Service Worker のキャッシュ名を `mikuji-v2` から `mikuji-v3` に変更（整形で資産の内容が変わるため。有効化時に旧キャッシュは削除される）。

## v1.1.0（2026-12-09）

### 変更

- HTML をセマンティック構造（header / nav / main / section / footer、見出し階層、skip link）へ基礎から書き直し。フッターはブランド＋説明＋ナビ構成に統一。
- CSS をデザイントークン→ベース→レイアウト→コンポーネントの層構成で書き直し。配色・雰囲気は維持しつつ、ライトテーマのアクセント色と、白文字を載せるグラデーション専用トークンをコントラスト 4.5:1 以上になる濃色に調整。
- テーマ切り替えボタンの絵文字を SVG アイコンに変更し、見出しの絵文字を廃止。
- JavaScript は機能ロジック・期待値を変えず、DOM 土台とコメントを整理（テーマ切り替えの表示方法のみ SVG 化に合わせて変更）。
- Service Worker のキャッシュ名を `mikuji-v1` から `mikuji-v2` に変更（有効化時に旧キャッシュは削除される）。
- 機能・URL・データ・文言の意味は変更なし。単体テストは全21件パス。

## v1.0.0（2026-11-28）

### 追加

- 単体テスト（`tests/`、Node 標準テストランナー、依存なし）を追加。決定的乱数・重み付き抽選・ストリーク・履歴・日付処理を、旧実装の出力から採取したゴールデン値で検証する。
- CI に `workflow_dispatch` トリガーと単体テストのステップを追加。
- DESIGN.md（設計・同等性一覧・判断記録）、CONTRIBUTING.md と Issue / PR テンプレートを追加し、統一開発フローを採用。

### 変更

- リポジトリをゼロから再作成。Web 版・Windows 版とも機能と仕様（決定的乱数の結果、保存形式、画面構成）は従来どおり。
- バージョン表記を日付管理から 1.0.0 に変更。
- Service Worker のキャッシュ名を `mikuji-v3` から `mikuji-v1` に変更（有効化時に旧キャッシュは削除される）。
- Windows 版 exe は GitHub Release に添付せず、`windows/build.bat` / `windows/build.sh` によるビルド配布に統一。
