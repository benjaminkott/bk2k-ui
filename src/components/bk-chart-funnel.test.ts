import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-funnel.js";
import type { BkChartFunnel, ChartFunnelStage } from "./bk-chart-funnel.js";
import { mount, press, until } from "../charts/test-utils.js";

const stages: ChartFunnelStage[] = [{ label: "Visits", value: 1000 }, { label: "Sign-ups", value: 400 }, { label: "Trials", value: 100 }];

async function funnel(attrs = "", data: ChartFunnelStage[] = stages, wrap = (m: string) => m) {
  const el = await mount<BkChartFunnel>(wrap(`<bk-chart-funnel heading="Funnel" ${attrs}></bk-chart-funnel>`), "bk-chart-funnel", (e) => (e.data = data));
  await until(() => el.shadowRoot!.querySelector("path.mark"));
  return el;
}
const $$ = (el: Element, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)];

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-funnel", () => {
  it("centres the bars on whole pixels, with widths in proportion to the values", async () => {
    const el = await funnel();
    const boxes = ($$(el, "path.mark") as SVGPathElement[]).map((m) => m.getBBox());
    expect(boxes.length).toBe(3);
    for (const b of boxes) {
      expect(Number.isInteger(b.x)).toBe(true);
      expect(Number.isInteger(b.width)).toBe(true);
      expect(b.x + b.width / 2).toBeCloseTo(boxes[0].x + boxes[0].width / 2, 5);
    }
    expect(boxes[1].width / boxes[0].width).toBeCloseTo(0.4, 1);
    expect(boxes[2].width / boxes[0].width).toBeCloseTo(0.1, 1);
  });

  it("prints the conversion of each step between the bars and the share of the first stage at the end of each row", async () => {
    const el = await funnel();
    expect($$(el, "text.step").map((t) => t.textContent)).toEqual(["40%", "25%"]);
    expect($$(el, "text.overall").map((t) => t.textContent)).toEqual(["100%", "40%", "10%"]);
    expect($$(el, "text.value").map((t) => t.textContent)).toEqual(["1,000", "400", "100"]);
    expect($$(el, "path.band").length).toBe(2);
  });

  it("names each stage with both conversions and moves between the stages with the arrow keys", async () => {
    const el = await funnel();
    const root = el.shadowRoot!;
    const hits = $$(el, ".hit");
    expect(hits.map((h) => h.getAttribute("aria-label"))).toEqual([
      "Visits: 1,000", "Sign-ups: 400, 40% of the previous stage, 40% of the first stage", "Trials: 100, 25% of the previous stage, 10% of the first stage",
    ]);
    (hits[0] as SVGElement).focus();
    press(hits[0], "ArrowDown");
    await until(() => root.activeElement === root.querySelector('.hit[data-i="1"]'));
    press(root.activeElement!, "End");
    await until(() => root.activeElement === root.querySelector('.hit[data-i="2"]'));
    const tip = await until(() => { const t = root.querySelector(".tip")!.textContent!; return t.includes("Trials") ? t : null; });
    expect(tip).toMatch(/25%\s*Conversion from the previous stage/);
  });

  it("lists the stages and both conversions in the table", async () => {
    const el = await funnel();
    el.table = true;
    await el.updateComplete;
    expect($$(el, "table.data thead th").map((t) => t.textContent!.trim())).toEqual(["Stage", "Value", "Conversion from the previous stage", "Conversion from the first stage"]);
    expect($$(el, "table.data tbody tr").map((r) => [...r.children].map((c) => c.textContent!.trim()).join(" "))).toEqual(["Visits 1,000 – 100%", "Sign-ups 400 40% 40%", "Trials 100 25% 10%"]);
  });

  it("summarises the overall conversion and the largest drop, with a plural form for one stage", async () => {
    const el = await funnel();
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toBe("Funnel: 3 stages from 1,000 (Visits) to 100 (Trials). Overall conversion: 10%. Largest drop: 75% at Trials.");
    el.data = [{ label: "Visits", value: 5 }];
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toBe("Funnel: one stage with 5.");
  });

  it("formats numbers and percentages in the locale of the element", async () => {
    const el = await funnel("", [{ label: "A", value: 3000 }, { label: "B", value: 1000 }], (m) => `<div lang="de">${m}</div>`);
    expect($$(el, "text.value").map((t) => t.textContent)).toEqual(["3.000", "1.000"]);
    expect($$(el, "text.step")[0].textContent).toMatch(/^33,3\s%$/);
  });
});
