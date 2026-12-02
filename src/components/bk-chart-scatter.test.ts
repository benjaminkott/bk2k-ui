import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-scatter.js";
import type { BkChartScatter } from "./bk-chart-scatter.js";
import { mount, press, until } from "../charts/test-utils.js";

const data = [
  { kb: 10, ms: 40, rev: 100, plan: "Free", who: "Alex Rivera" },
  { kb: 40, ms: 80, rev: 400, plan: "Pro", who: "Sam Lee" },
  { kb: 70, ms: 120, rev: 900, plan: "Pro", who: "Kim Park" },
  { kb: 90, ms: 60, rev: 250, plan: "Free", who: "Jo Chen" },
];

async function chart(attrs = "") {
  const table = attrs.includes("table");
  attrs = attrs.replace("table", "").trim();
  const el = await mount<BkChartScatter>(`<bk-chart-scatter heading="Latency" x="kb" y="ms" x-label="KB" y-label="ms" ${attrs}></bk-chart-scatter>`, "bk-chart-scatter", (e) => { e.data = data; });
  await until(() => el.shadowRoot!.querySelector("circle.mark"));
  if (table) { el.table = true; await el.updateComplete; }
  return el;
}
const dots = (el: Element) => [...el.shadowRoot!.querySelectorAll<SVGCircleElement>("circle.mark")];

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-scatter", () => {
  it("draws one dot per row with a name that carries both measures", async () => {
    const el = await chart();
    expect(dots(el).length).toBe(4);
    expect(dots(el)[0].getAttribute("aria-label")).toBe("KB 10, ms 40");
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toContain("4 points. KB from 10 to 90, ms from 40 to 120.");
  });

  it("sizes bubbles by area and colours groups with a legend", async () => {
    const el = await chart(`size="rev" group="plan" name="who"`);
    const at = (i: number) => el.shadowRoot!.querySelector<SVGCircleElement>(`circle.mark[data-i="${i}"]`)!;
    const r = [0, 1, 2, 3].map((i) => Number(at(i).getAttribute("r")));
    expect(Math.max(...r)).toBeGreaterThan(Math.min(...r));
    expect(r[2]).toBe(Math.max(...r));
    expect(el.shadowRoot!.querySelector("bk-chart-legend")).not.toBeNull();
    expect(at(1).getAttribute("aria-label")).toContain("Sam Lee: KB 40, ms 80, Size 400");
  });

  it("has one tab stop; arrows move to the nearest dot, Home and End to the ends, Esc closes the tooltip", async () => {
    const el = await chart();
    expect(dots(el).filter((d) => d.tabIndex === 0).length).toBe(1);
    const at = (i: number) => el.shadowRoot!.querySelector<SVGCircleElement>(`circle.mark[data-i="${i}"]`)!;
    at(0).focus();
    await el.updateComplete;
    const svg = el.shadowRoot!.querySelector("svg")!;
    press(svg, "ArrowRight");
    await until(() => at(1).matches(":focus"));
    press(svg, "End");
    await until(() => at(3).matches(":focus"));
    press(svg, "Home");
    await until(() => at(0).matches(":focus"));
    const tip = el.shadowRoot!.querySelector(".tip") as HTMLElement;
    expect(tip.matches(":popover-open")).toBe(true);
    press(document.activeElement ?? svg, "Escape");
    await el.updateComplete;
    expect(tip.matches(":popover-open")).toBe(false);
  });

  it("lists one table row per dot", async () => {
    const el = await chart(`table size="rev" group="plan"`);
    expect(el.shadowRoot!.querySelectorAll("table.data tbody tr").length).toBe(4);
    expect([...el.shadowRoot!.querySelectorAll("table.data thead th")].map((t) => t.textContent)).toEqual(["Category", "KB", "ms", "Size", "Group"]);
  });

  it("keeps the direction of the arrows in a right-to-left page: the chart draws from left to right", async () => {
    document.documentElement.dir = "rtl";
    try {
      const el = await chart();
      const at = (i: number) => el.shadowRoot!.querySelector<SVGCircleElement>(`circle.mark[data-i="${i}"]`)!;
      at(0).focus();
      await el.updateComplete;
      press(el.shadowRoot!.querySelector("svg")!, "ArrowRight");
      await until(() => at(1).matches(":focus"));
      expect(at(1).getBoundingClientRect().left).toBeGreaterThan(at(0).getBoundingClientRect().left);
    } finally {
      document.documentElement.dir = "";
    }
  });
});
