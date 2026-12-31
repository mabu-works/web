# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/densha` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/densha-<issue-number>-<slug>` とします（例: `feat/densha-12-test-command`、`fix/densha-9-summary-resend`）。
3. **実装してテストする。** プロジェクトのビルドとテストのコマンドをローカルで実行し、どちらも通過しなければなりません。
4. **プルリクエストを開く。** PRテンプレートを埋め、`Closes #<number>` でイシューとリンクしてください。
5. **「Rebase and merge」でマージ**して `main` の履歴を直線に保ち、その後ブランチを削除してください。

## コミットメッセージ

コミットメッセージは **英語の件名によるConventional Commits** を使います。

```
feat: add master data counts display
fix: persist the posted date to stop re-sending after restarts
docs: update documentation for v1.1.1
```

使用する型: `feat`、`fix`、`docs`、`test`、`chore`、`refactor`。

## プロジェクト固有のコマンド

これはビルドなしの静的サイトです（vanilla JS + Vercelサーバーレス関数）。

- `npm test` — パーサーの単体テストを実行します（Node組み込みのテストランナー、フィクスチャは `test/fixtures/` 配下）。
- `npm run dev` — ローカル開発サーバー（`scripts/dev-server.js`）を起動し、`public/` を配信して `/api/*` を関数へ振り分けます。
- 構文チェック: すべてのJavaScriptファイルへの `node --check <file>`（JSON検証と必須ファイルチェックとあわせてCIでも強制されます）。

## リリース

リリースは `main` から切り出します。バージョンを上げ、`densha-vX.Y.Z` のタグを付け、プロジェクト側で別途定めがない限り、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## 注意

- 秘密をコミットしないでください。このサイトには秘密も環境変数も不要です。すべてのデータは、サーバー側で取得する公開ページから来ます。
