// ============================================================
// 📡 ATLAS 代理: イベント一覧の中継
// Vercel Function の素JS。ブラウザが見るのはこの同一オリジンの
// 窓口だけで、認証情報は持たない。kind / limit / since を検証して
// 上流の /v1/events へ転送し、リクエストはサーバー側のトークンで
// 認証する。
// ============================================================

import { jsonError, relayJson } from "./_upstream.js";

export async function GET(req) {
  const url = new URL(req.url);
  const params = new URLSearchParams();
  const kind = url.searchParams.get("kind");
  if (kind) {
    if (!/^[a-z][a-z0-9-]{0,63}$/.test(kind)) return jsonError(400, "invalid_kind");
    params.set("kind", kind);
  }
  const limit = url.searchParams.get("limit");
  if (limit) {
    if (!/^\d+$/.test(limit)) return jsonError(400, "invalid_limit");
    const value = Number(limit);
    if (value < 1 || value > 20000) return jsonError(400, "invalid_limit");
    params.set("limit", String(value));
  }
  const since = url.searchParams.get("since");
  if (since) {
    const date = new Date(since);
    if (Number.isNaN(date.getTime())) return jsonError(400, "invalid_since");
    params.set("since", date.toISOString());
  }
  const qs = params.toString();
  return relayJson(
    req,
    `/v1/events${qs ? `?${qs}` : ""}`,
    "public, s-maxage=5, stale-while-revalidate=10",
  );
}

// ------------------------------------------------------------
// Vercel Functions の入口
// 素JSの api/ 関数は名前付き GET ではなく、default export の
// fetch ハンドラーとして呼ばれる。名前付き GET はテスト用に残す。
// ------------------------------------------------------------
export default { fetch: GET };
