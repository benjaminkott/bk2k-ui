import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-sparkline.js";
import type { BkChartSparkline } from "./bk-chart-sparkline.js";
import { mount, until } from "../charts/test-utils.js";

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-sparkline", () => {
  it("summarises min, max and last in its accessible name", async () => {
    const el = await mount<BkChartSparkline>(`<bk-chart-sparkline label="Downloads" values="120 480, 300;455"></bk-chart-sparkline>`, "bk-chart-sparkline");
    expect(el.values).toEqual([120, 480, 300, 455]);
    const img = el.shadowRoot!.querySelector("[role=img]")!;
    expect(img.getAttribute("aria-label")).toBe("Downloads: minimum 120, maximum 480, last 455");
    await until(() => el.shadowRoot!.querySelector("path.line"));
  });

  it("always fills under the line with a gradient of its colour", async () => {
    const el = await mount<BkChartSparkline>(`<bk-chart-sparkline values="1 3 2" style="--bk-chart-sparkline-color: rgb(1, 2, 3)"></bk-chart-sparkline>`, "bk-chart-sparkline");
    await until(() => el.shadowRoot!.querySelector("path.area"));
    expect(el.shadowRoot!.querySelector("path.area")!.getAttribute("fill")).toBe("url(#fill)");
    const stops = [...el.shadowRoot!.querySelectorAll("stop")].map((s) => getComputedStyle(s));
    expect(stops.map((s) => s.stopColor)).toEqual(["rgb(1, 2, 3)", "rgb(1, 2, 3)"]);
    expect(Number(stops[0].stopOpacity)).toBeGreaterThan(0);
    expect(stops[1].stopOpacity).toBe("0");
  });

  it("draws one bar per value, and can be decorative", async () => {
    const el = await mount<BkChartSparkline>(`<bk-chart-sparkline variant="bar" decorative values="11800 12100 12480"></bk-chart-sparkline>`, "bk-chart-sparkline");
    await until(() => el.shadowRoot!.querySelector("path.bar"));
    expect(el.shadowRoot!.querySelectorAll("path.bar").length).toBe(3);
    const heights = [...el.shadowRoot!.querySelectorAll("path.bar")].map((b) => (b as SVGPathElement).getBBox().height);
    expect(heights[0]).toBeLessThan(heights[1]); // baseline is the lowest value, not zero
    expect(heights[0]).toBeGreaterThan(0);
    expect(el.shadowRoot!.querySelector("[role=img]")).toBeNull();
    expect(el.shadowRoot!.querySelector(".spark")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("translates the summary", async () => {
    const el = await mount<BkChartSparkline>(`<div lang="de"><bk-chart-sparkline values="1000 2500"></bk-chart-sparkline></div>`, "bk-chart-sparkline");
    expect(el.summary).toBe("Verlauf: Minimum 1.000, Maximum 2.500, zuletzt 2.500");
  });

  it("a fluid sparkline gets narrower again: the drawn width does not set the min-content width", async () => {
    const box = document.createElement("div");
    box.style.cssText = "display: flex; width: 600px";
    box.innerHTML = `<div style="flex: 1 1 0; min-width: min-content"><bk-chart-sparkline></bk-chart-sparkline></div>`;
    document.body.append(box);
    const el = box.querySelector<BkChartSparkline>("bk-chart-sparkline")!;
    el.values = [1, 3, 2, 5, 4];
    await until(() => el.shadowRoot!.querySelector("svg")?.getAttribute("width") === String(Math.round(el.getBoundingClientRect().width)) && el.getBoundingClientRect().width > 500);
    box.style.width = "200px";
    await until(() => el.getBoundingClientRect().width <= 200);
    expect(el.getBoundingClientRect().width).toBeLessThanOrEqual(200);
  });
});

