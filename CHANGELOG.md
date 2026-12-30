# Changelog

mabu-works/web 全体の変更履歴です。25アプリのモノレポのため単一の
リリース版は付けず、タグ・Releaseは作成しません。ルート
`package.json` の `version` はリリース版ではありません。各アプリの
変更はこのファイルの `[Unreleased]` へ、対象アプリ名を添えて記録します。

## [Unreleased]

- 全体の静的確認（`scripts/check.mjs`、引数なし実行時）へMarkdownの相対リンク切れ検査を追加した（外部URL・アンカーは対象外。`apps/` 配下のサイト表示・コードの挙動は変更なし）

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
