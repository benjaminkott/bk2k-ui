import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-donut.js";
import type { BkChartDonut, ChartDonutPart } from "./bk-chart-donut.js";
import { mount, press, until } from "../charts/test-utils.js";

const parts: ChartDonutPart[] = [{ label: "Search", value: 50 }, { label: "Direct", value: 25 }, { label: "Never", value: 0 }, { label: "Social", value: 25 }];

async function donut(attrs = "", data: ChartDonutPart[] = parts, wrap = (m: string) => m, setup?: (el: BkChartDonut) => void) {
  const el = await mount<BkChartDonut>(wrap(`<bk-chart-donut heading="Channels" ${attrs}></bk-chart-donut>`), "bk-chart-donut", (e) => { e.data = data; setup?.(e); });
  await until(() => el.shadowRoot!.querySelector("path.mark, path.track"));
  return el;
}
const $$ = (el: Element, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)];

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-donut", () => {
  it("draws one segment per part above zero, concentric around a centre on a whole pixel", async () => {
    const el = await donut();
    const svgEl = el.shadowRoot!.querySelector("svg")!;
    const D = svgEl.width.baseVal.value;
    expect(D % 2).toBe(0);
    const marks = $$(el, "path.mark") as SVGPathElement[];
    expect(marks.length).toBe(3);
    // The half part spans the right half of the ring: its box ends on the vertical axis through the centre.
    const half = marks[0].getBBox();
    expect(Math.abs(half.x - D / 2)).toBeLessThan(1.5);
    // Together the parts reach the same outer radius on every side.
    const boxes = marks.map((m) => m.getBBox());
    const left = Math.min(...boxes.map((b) => b.x)), right = Math.max(...boxes.map((b) => b.x + b.width));
    const top = Math.min(...boxes.map((b) => b.y)), bottom = Math.max(...boxes.map((b) => b.y + b.height));
    expect((left + right) / 2).toBeCloseTo(D / 2, 0);
    expect((top + bottom) / 2).toBeCloseTo(D / 2, 0);
    expect(right - left).toBeCloseTo(bottom - top, 0);
  });

  it("names each part with its amount and share, and moves between the parts with the arrow keys", async () => {
    const el = await donut();
    const root = el.shadowRoot!;
    const hits = $$(el, ".hit");
    expect(hits.map((h) => h.getAttribute("aria-label"))).toEqual(["Search: 50 (50%)", "Direct: 25 (25%)", "Social: 25 (25%)"]);
    expect(hits.map((h) => h.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    (hits[0] as SVGElement).focus();
    press(hits[0], "ArrowRight");
    await until(() => root.activeElement === root.querySelector('.hit[data-i="1"]'));
    press(root.activeElement!, "End");
    await until(() => root.activeElement === root.querySelector('.hit[data-i="3"]'));
    const tip = await until(() => { const t = root.querySelector(".tip")!.textContent!; return t.includes("Social") ? t : null; });
    expect(tip).toMatch(/25%\s*Share/);
  });

  it("lists the shares in the legend, or the amounts with show=amount", async () => {
    const el = await donut();
    const legend = el.shadowRoot!.querySelector<HTMLElement & { items: { label: string; value?: string }[] }>("bk-chart-legend")!;
    expect(legend.items.map((i) => i.value)).toEqual(["50%", "25%", "0%", "25%"]);
    el.show = "amount";
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector<HTMLElement & { items: { value?: string }[] }>("bk-chart-legend")!.items.map((i) => i.value)).toEqual(["50", "25", "0", "25"]);
  });

  it("show-total puts the sum into an empty centre; content of the slot replaces it", async () => {
    const el = await donut("show-total");
    const slot = el.shadowRoot!.querySelector<HTMLSlotElement>(".centre slot")!;
    expect([...slot.children].map((c) => c.textContent)).toEqual(["100", "Total"]);
    el.textContent = "64%";
    await el.updateComplete;
    expect(slot.assignedNodes().map((n) => n.textContent)).toEqual(["64%"]);
  });

  it("max leaves the rest on the track; rest-label makes it a part of the legend, the keys and the table", async () => {
    const el = await donut(`variant="thin" rest-label="Free"`, [{ label: "Used", value: 64 }], undefined, (e) => (e.max = 100));
    const root = el.shadowRoot!;
    expect(root.querySelectorAll("path.mark").length).toBe(1);
    expect(root.querySelectorAll("path.track").length).toBe(1);
    expect($$(el, ".hit").map((h) => h.getAttribute("aria-label"))).toEqual(["Used: 64 (64%)", "Free: 36 (36%)"]);
    expect($$(el, ".sr-only table tbody tr").map((r) => [...r.children].map((c) => c.textContent!.trim()).join(" "))).toEqual(["Used 64 64%", "Free 36 36%"]);
  });

  it("a single part without max is a full ring; a pie is a disc and hides the centre", async () => {
    const el = await donut(`variant="pie"`, [{ label: "All", value: 3 }]);
    const mark = el.shadowRoot!.querySelector<SVGPathElement>("path.mark")!;
    const D = el.shadowRoot!.querySelector("svg")!.width.baseVal.value;
    const box = mark.getBBox();
    expect(box.x + box.width / 2).toBeCloseTo(D / 2, 0);
    expect(box.y + box.height / 2).toBeCloseTo(D / 2, 0);
    expect(getComputedStyle(el.shadowRoot!.querySelector(".centre")!).display).toBe("none");
  });

  it("formats the shares and the summary in the locale of the element", async () => {
    const el = await donut("", [{ label: "A", value: 2 }, { label: "B", value: 1 }], (m) => `<div lang="de">${m}</div>`);
    expect($$(el, ".hit")[0].getAttribute("aria-label")).toMatch(/^A: 2 \(66,7\s%\)$/);
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toContain("2 Kategorien");
  });

  it("shows the data table with Show as table", async () => {
    const el = await donut();
    (el.shadowRoot!.querySelector("[part=toggle]") as HTMLButtonElement).click();
    await el.updateComplete;
    expect($$(el, "table.data thead th").map((t) => t.textContent!.trim())).toEqual(["Category", "Value", "Share"]);
    expect($$(el, "table.data tbody tr").length).toBe(4);
  });
});
