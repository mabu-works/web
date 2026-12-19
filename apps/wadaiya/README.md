# 話題ガチャ

> 公開URL: https://wadaiya.vercel.app  
> このアプリは [mabu-works/web](https://github.com/mabu-works/web) の `apps/wadaiya` にあります。ルートからは `npm run test:app -- wadaiya`、このディレクトリでは `npm run dev` / `npm test` / `npm run check` を実行します。

雑談の話題をランダムで引けるガチャ Web アプリ。

| 項目       | 内容                                                                                |
| ---------- | ----------------------------------------------------------------------------------- |
| バージョン | v2.0.1                                                                              |
| 状態       | 公開中                                                                              |
| 稼働先     | [wadaiya.vercel.app](https://wadaiya.vercel.app)                                    |
| 実装       | HTML / CSS / JavaScript（静的サイト、ビルド不要）＋ Windows 版（.NET 8 / WinForms） |
| 更新履歴   | [CHANGELOG.md](CHANGELOG.md)                                                        |

## 📖 概要

Discord Bot「Chat Topic Bot」内蔵の話題109件（7カテゴリ）をそのまま収録した、chat-topic-bot の Web 版です。

## ✨ 機能

- ガチャ抽選（シャッフル演出つき、直前と同じ話題は出ません）
- カテゴリ絞り込み（7カテゴリ＋「すべて」、件数表示つき）
- 統計表示（全話題 / 表示中の話題数 / まだ引いてない / 引いた回数）
- 引いた履歴（セッション内、クリックで再表示、消去可）
- お気に入り（localStorage に保存、この端末のみ）
- 結果のコピーと X シェア
- ダーク / ライトテーマ切り替え（選択を保存）
- PWA 対応（Service Worker でオフラインでも開けます）

## 📝 使い方

1. 「ガチャを回す」を押すと、雑談の話題がランダムで表示されます。
2. カテゴリで絞り込むことができ、引いた話題は履歴に残ります。気に入った話題はお気に入りに登録できます。
3. 結果はコピーや X シェアで共有できます。

## 🪟 Windows 版

`windows/` フォルダに、同じ仕様の Windows アプリ（.NET 8 / WinForms）があります。話題データ全109件・カテゴリ絞り込み・直前と同じ話題を避ける抽選・履歴・お気に入り（ローカルファイルに保存）まで Web 版と同じです。

- ビルド: `windows/build.bat`（Windows）または `windows/build.sh` で `windows/dist/Wadaiya.exe` を生成
- Web 版の X シェアは Windows 版にはありません

## 🧪 テスト

```bash
npm test
```

話題データの完全性（全109件・7カテゴリの件数・重複なし・Windows 版との一致）と、抽選ロジックを検証します。依存パッケージはありません（Node の標準テストランナーを使用）。

## 📋 技術メモ

- ビルド不要の静的サイト。そのまま Vercel にデプロイできる（デプロイは CLI のみ）。
- 外部 API には依存しない。外部フォント・外部リソースも使わない。
- 開発手順は [CONTRIBUTING.md](CONTRIBUTING.md)、設計と判断記録は [DESIGN.md](DESIGN.md) を参照。

## 📁 ファイル構成

| パス                   | 役割                                   |
| ---------------------- | -------------------------------------- |
| `index.html`           | ページ本体                             |
| `topics.js`            | 話題データ（全109件）                  |
| `gacha-core.js`        | 抽選・絞り込み・統計などの純粋ロジック |
| `app.js`               | 画面の動作（DOM とのつなぎ込み）       |
| `style.css`            | スタイル                               |
| `sw.js`                | Service Worker                         |
| `manifest.webmanifest` | PWA マニフェスト                       |
| `icons/`               | アイコン                               |
| `tests/`               | 単体テスト                             |
| `windows/`             | Windows 版（.NET 8 / WinForms）        |
| `vercel.json`          | Vercel の設定                          |
