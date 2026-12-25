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

## 依存関係の更新

- 直接依存は `package.json` で版を固定し、解決結果全体は
  `package-lock.json`（ルートと `apps/bosai`。他のアプリはnpm依存なし）で固定します。導入は宣言とロックの不一致で
  失敗する `npm ci` を使い、確認目的で素の `npm install` は
  使わないでください。
- 更新は Dependabot の PR（週次、minor/patch はグループ化、major は
  個別、GitHub Actions・NuGet も対象）で提案されます。ロックを読む依存監査
  （`npm audit --package-lock-only --audit-level=low`）を含む CI が
  緑のものだけ取り込んでください。major 更新は影響範囲を確認して
  から取り込んでください。
- 手で上げる場合は `package.json` と `package-lock.json` を同じ変更で
  更新し（例: `npm install <名前>@<版>`）、`npm ci`・上記監査・
  テストを通してください。片方だけの更新は CI の `npm ci` で
  止まります。
- 監査の除外は、修正版が無い場合だけ理由と確認日を添えて1件ずつ
  入れてください。修正版が出たら除外を外して版を上げてください。
- 戻す場合は、更新コミットを revert するだけで宣言とロックが一緒に
  戻ります。ロックだけ・宣言だけを戻さないでください。
