// ============================================================
// 🔐 ATLAS 代理の上流設定
// 上流の基底URL、サーバー側トークンの取得、マスターデータセットの
// 一覧とキャッシュ方針、JSON中継の共通部品を、代理Functions全体で
// 共有する。
// ============================================================

const DEFAULT_UPSTREAM_BASE = "https://a2s.taildf0a89.ts.net";
function getUpstreamBase(env = process.env) {
  const configured = env?.A2S_UPSTREAM_BASE;
  if (typeof configured !== "string" || configured.length === 0) return DEFAULT_UPSTREAM_BASE;
  try {
    const url = new URL(configured);
    if (url.protocol !== "https:") return DEFAULT_UPSTREAM_BASE;
    return url.origin;
  } catch {
    return DEFAULT_UPSTREAM_BASE;
  }
}
const UPSTREAM_BASE = getUpstreamBase();
const MASTER_DATASETS = [
  "stations",
  "station-prefs",
  "tsunami-stations",
  "tsunami-zones",
  "coastline",
  "eew-polygons",
  "volcanoes",
  "rivers",
  "amedas",
  "forecast-compare",
];
function isMasterDataset(name) {
  return MASTER_DATASETS.includes(name);
}
const MASTER_CACHE_CONTROL = "public, s-maxage=3600, stale-while-revalidate=86400";
// ------------------------------------------------------------
// forecast-compare はハブが30分周期で更新する実行時データのため、
// 長い共有キャッシュでは古く見える。短いキャッシュで中継する。
// ------------------------------------------------------------
const FORECAST_COMPARE_CACHE_CONTROL =
  "public, max-age=300, s-maxage=300, stale-while-revalidate=300";
function getToken(env = process.env) {
  const t = env?.A2S_TOKEN;
  return typeof t === "string" && t.length > 0 ? t : null;
}
function jsonError(status, error) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
async function relayJson(req, upstreamPath, cacheControl) {
  if (req.method !== "GET") {
    return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET" } });
  }
  const token = getToken();
  if (!token) {
    return jsonError(500, "a2s_proxy_not_configured");
  }
  let upstream;
  try {
    upstream = await fetch(`${getUpstreamBase()}${upstreamPath}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return jsonError(502, "a2s_upstream_unavailable");
  }
  // ------------------------------------------------------
  // ストリーミング転送
  // 河川の全量シードのように応答が数MBを超える場合、本文を
  // 文字列化して返すと関数の応答サイズ上限に当たる。上流の
  // ストリームをそのまま流し、上限を避ける。
  // ------------------------------------------------------
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": upstream.ok ? cacheControl : "no-store",
    },
  });
}
export {
  FORECAST_COMPARE_CACHE_CONTROL,
  MASTER_CACHE_CONTROL,
  MASTER_DATASETS,
  UPSTREAM_BASE,
  getToken,
  getUpstreamBase,
  isMasterDataset,
  jsonError,
  relayJson,
};
