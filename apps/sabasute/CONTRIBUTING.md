# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/sabasute` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/sabasute-<issue-number>-<slug>` とします（例: `feat/sabasute-12-test-command`、`fix/sabasute-9-summary-resend`）。
3. **実装してテストする。** `npm test` をローカルで実行し、通過しなければなりません。CIはすべてのJavaScriptファイルの構文チェックと、すべてのJSONファイルの検証も行います。
4. **プルリクエストを開く。** PRテンプレートを埋め、`Closes #<number>` でイシューとリンクしてください。
5. **「Rebase and merge」でマージ**して `main` の履歴を直線に保ち、その後ブランチを削除してください。

## コミットメッセージ

コミットメッセージは **英語の件名によるConventional Commits** を使います。

```
feat: add master data counts display
fix: persist the posted date to stop re-sending after restarts
docs: update documentation for v1.0.0
data: refresh server metrics snapshot
```

使用する型: `feat`、`fix`、`docs`、`test`、`chore`、`refactor`、`data`。

## データ更新

`status.json` は手作業で保守される運用データです。その更新も同じ流れ（イシュー → ブランチ → PR）に従います。単体テストがその形、エントリ件数、`api/sites.js` との一貫性を固定しているため、不正な更新はデプロイ前にCIで失敗します。

## リリース

リリースは `main` から切り出します。バージョンを上げ、`sabasute-vX.Y.Z` のタグを付け、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## 注意

- 秘密をコミットしないでください。設定は `.env` に入れます（あれば `.env.example` を参照）。`.env` はgitignoreされています。
- デプロイはローカルのチェックアウトからVercel CLIで行います（`vercel deploy --prod`）。GitHubへのpushではデプロイされません。
