# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/taipingu` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/taipingu-<issue-number>-<slug>` とします（例: `feat/taipingu-12-test-command`、`fix/taipingu-9-summary-resend`）。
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

- Webアプリ（ビルド工程なし）: `npm run check` で構文チェック、`npm test` で単体テスト（Node組み込みのテストランナー、インストールする依存なし）。
- Windowsアプリ: `windows/build.bat`（Windows）または `windows/build.sh`（このLinux環境）でビルドします。`windows/TypingEngine.cs` の純粋なタイピングロジックは、`windows/tests/` のコンソールテストランナー（`dotnet run --project windows/tests`）でカバーされています。

## リリース

リリースは `main` から切り出します。バージョンを上げ、`taipingu-vX.Y.Z` のタグを付け、プロジェクト側で別途定めがない限り、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## 注意

- 秘密をコミットしないでください。設定は `.env` に入れます（あれば `.env.example` を参照）。`.env` はgitignoreされています。
- Windows実行ファイル（`windows/dist/`）はビルド生成物で、コミットされることはありません。
