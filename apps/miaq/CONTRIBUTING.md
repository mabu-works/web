# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/miaq` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/miaq-<issue-number>-<slug>` とします（例: `feat/miaq-12-test-command`、`fix/miaq-9-summary-resend`）。
3. **実装してテストする。** チェックをローカルで実行し、すべて通過しなければなりません。
   - `npm test` — `js/quote.js` の純粋なレイアウトロジックの単体テスト
   - `npm run check` — サイトのJavaScriptへの `node --check`
   - Windows版の場合: `windows/build.bat`（Windows）または `windows/build.sh`（このLinux環境）で `windows/dist/Miaq.exe` を生成しなければなりません。
4. **プルリクエストを開く。** PRテンプレートを埋め、`Closes #<number>` でイシューとリンクしてください。
5. **「Rebase and merge」でマージ**して `main` の履歴を直線に保ち、その後ブランチを削除してください。

## コミットメッセージ

コミットメッセージは **英語の件名によるConventional Commits** を使います。

```
feat: add master data counts display
fix: persist the posted date to stop re-sending after restarts
docs: update documentation for v1.0.0
```

使用する型: `feat`、`fix`、`docs`、`test`、`chore`、`refactor`。

## リリース

リリースは `main` から切り出します。バージョンを上げ、`miaq-vX.Y.Z` のタグを付け、プロジェクト側で別途定めがない限り、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## 注意

- Webアプリはビルド不要の静的サイトです。リポジトリにあるものがそのままVercelへデプロイされます。依存なしを保ってください。
- 秘密をコミットしないでください。`.env*` ファイルはgitignoreされています。
