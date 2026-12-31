# Changelog

mabu-works/web 全体の変更履歴です。25アプリのモノレポのため単一の
リリース版は付けず、タグ・Releaseは作成しません。ルート
`package.json` の `version` はリリース版ではありません。各アプリの
変更はこのファイルの `[Unreleased]` へ、対象アプリ名を添えて記録します。

## [Unreleased]

- ドキュメントを日本語正本へ統一した: `CONTRIBUTING.md`・`SECURITY.md`・各アプリの `apps/*/CONTRIBUTING.md`（25件）と `docs/deployment.md`・`docs/third-party.md` は日本語版を正本ファイル名、英語版を `.en.md` とし（英語のみだった各アプリのCONTRIBUTINGは日本語訳を新規作成）、言語切替・参照リンクを更新した（旧 `.ja.md` は廃止）

- READMEを日本語正本へ統一した: 日本語版を `README.md`、英語版を `README.en.md` とし、言語切替リンクを更新した（旧 `README.ja.md` は廃止）

- 依存関係の安定化として、CIにルートとロックのあるアプリ（bosai）の依存監査（`npm audit --package-lock-only --audit-level=low`）を追加し、NuGetのDependabotを週次・minor/patchグループ化へそろえ、更新・戻し手順をCONTRIBUTINGへ明記した（`apps/`配下は変更なし）。

- 新規アプリ雛形生成スクリプト `scripts/new-app.mjs`（`npm run new:app`）を追加した。
  `apps/<name>` の最小構成（README・入口HTML・テスト雛形等）の生成と、`apps.json`・
  英日README一覧への登録を自動化し、既存名との衝突は案内付きで失敗する。あわせて
  `apps.json`・英日README一覧・実フォルダの三者一致を全体のcheckで自動検査するようにした。
  雛形生成の考え方は [IT-Tools](https://github.com/CorentinTh/it-tools) を参考にした
  （文章・コード・素材の転用はない）。単一版を持たない方針のためルートの版は上げていない。

- イシューフォーム・PRテンプレートの表記を英日併記の統一形へそろえた。あわせて空イシューを無効化した（リポジトリ固有項目は保持）

- デプロイワークフローの Vercel CLI を `vercel@latest` から
  `vercel@69.10.0` へ固定し、トークンを `--token` 引数で渡すのをやめて
  環境変数 `VERCEL_TOKEN` から CLI に読ませる形にした（全アプリ共通）。
  本番デプロイ自体はこの変更では実行していない。

- イシュー・プルリクエスト運用を全リポジトリ共通の形へ統一した（小さい話題ごとにイシューを一つ作成し、節目ごとにメモコメントを残す。イシューテンプレート3種、PRテンプレート、ラベル体系、CONTRIBUTINGの明記）。

- バージョン管理を全リポジトリ共通の形へ統一し、このCHANGELOGを追加した。
  モノレポのため単一版・タグ・Releaseは作らない方針を明記した。
