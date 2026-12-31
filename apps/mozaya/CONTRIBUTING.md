# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/mozaya` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/<issue-number>-<slug>` とします（例: `feat/12-region-lock`、`fix/9-blur-radius`、`docs/3-readme`）。
3. **実装してテストする。** プロジェクトのチェックをローカルで実行し、すべて通過しなければなりません。
   - `npm test` — 画像処理コアロジックの単体テスト（Nodeのみ、インストールする依存なし）。
   - すべての `.js` ファイルへの `node --check`（CIはツリー全体に対してこれを行います）。
   - Windowsアプリの場合: `windows/build.sh`（Windowsでは `windows/build.bat`）で `windows/dist/Mozaya.exe` を生成し、`windows/tests/run-tests.sh` も通過しなければなりません。
4. **プルリクエストを開く。** PRテンプレートを埋め、`Closes #<number>` でイシューとリンクしてください。
5. **「Rebase and merge」でマージ**して `main` の履歴を直線に保ち、その後ブランチを削除してください。

## コミットメッセージ

コミットメッセージは **英語の件名によるConventional Commits** を使います。

```
feat: add region reordering
fix: clamp drag coordinates to the image bounds
docs: update documentation for v1.1.1
```

使用する型: `feat`、`fix`、`docs`、`test`、`chore`、`refactor`。

## リリース

リリースは `main` から切り出します。バージョンを上げ、`mozaya-vX.Y.Z` のタグを付け、プロジェクト側で別途定めがない限り、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## 注意

- 秘密をコミットしないでください。設定は `.env` に入れます（あれば `.env.example` を参照）。`.env` はgitignoreされています。
- Webアプリへ読み込まれた画像は、ブラウザの外へ出ることはありません。ユーザーの画像を端末の外へアップロード、送信、保存する機能を追加しないでください。
