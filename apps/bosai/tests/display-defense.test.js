// ====================================================
// 🛡️ 表示防御とシード判定の回帰テスト
// 実画面で見つかった空欄・生コード・生時刻・部分取得の
// 不具合が再発しないことを確認する。
// ====================================================

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { relayJson } from "../api/a2s/_upstream.js";
import {
  a2sFdmaReportToValue,
  a2sQuakeToRecord,
  a2sSeedDiagnostics,
  fetchA2sStatus,
  mergeQuakeRecords,
  parseA2sConfig,
  refreshA2sWaterEvents,
  resetA2sStore,
} from "../js/lib/a2s.js";
import { depthLabel, fmtTime, magnitudeLabel, parseJstTime } from "../js/lib/core.js";
import {
  damAdvisoryItem,
  tideOperatorLabel,
  timeLabel,
  warningTitle,
  weatherInfoCategoryLabel,
  weatherInfoItem,
} from "../js/lib/kind-labels.js";

describe("parseJstTime ISO handling", () => {
  it("interprets Z and offset ISO strings by their offset", () => {
    expect(fmtTime(parseJstTime("2026-12-12T01:00:00.000Z"))).toBe("12/12 10:00");
    expect(fmtTime(parseJstTime("2026-12-12T10:00:00+09:00"))).toBe("12/12 10:00");
    expect(fmtTime(parseJstTime("2026-12-12T10:00:00"))).toBe("12/12 10:00");
    expect(fmtTime(parseJstTime("2026/12/12 10:00:00"))).toBe("12/12 10:00");
    expect(fmtTime(parseJstTime("2026-12-12"))).toBe("12/12 00:00");
  });
  it("formats raw embedded times as JST", () => {
    expect(timeLabel("2026-12-12T01:30:00.000Z")).toBe("12/12 10:30");
    expect(timeLabel("")).toBe("");
  });
});

describe("depth and magnitude labels", () => {
  it("rounds depth to whole kilometres", () => {
    expect(depthLabel(10.4)).toBe("約10km");
    expect(depthLabel(10.6)).toBe("約11km");
    expect(depthLabel(0.4)).toBe("ごく浅い");
  });
  it("fixes magnitude to one decimal place", () => {
    expect(magnitudeLabel(5)).toBe("5.0");
    expect(magnitudeLabel(5.14)).toBe("5.1");
    expect(magnitudeLabel(null)).toBeNull();
  });
});

describe("display fallbacks", () => {
  it("keeps a dam heading when the dam name is blank", () => {
    const item = damAdvisoryItem({
      key: "dam:1",
      name: "",
      riverName: "利根川",
      systemName: "",
      storageRate: null,
      storageLevel: null,
      inflow: null,
      outflow: null,
      discharging: true,
      observedAt: "2026-12-12T01:00:00.000Z",
    });
    expect(item.title).toBe("名称不明のダム（利根川） 放流中");
    expect(item.meta).toContain("観測時刻: 12/12 10:00");
  });
  it("fills a blank tide operator column", () => {
    expect(tideOperatorLabel({ operatorName: "", operatorType: "jcg" })).toBe("海上保安庁");
    expect(tideOperatorLabel({ operatorName: "", operatorType: "unknown-code" })).toBe("―");
    expect(tideOperatorLabel({ operatorName: "港湾局", operatorType: "" })).toBe("港湾局");
  });
  it("drops a duplicated warning area name", () => {
    expect(warningTitle({ prefName: "東京都", areaName: "東京都" })).toBe("東京都");
    expect(warningTitle({ prefName: "東京都", areaName: "伊豆諸島" })).toBe("東京都 伊豆諸島");
  });
  it("translates weather-info category codes", () => {
    expect(weatherInfoCategoryLabel("heavy-rain")).toBe("大雨");
    expect(weatherInfoCategoryLabel("大雨")).toBe("大雨");
    expect(weatherInfoCategoryLabel("some-new-code")).toBe("気象情報");
    const item = weatherInfoItem({
      key: "weather-info:1",
      title: "大雨に関する気象情報",
      category: "heavy-rain",
      areas: [],
      office: "",
      reportDatetime: "2026-12-12T01:00:00.000Z",
      headline: "",
      text: "",
    });
    expect(item.meta).toContain("分類: 大雨");
    expect(item.meta).toContain("発表日時: 12/12 10:00");
  });
});

describe("quake and fdma placeholders", () => {
  const quake = (over = {}) => ({
    kind: "quake",
    key: "quake:1",
    time: "2026/12/12 10:00:00",
    issueType: "ScalePrompt",
    hypocenter: "震源・震度情報",
    magnitude: 5,
    depthKm: 10,
    maxScale: 40,
    points: [],
    prefScales: [],
    ...over,
  });
  it("treats the telegram name as an unnamed hypocenter", () => {
    expect(a2sQuakeToRecord(quake()).hypocenter).toBeNull();
    const merged = mergeQuakeRecords([
      a2sQuakeToRecord(quake()),
      a2sQuakeToRecord(quake({ key: "quake:2", issueType: "DetailScale", hypocenter: "宮城県沖" })),
    ]);
    expect(merged[0].hypocenter).toBe("宮城県沖");
  });
  it("falls back to a total label when the total name is blank", () => {
    const value = a2sFdmaReportToValue({
      kind: "fdma-report",
      key: "fdma:1",
      stem: "stem",
      title: "被害報",
      reportNo: 1,
      publishedAt: "2026-12-12T10:00:00+09:00",
      damage: { prefectures: [], total: { name: "", humanTotal: 1 } },
      evacuation: { prefectures: [], total: { name: "  ", instructionPersons: 2 } },
      hq: [],
    });
    expect(value.damageTotal.name).toBe("合計");
    expect(value.evacuationTotal.name).toBe("合計");
  });
});

describe("relayJson streaming", () => {
  const realFetch = globalThis.fetch;
  beforeEach(() => {
    process.env.A2S_TOKEN = "test-token";
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
    delete process.env.A2S_TOKEN;
    vi.restoreAllMocks();
  });
  it("passes the upstream body stream through in chunks", async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode('{"events":['));
        controller.enqueue(encoder.encode("1,2,3]}"));
        controller.close();
      },
    });
    globalThis.fetch = vi.fn(async () => new Response(stream, { status: 200 }));
    const res = await relayJson(
      new Request("http://localhost/api/a2s/events"),
      "/v1/events",
      "no-store",
    );
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('{"events":[1,2,3]}');
  });
});

describe("water seed completeness", () => {
  const realFetch = globalThis.fetch;
  const riverEvent = (code) => ({
    kind: "river",
    key: `river:${code}`,
    stationCode: code,
    stationName: "観測点",
    riverName: "河川",
    levelState: "平常",
    stateSeverity: 0,
    observedAt: "2026-12-12T10:00:00+09:00",
    updatedAt: "2026-12-12T01:00:00.000Z",
  });
  beforeEach(() => resetA2sStore());
  afterEach(() => {
    globalThis.fetch = realFetch;
  });
  it("retries at seed size until the held count reaches the status count", async () => {
    const urls = [];
    let riverEvents = [riverEvent("1"), { kind: "river", key: "river:bad" }];
    globalThis.fetch = async (url) => {
      const u = String(url);
      urls.push(u);
      if (u.endsWith("/status")) return { ok: true, json: async () => ({ counts: { river: 3 } }) };
      if (u.includes("kind=river"))
        return { ok: true, json: async () => ({ events: riverEvents }) };
      return { ok: true, json: async () => ({ events: [] }) };
    };
    const config = parseA2sConfig("/api/a2s");
    await fetchA2sStatus(config);
    await refreshA2sWaterEvents(config);
    expect(a2sSeedDiagnostics().river).toEqual({ received: 2, invalid: 1, held: 1, expected: 3 });
    urls.length = 0;
    riverEvents = [riverEvent("1"), riverEvent("2"), riverEvent("3")];
    await refreshA2sWaterEvents(config);
    expect(urls.some((u) => u.includes("kind=river") && u.includes("limit=20000"))).toBe(true);
    urls.length = 0;
    await refreshA2sWaterEvents(config);
    expect(urls.some((u) => u.includes("kind=river") && u.includes("limit=1000"))).toBe(true);
    expect(urls.some((u) => u.includes("limit=20000"))).toBe(false);
  });
});
