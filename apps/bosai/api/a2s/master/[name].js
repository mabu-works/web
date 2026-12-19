// ============================================================
// 🗂️ ATLAS 代理: マスターデータの中継
// Vercel Function の素JS。観測点、予報区、ポリゴン等のマスター
// データは ATLAS が集約し、ブラウザはこの同一オリジンの窓口からのみ
// 取得する。マスターはめったに変わらないため、共有CDNキャッシュを
// 長くし（s-maxage=3600、stale-while-revalidate=86400）、上流への
// リクエストを抑える。中継するのは ATLAS の契約にあるデータセット名
// （api/a2s/_upstream.js の MASTER_DATASETS）だけで、それ以外は
// 上流へ問い合わせずにその場で 404 を返す。
// ============================================================

import {
  FORECAST_COMPARE_CACHE_CONTROL,
  isMasterDataset,
  jsonError,
  MASTER_CACHE_CONTROL,
  relayJson,
} from "../_upstream.js";

export async function GET(req, ctx) {
  let name = null;
  if (ctx && ctx.params) {
    const p = await ctx.params;
    if (p && typeof p.name === "string") name = p.name;
  }
  if (!name) {
    const parts = new URL(req.url).pathname.split("/").filter(Boolean);
    name = parts[parts.length - 1] ?? "";
  }
  if (!isMasterDataset(name)) {
    return jsonError(404, "unknown_master_dataset");
  }
  const cacheControl =
    name === "forecast-compare" ? FORECAST_COMPARE_CACHE_CONTROL : MASTER_CACHE_CONTROL;
  return relayJson(req, `/v1/master/${name}`, cacheControl);
}

// ------------------------------------------------------------
// Vercel Functions の入口
// 素JSの api/ 関数は名前付き GET ではなく、default export の
// fetch ハンドラーとして呼ばれる。名前付き GET はテスト用に残す。
// ------------------------------------------------------------
export default { fetch: GET };
