import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-histogram.js";
import type { BkChartHistogram } from "./bk-chart-histogram.js";
import { mount, until } from "../charts/test-utils.js";

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-histogram", () => {
  it("renders contiguous bars with range labels through bk-chart-bar", async () => {
    const el = await mount<BkChartHistogram>(`<bk-chart-histogram heading="Scores" count-label="Models"></bk-chart-histogram>`, "bk-chart-histogram", (e) => {
      e.bins = [{ from: 0, to: 5, count: 3 }, { from: 5, to: 10, count: 7 }];
    });
    const inner = el.shadowRoot!.querySelector("bk-chart-bar")!;
    await until(() => inner.shadowRoot!.querySelector("path.mark"));
    expect(inner.contiguous).toBe(true);
    const hits = [...inner.shadowRoot!.querySelectorAll(".hit")].map((h) => h.getAttribute("aria-label"));
    expect(hits).toEqual(["0–5, Models: 3", "5–10, Models: 7"]);
    const [a, b] = ([...inner.shadowRoot!.querySelectorAll("path.mark")] as SVGPathElement[]).map((m) => m.getBBox());
    expect(Math.round(b.x - (a.x + a.width))).toBe(2); // only the surface gap between bins
    expect([...inner.shadowRoot!.querySelectorAll(".sr-only > table thead th")].map((t) => t.textContent)).toEqual(["Range", "Models"]);
  });

  it("bins raw values", async () => {
    const el = await mount<BkChartHistogram>(`<bk-chart-histogram bin-count="5"></bk-chart-histogram>`, "bk-chart-histogram", (e) => (e.values = [1, 2, 2, 3, 9, 10]));
    expect(el.effectiveBins.reduce((a, b) => a + b.count, 0)).toBe(6);
  });
});
