# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/kujiya` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/kujiya-<issue-number>-<slug>` とします（例: `feat/kujiya-12-test-command`、`fix/kujiya-9-summary-resend`）。
3. **実装してテストする。** PRを開く前に、チェックをローカルで実行してください。
   - `npm run check` — すべてのJavaScriptファイルの構文チェック
   - `npm test` — 抽選ロジックの単体テストを実行
   - Windowsアプリの場合: `windows/build.sh`（Windowsでは `windows/build.bat`）で `windows/dist/Kujiya.exe` を生成しなければなりません**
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

## リリース

リリースは `main` から切り出します。バージョンを上げ、`kujiya-vX.Y.Z` のタグを付け、プロジェクト側で別途定めがない限り、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## 注意

- 秘密をコミットしないでください。設定は `.env` に入れます（あれば `.env.example` を参照）。`.env` はgitignoreされています。
- サイト自体は静的ページです。ローカルで試すには、任意の静的ファイルサーバー経由で `index.html` を開いてください。ビルド工程はありません。
