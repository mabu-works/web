// ========================================================
// 📡 ATLAS 代理: ステータスの中継
// Vercel Function の素JS。上流の /v1/status をサーバー側の
// トークンで取得する。
// ========================================================

import { relayJson } from "./_upstream.js";

export async function GET(req) {
  return relayJson(req, "/v1/status", "public, s-maxage=15, stale-while-revalidate=30");
}

// ------------------------------------------------------------
// Vercel Functions の入口
// 素JSの api/ 関数は名前付き GET ではなく、default export の
// fetch ハンドラーとして呼ばれる。名前付き GET はテスト用に残す。
// ------------------------------------------------------------
export default { fetch: GET };
