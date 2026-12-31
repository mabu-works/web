# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/ruletto` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/ruletto-<issue-number>-<slug>` とします（例: `feat/ruletto-12-test-command`、`fix/ruletto-9-summary-resend`）。
3. **実装してテストする。** チェックをローカルで実行し、すべて通過しなければなりません。
   - すべての `.js` ファイルへの `node --check`
   - すべての `.json` ファイルのJSON検証
   - `npm test`（`js/wheel-core.js` の純粋ロジックの単体テスト）**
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

リリースは `main` から切り出します。バージョンを上げ、`ruletto-vX.Y.Z` のタグを付け、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。`windows/` のWindowsアプリは `windows/build.bat` / `windows/build.sh` でローカルにビルドし、リリースには添付しません。

## 注意

- 秘密をコミットしないでください。このプロジェクトにはサーバー側も秘密もありません。ユーザーデータはブラウザ（localStorage）または共有リンクのハッシュに留まります。
