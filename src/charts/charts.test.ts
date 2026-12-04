import { afterEach, describe, expect, it } from "vitest";
import { niceTicks, niceStep, timeTicks, linearScale, nearestIndex } from "./scale.js";
import { axisFormatter, formatValue, timeTickFormatter } from "./format.js";

describe("number formats with the fraction digits of the app", () => {
  it("do not throw when the minimum of the app is above the digits of the ticks or of the default", () => {
    const pct = axisFormatter("en", [0, 0.02, 0.04], { style: "percent", minimumFractionDigits: 1 });
    expect(pct(0.02)).toBe("2%");
    const compact = axisFormatter("en", [0, 20_000, 40_000], { minimumFractionDigits: 2 });
    expect(compact(20_000)).toBe("20K");
    expect(formatValue("en", 1.5, { minimumFractionDigits: 3 })).toBe("1.500");
  });
});
import { chartT } from "./i18n.js";
import { CHART_PALETTE, adoptChartTokens } from "./chart-tokens.js";
import { barPath, measureText } from "./frame.js";
import "../components/bk-chart-line.js";
import type { BkChartLine } from "../components/bk-chart-line.js";
import interUrl from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import { binValues } from "../components/bk-chart-histogram.js";
import { registerTranslations, type MessageKey } from "../i18n.js";

afterEach(() => document.querySelectorAll("[data-theme]").forEach((n) => n.remove()));

describe("scales and ticks", () => {
  it("picks round steps", () => {
    expect(niceStep(100, 5)).toBe(20);
    expect(niceStep(1, 4)).toBe(0.25);
    expect(niceStep(7300, 5)).toBe(2000);
  });

  it("covers the data with round ticks and a zero baseline", () => {
    expect(niceTicks(0, 1610, 4).ticks).toEqual([0, 500, 1000, 1500, 2000]);
    expect(niceTicks(12, 87, 5).ticks).toEqual([0, 20, 40, 60, 80, 100]);
    const neg = niceTicks(-90, 160, 5);
    expect(neg.ticks[0]).toBeLessThanOrEqual(-90);
    expect(neg.ticks).toContain(0);
    expect(niceTicks(0.1, 0.3, 4).ticks).toEqual([0, 0.1, 0.2, 0.3]); // no float noise
    expect(niceTicks(40, 60, 4, false).ticks[0]).toBe(40);
    expect(niceTicks(5, 5).ticks).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("maps and inverts linearly; finds the nearest index", () => {
    const s = linearScale([0, 100], [200, 0]);
    expect(s(25)).toBe(150);
    expect(s.invert(150)).toBe(25);
    expect(nearestIndex([0, 10, 20, 30], 14)).toBe(1);
    expect(nearestIndex([0, 10, 20, 30], 99)).toBe(3);
  });

  it("puts time ticks on calendar boundaries", () => {
    const start = new Date(2026, 8, 1).getTime(), end = new Date(2026, 9, 31).getTime();
    const { ticks, unit } = timeTicks(start, end, 7);
    expect(unit).toBe("week");
    for (const t of ticks) expect(new Date(t).getDay()).toBe(1); // Mondays
    const months = timeTicks(new Date(2026, 0, 15).getTime(), new Date(2027, 2, 1).getTime(), 5);
    expect(months.unit).toBe("month");
    for (const t of months.ticks) expect(new Date(t).getDate()).toBe(1);
  });

  it("formats an axis in full under 10,000 and compact from there", () => {
    expect([0, 1000, 2000].map(axisFormatter("en", [0, 1000, 2000]))).toEqual(["0", "1,000", "2,000"]);
    expect([0, 10000, 20000].map(axisFormatter("en", [0, 10000, 20000]))).toEqual(["0", "10K", "20K"]);
    expect(axisFormatter("de", [0, 1000, 2000])(2000)).toBe("2.000");
    expect(axisFormatter("en", [0, 0.25, 0.5], { style: "percent" })(0.25)).toBe("25%");
    expect(axisFormatter("en", [0, 0.5, 1])(0.5)).toBe("0.5");
  });

  it("never prints an ambiguous month tick", () => {
    const f = timeTickFormatter("en", "month");
    expect(f(new Date(2026, 8, 1).getTime(), 0)).toBe("Sep 2026");
    expect(f(new Date(2026, 9, 1).getTime(), 1)).toBe("Oct");
    expect(f(new Date(2027, 0, 1).getTime(), 4)).toBe("Jan 2027");
  });

  it("draws a bar with a rounded data end and a square baseline", () => {
    expect(barPath(0, 0, 20, 100, 4, "top")).toBe("M0,100V4Q0,0 4,0H16Q20,0 20,4V100Z");
    expect(barPath(0, 0, 20, 2, 4, "top")).toContain("V2"); // radius clamped to the height
    expect(barPath(0, 0, 0, 10, 4, "top")).toBe("");
  });

  it("bins values on round edges", () => {
    const bins = binValues([1, 2, 2, 3, 9, 10], 5);
    expect(bins.map((b) => b.from)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(bins.reduce((a, b) => a + b.count, 0)).toBe(6);
    expect(bins[bins.length - 1].count).toBe(1); // 10 lands in the last bin
    expect(binValues([])).toEqual([]);
  });
});

describe("chart texts and tokens", () => {
  it("translates with the local fallback and honours registered overrides", () => {
    expect(chartT("en", "chartShowTable")).toBe("Show as table");
    expect(chartT("de-AT", "chartShowTable")).toBe("Als Tabelle anzeigen");
    expect(chartT("fr", "chartTotal")).toBe("Total");
    expect(chartT("en", "chartSummary", { label: "X", min: 1, max: 9, last: 4 })).toBe("X: minimum 1, maximum 9, last 4");
    registerTranslations("fr", { chartTotal: "Somme" } as unknown as Partial<Record<MessageKey, string>>);
    expect(chartT("fr", "chartTotal")).toBe("Somme");
  });

  it("adopts the chart tokens once as a constructed sheet, light and dark resolve to the palette", () => {
    adoptChartTokens();
    adoptChartTokens();
    // No <style> element: a strict Content Security Policy blocks it.
    expect(document.querySelectorAll("style[data-bk-chart-tokens]").length).toBe(0);
    const sheets = document.adoptedStyleSheets.filter((s) => [...s.cssRules].some((r) => r.cssText.includes("--bk-chart-1:")));
    expect(sheets.length).toBe(1);
    const probe = (theme: string) => {
      const el = document.createElement("div");
      el.setAttribute("data-theme", theme);
      el.style.color = "var(--bk-chart-1)";
      document.body.append(el);
      return getComputedStyle(el).color;
    };
    const hex = (h: string) => `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ")})`;
    expect(probe("light")).toBe(hex(CHART_PALETTE[0].light));
    expect(probe("dark")).toBe(hex(CHART_PALETTE[0].dark));
  });
});

describe("text measuring", () => {
  it("measures again once a font has loaded, not with the fallback font it saw before", async () => {
    const face = new FontFace("BkMeasureTest", `url(${interUrl})`);
    document.fonts.add(face);
    const text = "Revenue per month";
    const before = measureText(text, 16, "BkMeasureTest, monospace");
    await face.load();
    const after = measureText(text, 16, "BkMeasureTest, monospace");
    document.fonts.delete(face);
    expect(after).not.toBe(before);
    expect(after).toBeLessThan(before);
  });

  it("lays a chart out again when fonts finish loading", async () => {
    const chart = document.createElement("bk-chart-line") as BkChartLine;
    document.body.append(chart);
    await chart.updateComplete;
    let updates = 0;
    const update = chart.requestUpdate.bind(chart);
    chart.requestUpdate = ((...args: Parameters<typeof update>) => { updates++; return update(...args); }) as typeof chart.requestUpdate;
    document.fonts.dispatchEvent(new Event("loadingdone"));
    expect(updates).toBe(1);
    chart.remove();
    document.fonts.dispatchEvent(new Event("loadingdone"));
    expect(updates).toBe(1);
  });
});

describe("Brush", () => {
  it("selects by drag, by two clicks and by keys with one result", async () => {
    const { Brush } = await import("./brush.js");
    const got: [number, number][] = [];
    const b = new Brush((a, z) => got.push([a, z]));
    b.pointerDown(2); b.pointerMove(5); b.pointerUp(5);
    b.pointerDown(7); b.pointerUp(7); // start
    expect(b.span).toEqual([7, 7]);
    b.pointerMove(4);
    b.pointerDown(4); b.pointerUp(4); // end
    b.extend(1, 2); b.extend(1, 3); b.commit(3);
    expect(got).toEqual([[2, 5], [4, 7], [1, 3]]);
  });

  it("ignores a one-point selection and cancels", async () => {
    const { Brush } = await import("./brush.js");
    const got: unknown[] = [];
    const b = new Brush((a, z) => got.push([a, z]));
    b.pointerDown(3); b.pointerUp(3); b.pointerDown(3); b.pointerUp(3);
    expect(got).toEqual([]);
    b.extend(1, 2);
    expect(b.cancel()).toBe(true);
    expect(b.cancel()).toBe(false);
    expect(b.span).toBeNull();
  });
});
