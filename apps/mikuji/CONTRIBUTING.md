# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/mikuji` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/mikuji-<issue-number>-<slug>` とします（例: `feat/mikuji-12-test-command`、`fix/mikuji-9-summary-resend`）。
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

- Webアプリ: ビルド工程なし。任意の静的ファイルサーバー経由で `index.html` を開いてください。
- 単体テスト: `npm test`（Node組み込みのテストランナー、依存なし）。
- 構文チェック: `npm run check`。
- Windowsアプリ: `windows/build.bat`（Windows）または `windows/build.sh`（このLinux環境）で `windows/dist/Mikuji.exe` を生成します。

## リリース

リリースは `main` から切り出します。バージョンを上げ、`mikuji-vX.Y.Z` のタグを付け、プロジェクト側で別途定めがない限り、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。

## 注意

- 秘密をコミットしないでください。設定は `.env` に入れます（あれば `.env.example` を参照）。`.env` はgitignoreされています。
- おみくじの結果は決定的です（日付＋名前）。ハッシュ、PRNG、重み、選択順のいずれへの変更もすべての結果を変えます。そのような変更は破壊的な仕様変更として扱い、DESIGN.mdとCHANGELOG.mdへ記録してください。
