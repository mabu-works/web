# コントリビューション

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

このアプリは `mabu-works/web` モノレポの `apps/rimoya` にあります。共通の流れはルートの `CONTRIBUTING.md` を参照してください。

## 開発の流れ

1. **まずイシューを開く。** すべての変更はイシューから始めます（イシューテンプレートを使用）。目的、予定する作業、完了の定義を書いてください。
2. **`main` からブランチを作成**し、名前は `<type>/rimoya-<issue-number>-<slug>` とします（例: `feat/rimoya-12-test-command`、`fix/rimoya-9-summary-resend`）。
3. **実装してテストする。** 以下のチェックをローカルで実行し、すべて通過しなければなりません。
4. **プルリクエストを開く。** PRテンプレートを埋め、`Closes #<number>` でイシューとリンクしてください。
5. **「Rebase and merge」でマージ**して `main` の履歴を直線に保ち、その後ブランチを削除してください。

## このリポジトリのチェック

- Web（共有プロトコルコアの単体テスト）: `node --test tests/*.test.js`（Node 22+、インストールする依存なし）
- Windows入力エージェント（ビルド）: Windowsでは `agent/build.bat`、またはメンテナーのLinux VMでは `agent/build.sh`。ビルドされた `RimoyaAgent.exe` は `agent/dist/` に入り、コミットされることはありません。

## コミットメッセージ

コミットメッセージは **英語の件名によるConventional Commits** を使います。

```
feat: add master data counts display
fix: persist the posted date to stop re-sending after restarts
docs: update documentation for v1.1.1
```

使用する型: `feat`、`fix`、`docs`、`test`、`chore`、`refactor`。

## リリース

リリースは `main` から切り出します。バージョンを上げ、`rimoya-vX.Y.Z` のタグを付け、ノートのみのGitHub Releaseを公開します（バイナリは添付しません）。特に `RimoyaAgent.exe` はメンテナーがローカルでビルドし、リリースには添付しません。

## 注意

- 秘密をコミットしないでください。このプロジェクトにはサーバー側の秘密がありません。共有コードとパスコードは、共有中だけホストページのメモリに存在します。
- セキュリティモデルを弱めないでください。パスコード認証は映像・入力の前に行われ、視聴者接続は一度に1つだけを受け付け、共有は常に対面（attended）で始まります（無人アクセスなし）。
