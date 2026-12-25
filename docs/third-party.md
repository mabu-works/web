# Bundled Libraries

[English](third-party.md) | [日本語](third-party.ja.md)

Libraries bundled as files rather than npm dependencies. When updating, check the version, source, license, SHA-256, and the target app's test results together.

| Library          | Version  | Location                              | SHA-256                                                            |
| ---------------- | -------- | ------------------------------------- | ------------------------------------------------------------------ |
| pdf.js           | 3.11.174 | `apps/dokukaki/lib/pdf.min.js`        | `5b5799e6f8c680663207ac5b42ee14eed2a406fa7af48f50c154f0c0b1566946` |
| pdf.js           | 3.11.174 | `apps/dokukaki/lib/pdf.worker.min.js` | `feabdf309770ed24bba31a5467836cdc8cf639c705af27d52b585b041bb8527b` |
| qrcode-generator | 1.4.4    | `apps/qruya/lib/qrcode.js`            | `18ae399f81182bc9de916e9c77b195df20cc58d6f2d55a62b085a299f1bf1780` |

The Windows version of `qruya` uses the NuGet package `QRCoder` 1.6.0, which is covered by Dependabot's NuGet updates.
