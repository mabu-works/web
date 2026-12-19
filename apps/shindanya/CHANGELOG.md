# 更新履歴

更新履歴はこのファイルに記録します。

## v2.0.1（2026-12-09）

### 変更

- コード整形とディレクトリ構造の見直し。整形設定（`.editorconfig` / `.prettierrc.json`、インデント2・LF・末尾改行あり）を新規追加し、Web コード全体（HTML / CSS / JS / JSON）を Prettier 3 で一貫整形した。整形による文字列・ロジック・表示テキストの変化がないことを旧版との比較と全テストで確認した。
- ディレクトリ構造は sabasute と同じルート配置型（index.html / style.css / app.js / sw.js / manifest.webmanifest / icons / tests）に既に揃っているため、公開 URL と資産パスは変更しなかった。参照のない追跡対象ファイルは無かったため除去も行っていない。
- Service Worker のキャッシュ名を shindanya-v3 に変更した。

## v2.0.0（2026-12-09）

### 変更

- HTML / CSS / JS の基礎を再設計（sabasute v3.1.0 方式）。HTML はセマンティック構造（header / nav / main / section / footer、見出し階層、skip link）へ書き直し、見出しの絵文字を廃止。フッターはブランド＋説明＋ナビ構成に統一した。
- CSS は style.css をデザイントークン→ベース→レイアウト→コンポーネントの層構成で書き直し。配色・雰囲気は維持し、本文・補助文字・エラー文字のコントラスト比 4.5:1 以上を確認した（ライトテーマのエラー色を濃く調整）。テーマ切り替えは絵文字から SVG アイコンに変更した。
- JS は診断ロジック（決定的乱数・結果選択・診断データ）と期待値を変えず、DOM 配線部分のコメントとテーマ切り替えの土台を整理した。
- Service Worker のキャッシュ名を shindanya-v1 から shindanya-v2 に変更した。

## v1.0.0（2026-11-28）

### 追加

- 単体テスト（`tests/`、Node 標準テストランナー、依存なし）を追加。決定的乱数・結果選択・共有文・折り返しを、旧実装の出力から採取したゴールデン値（診断192ケースほか）で検証する。
- CI に `workflow_dispatch` トリガーと単体テストのステップを追加。
- DESIGN.md（設計・同等性一覧・判断記録）、CONTRIBUTING.md と Issue / PR テンプレートを追加し、統一開発フローを採用。

### 変更

- リポジトリをゼロから再作成。Web 版・Windows 版とも機能と仕様（決定的乱数の結果、診断データ、保存形式、画面構成）は従来どおり。
- バージョン表記を日付管理から 1.0.0 に変更。
- Service Worker のキャッシュ名を `shindanya-v3` から `shindanya-v1` に変更（有効化時に旧キャッシュは削除される）。
- Windows 版 exe は GitHub Release に添付せず、`windows/build.bat` / `windows/build.sh` によるビルド配布に統一。
