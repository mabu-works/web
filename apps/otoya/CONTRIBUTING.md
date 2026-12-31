# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/otoya` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/<issue-number>-<slug>` とします（例: `feat/12-new-sound`、`fix/9-timer-display`、`docs/3-readme`）。
3. **実装してテストする。** PRを開く前に、チェックをローカルで実行してください。
   - `npm test`（`js/mixer-core.js` の純粋ロジックの単体テスト）
   - JavaScriptファイルへの `node --check`**
4. **プルリクエストを開く。** PRテンプレートを埋め、`Closes #<number>` でイシューとリンクしてください。
5. **「Rebase and merge」でマージ**して `main` の履歴を直線に保ち、その後ブランチを削除してください。

## コミットメッセージ

コミットメッセージは **英語の件名によるConventional Commits** を使います。

```
feat: add a new ambient sound
fix: stop the sleep timer display from drifting
docs: update documentation for v1.0.0
```

使用する型: `feat`、`fix`、`docs`、`test`、`chore`、`refactor`。

## リリース

リリースは `main` から切り出します。バージョンを上げ、`otoya-vX.Y.Z` のタグを付け、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## プロジェクトの注意

- ビルド工程はなく、実行時依存もありません。サイトはプレーンなHTML/CSS/JavaScriptです。イシューで別途決めない限り、そのまま保ってください。
- localStorageのキー（`otoya-settings-v1`、`otoya-theme`）や保存されるJSONの形を変更しないでください。既存ユーザーの設定が読み込め続けなければなりません。
- 秘密をコミットしないでください。ローカルのVercel状態（`.vercel/`、`.env.local`）はgitignoreされています。
