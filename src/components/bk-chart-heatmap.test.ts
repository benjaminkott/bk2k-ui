import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-heatmap.js";
import type { BkChartHeatmap } from "./bk-chart-heatmap.js";
import { mount, press, until } from "../charts/test-utils.js";

const days = ["Mon", "Tue", "Wed"];
const data = days.flatMap((day, d) => [0, 6, 12, 18].map((hour, h) => ({ day, hour: `${hour}h`, load: d === 2 && h === 3 ? null : (d + 1) * (h + 1) * 10 })));

async function chart(attrs = "") {
  const table = attrs.includes("table");
  attrs = attrs.replace("table", "").trim();
  const el = await mount<BkChartHeatmap>(`<bk-chart-heatmap heading="Load" x="hour" y="day" value="load" ${attrs}></bk-chart-heatmap>`, "bk-chart-heatmap", (e) => { e.data = data; });
  await until(() => el.shadowRoot!.querySelector("rect.cell"));
  if (table) { el.table = true; await el.updateComplete; }
  return el;
}
const cells = (el: Element) => [...el.shadowRoot!.querySelectorAll<SVGElement>("rect.cell")];

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-heatmap", () => {
  it("draws one cell per row, five ramp steps, an empty cell for missing data and a legend", async () => {
    const el = await chart();
    expect(cells(el).length).toBe(12);
    const levels = new Set(cells(el).map((c) => c.getAttribute("data-level")).filter(Boolean));
    expect(levels.has("0") && levels.has("4")).toBe(true);
    expect(cells(el).filter((c) => c.classList.contains("empty")).length).toBe(1);
    expect(el.shadowRoot!.querySelector(".ramp")!.textContent).toContain("Less");
    expect(cells(el)[0].getAttribute("aria-label")).toBe("0h, Mon: 10");
  });

  it("moves between cells like a grid with one tab stop and shows a tooltip", async () => {
    const el = await chart();
    expect(cells(el).filter((c) => c.tabIndex === 0).length).toBe(1);
    cells(el)[0].focus();
    await el.updateComplete;
    const svg = el.shadowRoot!.querySelector("svg")!;
    press(svg, "ArrowRight");
    await until(() => cells(el)[1].matches(":focus"));
    press(svg, "ArrowDown");
    await until(() => cells(el)[5].matches(":focus"));
    press(svg, "End");
    await until(() => cells(el)[7].matches(":focus"));
    expect(el.shadowRoot!.querySelector(".tip")!.textContent).toContain("Value");
    press(svg, "Escape");
    await el.updateComplete;
    expect((el.shadowRoot!.querySelector(".tip") as HTMLElement).matches(":popover-open")).toBe(false);
  });

  it("has a matrix table and a summary naming the extremes", async () => {
    const el = await chart("table");
    expect([...el.shadowRoot!.querySelectorAll("table.data thead th")].map((t) => t.textContent)).toEqual(["Category", "0h", "6h", "12h", "18h"]);
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toContain("Highest: 90 (12h, Wed)");
  });

  it("keeps the direction of the arrows in a right-to-left page: the chart draws from left to right", async () => {
    document.documentElement.dir = "rtl";
    try {
      const el = await chart();
      cells(el)[0].focus();
      await el.updateComplete;
      press(el.shadowRoot!.querySelector("svg")!, "ArrowRight");
      await until(() => cells(el)[1].matches(":focus"));
      expect(cells(el)[1].getBoundingClientRect().left).toBeGreaterThan(cells(el)[0].getBoundingClientRect().left);
    } finally {
      document.documentElement.dir = "";
    }
  });
});
