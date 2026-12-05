import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-bridge.js";
import type { BkChartBridge } from "./bk-chart-bridge.js";
import { mount, press, until } from "../charts/test-utils.js";

const data = [{ label: "Old", value: 4200 }, { label: "Retention", value: 180 }, { label: "Cut", value: -60 }];

async function chart(attrs = 'end-label="New"', d: unknown[] = data) {
  const el = await mount<BkChartBridge>(`<bk-chart-bridge heading="Salary" ${attrs}></bk-chart-bridge>`, "bk-chart-bridge", (e) => (e.data = d as BkChartBridge["data"]));
  await until(() => el.shadowRoot!.querySelector("path.mark"));
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-bridge", () => {
  it("draws the start, the steps up and down, and the end total; each step floats from the sum before it", async () => {
    const el = await chart();
    const root = el.shadowRoot!;
    const marks = [...root.querySelectorAll<SVGPathElement>("path.mark")];
    expect(marks.map((m) => [...m.classList].find((c) => ["up", "down", "total"].includes(c)))).toEqual(["total", "up", "down", "total"]);
    // Each step has its own colour of the palette; the totals are neutral.
    const fills = marks.map((m) => getComputedStyle(m).fill);
    expect(fills[1]).not.toBe(fills[2]);
    expect(fills[0]).toBe(fills[3]);
    expect([...root.querySelectorAll("text.value")].map((t) => t.textContent)).toEqual(["4,200", "+180", "-60", "4,320"]);
    // The step up starts where the start ends: the top of the start is the bottom of the step.
    const [start, step] = marks.map((m) => m.getBBox());
    expect(step.y + step.height).toBeCloseTo(start.y, 0);
    expect(root.querySelectorAll("line.connector").length).toBe(3);
    // The end stands on the baseline.
    const end = marks[3].getBBox(), line = root.querySelector<SVGLineElement>("line.baseline")!;
    expect(end.y + end.height).toBeCloseTo(Number(line.getAttribute("y1")), 0);
  });

  it("names each column, moves by keyboard and lists everything in the table", async () => {
    const el = await chart();
    const root = el.shadowRoot!;
    const hits = [...root.querySelectorAll<SVGElement>(".hit")];
    expect(hits.map((h) => h.getAttribute("aria-label"))).toEqual(["Old: 4,200", "Retention: +180, 4,380", "Cut: -60, 4,320", "New: 4,320"]);
    hits[0].focus();
    press(hits[0], "End");
    await until(() => root.activeElement === root.querySelector('.hit[data-i="3"]'));
    const rows = [...root.querySelectorAll(".sr-only > table tbody tr")].map((r) => [...r.children].map((c) => c.textContent));
    expect(rows[2]).toEqual(["Cut", "-60", "4,320"]);
    expect(rows[3]).toEqual(["New", "–", "4,320"]);
  });

  it("a total in the middle shows the sum so far; the summary names the largest step", async () => {
    const el = await chart('end-label="End"', [{ label: "Gross", value: 100 }, { label: "Tax", value: -30 }, { label: "Net", kind: "total" }, { label: "Bonus", value: 10 }]);
    const root = el.shadowRoot!;
    expect([...root.querySelectorAll("text.value")].map((t) => t.textContent)).toEqual(["100", "-30", "70", "+10", "80"]);
    expect(root.querySelector("p#summary")!.textContent).toBe("Salary: from 100 to 80 in 2 steps. Largest step: Tax (-30).");
  });

  it("min starts the scale at a value: the totals are level lines, a break mark and the start stand at the baseline", async () => {
    const el = await chart('end-label="New" min="4000"');
    const root = el.shadowRoot!;
    const line = Number(root.querySelector<SVGLineElement>("line.baseline")!.getAttribute("y1"));
    const start = root.querySelector<SVGPathElement>("path.mark")!.getBBox();
    expect(start.height).toBeLessThan(6);
    expect(start.y + start.height).toBeLessThan(line - 10);
    expect(root.querySelector("path.break")).not.toBeNull();
    expect(root.querySelector("text.scale")!.textContent).toBe("4,000");
  });

  it("names each column above it, the end total in bold; a reference mark draws a labelled line", async () => {
    const el = await mount<BkChartBridge>(`<bk-chart-bridge heading="Salary" end-label="New"><bk-chart-mark value="4300" label="Then"></bk-chart-mark></bk-chart-bridge>`,
      "bk-chart-bridge", (e) => (e.data = data as BkChartBridge["data"]));
    await until(() => el.shadowRoot!.querySelector("path.mark"));
    const root = el.shadowRoot!;
    expect([...root.querySelectorAll("text.name")].map((t) => t.textContent)).toEqual(["Old", "Retention", "Cut", "New"]);
    expect(root.querySelector("text.value.end")!.textContent).toBe("4,320");
    expect(root.querySelector(".mark-line")).not.toBeNull();
    expect(root.querySelector("p#summary")!.textContent).toContain("Then");
  });

  it("variant change colours by direction", async () => {
    const el = await chart('end-label="New" variant="change"');
    const [, up, down] = [...el.shadowRoot!.querySelectorAll<SVGPathElement>("path.mark")].map((m) => getComputedStyle(m).fill);
    expect(up).not.toBe(down);
  });
});
