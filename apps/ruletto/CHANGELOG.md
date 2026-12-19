# 📜 更新履歴

更新履歴はこのファイルに記録します。

## v2.0.0（2026-12-09）

### 変更

- HTML/CSS/JS の基礎を再設計（sabasute v3.1.0 方式）。HTML はセマンティック構造（header/nav/main/section/footer、skip link、見出し階層、aria-labelledby）へ書き直し、CSS は style.css をデザイントークン→ベース→レイアウト→コンポーネントの層構成で再編した。配色・雰囲気は従来どおり維持。
- 見出し・ボタンの絵文字を廃止し、テーマ切り替えは SVG アイコン化。フッターはブランド＋説明＋ナビ構成に統一。
- 主ボタン（回す）のグラデーションを濃色化し、白文字とのコントラスト 4.5:1 以上を確保。その他の文字色も両テーマで 4.5:1 以上を確認。
- Service Worker のキャッシュ名を ruletto-v2 に更新。

- コード整形の基準として `.editorconfig` と `.prettierrc.json`（インデント2・二重引用符・セミコロン・LF・末尾改行）を追加し、Web コード一式（HTML/CSS/JS/JSON）に Prettier を適用した（`lib/` の同梱ライブラリと `windows/` は対象外）。整形は見た目のみで、ロジック・文言は不変。
- ディレクトリ構造は sabasute と同じ型（ルートに index.html / style.css / app.js / sw.js / manifest.webmanifest、純粋ロジックは js/、アイコンは icons/、テストは test(s)/、Windows 版は windows/）で両サイトとも既に統一済みのため、資産の移設は行わなかった。公開URLと Service Worker のキャッシュ参照を変えないための判断。

### 維持

- 当選判定・回転アニメーション・プリセット・共有リンク形式・自動保存（localStorage `ruletto-data`）・履歴・印刷仕様・テーマ保存キー `ruletto-theme`・PWA 要素（manifest、sw.js、icons）はすべて従来どおり。

## v1.0.0（2026-11-28）

### 追加

- 単体テスト（`tests/`、node --test）を追加。当選判定・ラベル段階・共有リンク符号化・保存データ変換を固定。
- Issue / PR テンプレートと CONTRIBUTING.md を追加し、統一開発フロー（Issue → ブランチ → PR → CI → Rebase and merge）を採用。

### 変更

- リポジトリをゼロから再作成（同名で作り直し）。機能・挙動・保存形式（localStorage `ruletto-data`）・共有リンク形式は従来どおり。
- 純粋な計算を `js/wheel-core.js` に分離（ブラウザ挙動は不変）。
- バージョン表記を日付管理から 1.0.0 にリセット。Service Worker のキャッシュ名は ruletto-v1。
- Windows 版 exe を GitHub Release に添付する運用をやめ、各自ビルド（`windows/build.bat` / `build.sh`）に変更。
