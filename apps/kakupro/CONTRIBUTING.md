# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/kakupro` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/kakupro-<issue-number>-<slug>` とします（例: `feat/kakupro-12-test-command`、`fix/kakupro-9-summary-resend`）。
3. **実装してテストする。** プロジェクトのチェックをローカルで実行し、すべて通過しなければなりません。
   - Web: `npm run check`（構文）と `npm test`（単体テスト、Nodeのみ、インストールする依存なし）。
   - Windows: `windows/build.sh`（Windowsでは `windows/build.bat`）で `windows/dist/Kakupro.exe` を生成しなければなりません。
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

リリースは `main` から切り出します。バージョンを上げ、`kakupro-vX.Y.Z` のタグを付け、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。Windowsアプリは各ユーザーが `windows/build.bat` / `build.sh` でビルドします。

## 注意

- 秘密をコミットしないでください。設定は `.env` に入れます（あれば `.env.example` を参照）。`.env` はgitignoreされています。
- プロフィールデータのプールは `js/profile-core.js`（Web）と `windows/Program.cs`（Windows）にあります。両方を同期させてください。単体テストはWeb側コピーのプール件数と内容のルールを固定しています。
