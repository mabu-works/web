# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このプロジェクトは、メンテナーのリポジトリ全体で共通の統一開発フローを採用しています。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/shuchuya-<issue-number>-<slug>` とします（例: `feat/shuchuya-12-test-command`、`fix/shuchuya-9-summary-resend`）。
3. **実装してテストする。** 触れた部分のチェックを実行してください。
   - Webアプリ: `npm test`（`timer-core.js` の純粋ロジック単体テスト）
   - Windowsアプリのロジック: `dotnet run --project windows/tests/ShuchuyaLogicTests.csproj`
   - Windowsアプリのビルド: `windows/build.bat`（Windows）または `windows/build.sh`**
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

リリースは `main` から切り出します。バージョンを上げ、`shuchuya-vX.Y.Z` のタグを付け、プロジェクト側で別途定めがない限り、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## 注意

- 秘密をコミットしないでください。このプロジェクトには秘密がありません。Webアプリは完全な静的サイトで、Windowsアプリはデータを `%APPDATA%\Shuchuya\` 配下にローカル保存します。
- 移行計画なしに `localStorage` のキーや保存データの形式（`shuchuya-settings-v1`、`shuchuya-stats-v1`、`shuchuya-theme`、Windowsの `data.json` の形）を変更しないでください。既存ユーザーの設定と統計がそれらに依存しています。
