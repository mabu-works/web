// 🧪 純粋ロジックだけの単体テスト（ブラウザ・ネットワーク不要）。
// 複数の変換が日本時間基準のため、テストでは TZ=Asia/Tokyo に固定する。
export default {
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
  },
};
