# 貢献ガイド

[English](CONTRIBUTING.md) | [日本語](CONTRIBUTING.ja.md)

## 作業の流れ

1. Issueを作成し、対象アプリ、目的、完了条件を書きます。
2. `main` から `<type>/<app>-<issue-number>-<slug>` 形式のブランチを作ります。複数アプリにまたがる場合は `<type>/repo-<issue-number>-<slug>` とします。
3. 対象アプリのテストと静的確認を実行します。
4. Pull Requestを作成し、Issueを `Closes #<number>` でリンクします。
5. `main` へはRebase and mergeで取り込み、ブランチを削除します。

## コミットメッセージ

Conventional Commits形式で、対象アプリをscopeに書きます。

```text
feat(amidaya): add result sharing
fix(bosai): keep stream reconnects bounded
docs(repo): update deployment guide
```

## 確認コマンド

```sh
npm run check:app -- amidaya
npm run test:app -- amidaya
```

ルート全体へ影響する変更では `npm run check` と `npm test` を実行します。

## 新しいアプリの追加

既存アプリを手で複製せず、雛形と登録を生成してください。

```sh
npm run new:app -- <name> --title "<表示名>" --description "<日本語の説明>" --description-en "<English description>"
npm run check:app -- <name>
npm run test:app -- <name>
```

その後、Vercelプロジェクト（Root Directoryは `apps/<name>`）を作成して
`vercel-projects.json` へプロジェクトIDを登録し、全体の `npm run check` を実行してください。
雛形生成の考え方は [IT-Tools](https://github.com/CorentinTh/it-tools) を参考にしました
（文章・コード・素材の転用はありません）。

## リリース

アプリ単位で版を上げる場合は、対象アプリの `package.json` と `CHANGELOG.md` を更新します。GitタグとGitHub Releaseを使う場合は、衝突を避けるため `<app>-vX.Y.Z` 形式にします。Windows版の実行ファイルは、対象アプリのビルド手順で生成します。

## 注意

- 秘密情報をコミットしないでください。設定は `.env` またはデプロイ先の環境変数へ置きます。
- localStorageのキーや保存形式を変える場合は、既存データを移行できるようにしてください。
- Service Workerのキャッシュ対象を変える場合は、キャッシュ名の更新要否を確認してください。

## イシューとプルリクエスト

- イシューは小さい話題ごとに一つ作成してください。大きな作業は
  小さい話題へ分けてイシューを切り、親イシューには子イシューへの
  リンクと全体像だけを残してください。
- 作業の節目ごとに、進捗・判断と理由・検証結果・残件をメモとして
  イシューへコメントでまとめて追加してください。イシューを閉じる前に
  結果（コミット、テスト・CI、未確認事項）をコメントし、イシューだけ
  読めば経緯が追える形にしてください。
- イシューテンプレート（バグ報告 / 機能要望 / 作業）を使ってください。
  ラベルは種類 `bug` / `enhancement` / `task` / `documentation`、
  優先度 `priority: high` / `priority: low`、
  状態 `blocked` / `needs decision` です。
- Pull Request は小さく、1イシューの範囲に絞り、`Closes #<番号>` で
  イシューと連携してください。検証結果を書き、CI が緑のときだけ
  マージしてください。
- コミットメッセージは英語の
  [Conventional Commits](https://www.conventionalcommits.org/) 形式で、
  コミットには GPG 署名を付けてください。
- 秘密情報や個人情報をイシュー・Pull Request に書かないでください。
  伏せてから貼ってください。
