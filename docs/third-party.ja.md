# 同梱ライブラリ

[English](third-party.md) | [日本語](third-party.ja.md)

npm依存ではなくファイルとして同梱しているライブラリの一覧です。更新時は版、取得元、ライセンス、SHA-256、対象アプリのテスト結果をあわせて確認します。

| ライブラリ       | 版       | 場所                                  | SHA-256                                                            |
| ---------------- | -------- | ------------------------------------- | ------------------------------------------------------------------ |
| pdf.js           | 3.11.174 | `apps/dokukaki/lib/pdf.min.js`        | `5b5799e6f8c680663207ac5b42ee14eed2a406fa7af48f50c154f0c0b1566946` |
| pdf.js           | 3.11.174 | `apps/dokukaki/lib/pdf.worker.min.js` | `feabdf309770ed24bba31a5467836cdc8cf639c705af27d52b585b041bb8527b` |
| qrcode-generator | 1.4.4    | `apps/qruya/lib/qrcode.js`            | `18ae399f81182bc9de916e9c77b195df20cc58d6f2d55a62b085a299f1bf1780` |

Windows版の `qruya` はNuGetパッケージ `QRCoder` 1.6.0を使います。DependabotのNuGet更新対象です。
