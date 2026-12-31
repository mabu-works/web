# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/shindanya` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/shindanya-<issue-number>-<slug>` とします（例: `feat/shindanya-12-test-command`、`fix/shindanya-9-summary-resend`）。
3. **実装してテストする。** プロジェクトのチェックをローカルで実行し、どちらも通過しなければなりません。
   - `npm run check` — JavaScriptの構文チェック
   - `npm test` — 純粋な診断ロジックの単体テスト（Node組み込みのテストランナー、依存なし）
   - `windows/` 配下のWindowsコンパニオンについては、`windows/build.sh`（Windowsでは `build.bat`）を実行し、発行が成功することを確認してください。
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

リリースは `main` から切り出します。バージョンを上げ、`shindanya-vX.Y.Z` のタグを付け、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## 注意

- 秘密をコミットしないでください。このサイトにはビルド工程も実行時設定もありません。静的ファイルとしてデプロイされます。
- 診断データ（テーマと結果文）は、Windowsコンパニオンと共有されるコンテンツです。編集する際は `app.js` と `windows/Program.cs` の両方を同期させてください。単体テストはWeb側コピーを固定しています。
