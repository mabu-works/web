# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/wadaiya` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/<issue-number>-<slug>` とします（例: `feat/12-topic-filter`、`fix/9-history-count`、`docs/3-readme`）。
3. **実装してテストする。** テストをローカルで実行し、通過しなければなりません。Webアプリにビルド工程はありません（プレーンな静的ファイルです）。
4. **プルリクエストを開く。** PRテンプレートを埋め、`Closes #<number>` でイシューとリンクしてください。
5. **「Rebase and merge」でマージ**して `main` の履歴を直線に保ち、その後ブランチを削除してください。

## コミットメッセージ

コミットメッセージは **英語の件名によるConventional Commits** を使います。

```
feat: add a category filter to the gacha
fix: keep the remaining count in sync after clearing history
docs: update documentation for v1.0.0
```

使用する型: `feat`、`fix`、`docs`、`test`、`chore`、`refactor`。

## テスト

```bash
npm test   # node --test tests/*.test.mjs
```

テストは、お題バンク（7カテゴリー・109件のお題、重複なし、Windowsアプリの組み込みコピーと同期）と抽選ロジックを固定しています。

## リリース

リリースは `main` から切り出します。バージョンを上げ、`wadaiya-vX.Y.Z` のタグを付け、プロジェクト側で別途定めがない限り、ノートのみのGitHub Releaseを公開します。Windowsアプリは文書化された例外で、そのリリースにはビルド済みの `Wadaiya.exe` を添付します（README参照）。

## 注意

- 秘密をコミットしないでください。このプロジェクトには秘密も外部API依存もありません。`.env*` は習慣としてgitignoreされています。
- サイトはCLIからのみVercelへデプロイされます（`vercel deploy --prod`）。`main` へのpushではデプロイされません。
