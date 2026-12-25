# デプロイ手順

[English](deployment.md) | [日本語](deployment.ja.md)

## Vercelプロジェクト設定

各アプリは個別のVercelプロジェクトとしてデプロイします。

- Gitリポジトリ: `mabu-works/web`
- Production Branch: `main`
- Root Directory: `apps/<name>`
- Framework Preset: Other
- Build Command / Output Directory: 原則として未設定
- ドメインと環境変数: プロジェクト側で維持

`apps/<name>/vercel.json` の `ignoreCommand` が、対象アプリと共有スクリプトに変更がないpushではビルドを省略します。

## 環境変数

- `bosai`: `A2S_TOKEN` が必須です。必要に応じて `A2S_UPSTREAM_BASE` で上流URLを変更できます。
- `densha`、`sabasute`: 必須の環境変数はありません。

秘密情報はリポジトリへ書かず、Vercelプロジェクトの環境変数へ設定します。

## デプロイ後確認

1. トップページ、CSS、JavaScript、アイコン、manifest、Service Workerが200を返す
2. `bosai` は `/api/a2s/status`、`densha` は `/api/overview`、`sabasute` は `/api/web-status` が応答する
3. セキュリティヘッダーと `/sw.js` のキャッシュヘッダーが付いている
4. 無関係なアプリだけを変更したpushで、対象外プロジェクトのビルドが省略される
5. PWAのインストール、オフライン表示、既存のlocalStorageデータが壊れていない

## ロールバック

問題が出た場合は、VercelのDeploymentsから直前の正常なProduction Deploymentへ戻します。コード側の修正が必要な場合は、対象アプリだけを直して再デプロイします。
