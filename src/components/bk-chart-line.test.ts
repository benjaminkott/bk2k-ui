import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-line.js";
import type { BkChartLine } from "./bk-chart-line.js";
import { mount, press, until } from "../charts/test-utils.js";

const data = Array.from({ length: 10 }, (_, i) => ({ date: new Date(2026, 9, 1 + i), a: 100 + i * 10, b: i === 4 ? null : 300 - i * 5 }));
const series = [{ key: "a", label: "Alpha" }, { key: "b", label: "Beta" }];

async function chart(attrs = "", d: unknown[] = data, s: unknown[] = series) {
  const el = await mount<BkChartLine>(`<bk-chart-line heading="Trend" x="date" ${attrs}></bk-chart-line>`, "bk-chart-line", (e) => {
    e.data = d as BkChartLine["data"];
    e.series = s as BkChartLine["series"];
  });
  await until(() => el.shadowRoot!.querySelector("path.line"));
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-line", () => {
  it("detects time on x and draws one line per series, broken at gaps", async () => {
    const el = await chart();
    expect(el.effectiveXType).toBe("time");
    const lines = [...el.shadowRoot!.querySelectorAll("path.line")];
    expect(lines.length).toBe(2);
    expect(lines[1].getAttribute("d")!.match(/M/g)!.length).toBe(2); // the null splits Beta
  });

  it("shows a crosshair, markers and one tooltip with every series on hover", async () => {
    const el = await chart();
    const svg = el.shadowRoot!.querySelector("svg")!;
    const r = svg.getBoundingClientRect();
    svg.dispatchEvent(new PointerEvent("pointermove", { clientX: r.left + r.width / 2, clientY: r.top + 40, bubbles: true }));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".crosshair")).not.toBeNull();
    const dots = [...el.shadowRoot!.querySelectorAll("circle.dot")] as SVGCircleElement[];
    expect(dots.length).toBeGreaterThanOrEqual(1);
    expect(Number(dots[0].getAttribute("r")) * 2).toBeGreaterThanOrEqual(8);
    const tip = el.shadowRoot!.querySelector(".tip") as HTMLElement;
    expect(tip.matches(":popover-open")).toBe(true);
    expect(tip.textContent).toContain("Alpha");
    expect(tip.textContent).toContain("Beta");
    svg.dispatchEvent(new PointerEvent("pointerleave"));
    await el.updateComplete;
    expect(tip.matches(":popover-open")).toBe(false);
  });

  it("closes the pointer tooltip with Escape without moving the pointer", async () => {
    const el = await chart();
    const svg = el.shadowRoot!.querySelector("svg")!;
    const r = svg.getBoundingClientRect();
    svg.dispatchEvent(new PointerEvent("pointermove", { clientX: r.left + r.width / 2, clientY: r.top + 40, bubbles: true }));
    await el.updateComplete;
    const tip = el.shadowRoot!.querySelector(".tip") as HTMLElement;
    expect(tip.matches(":popover-open")).toBe(true);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await el.updateComplete;
    expect(tip.matches(":popover-open")).toBe(false);
  });

  it("reaches every x by keyboard with a named target", async () => {
    const el = await chart();
    const bands = [...el.shadowRoot!.querySelectorAll(".band")] as SVGElement[];
    expect(bands.length).toBe(10);
    expect(bands[0].getAttribute("aria-label")).toBe("Oct 1, 2026: Alpha 100, Beta 300");
    bands[0].focus();
    press(bands[0], "End");
    await until(() => el.shadowRoot!.activeElement?.getAttribute("data-i") === "9");
    press(el.shadowRoot!.activeElement!, "ArrowLeft");
    await until(() => el.shadowRoot!.activeElement?.getAttribute("data-i") === "8");
    expect(el.shadowRoot!.querySelector(".tip")!.textContent).toContain("Oct 9, 2026");
  });

  it("draws a labelled reference line inside the value axis", async () => {
    const el = await chart('reference="500" reference-label="Target"');
    expect(el.shadowRoot!.querySelector(".reference")).not.toBeNull();
    expect(el.shadowRoot!.querySelector(".reference-label")!.textContent).toBe("Target 500");
    const ticks = [...el.shadowRoot!.querySelectorAll("text.tick")].map((t) => Number(t.textContent!.replace(/,/g, "")));
    expect(Math.max(...ticks.filter(Number.isFinite))).toBeGreaterThanOrEqual(500);
  });

  it("labels line ends directly for 2–4 series and fills areas from zero", async () => {
    const el = await chart("area");
    const labels = [...el.shadowRoot!.querySelectorAll("g[aria-hidden] > text:not(.tick)")].map((t) => t.textContent);
    expect(labels).toEqual(expect.arrayContaining(["Alpha", "Beta"]));
    expect(el.shadowRoot!.querySelectorAll("path.area").length).toBe(2);
    expect(el.shadowRoot!.querySelector("text.tick")!.textContent).toBe("0");
  });

  it("series-labels=none leaves the names to the legend and gives the plot their room", async () => {
    const names = (el: BkChartLine) => [...el.shadowRoot!.querySelectorAll("g[aria-hidden] > text:not(.tick)")].map((t) => t.textContent);
    const plot = (el: BkChartLine) => el.shadowRoot!.querySelector("path.line")!.getBoundingClientRect().width;
    const auto = await chart();
    const none = await chart(`series-labels="none"`);
    expect(names(auto)).toEqual(expect.arrayContaining(["Alpha", "Beta"]));
    expect(names(none)).not.toEqual(expect.arrayContaining(["Alpha"]));
    expect(none.shadowRoot!.querySelector("bk-chart-legend")).not.toBeNull();
    expect(plot(none)).toBeGreaterThan(plot(auto));
  });

  it("supports category x and a table view", async () => {
    const el = await mount<BkChartLine>(`<bk-chart-line x="m" x-label="Month" table></bk-chart-line>`, "bk-chart-line", (e) => {
      e.data = [{ m: "Jan", v: 1 }, { m: "Feb", v: 2 }];
    });
    expect(el.effectiveXType).toBe("category");
    expect(el.effectiveSeries).toEqual([{ key: "v", label: "v" }]);
    const head = [...el.shadowRoot!.querySelectorAll("table.data thead th")].map((t) => t.textContent);
    expect(head).toEqual(["Month", "v"]);
    const rows = [...el.shadowRoot!.querySelectorAll("table.data tbody tr")].map((r) => [...r.children].map((c) => c.textContent));
    expect(rows).toEqual([["Jan", "1"], ["Feb", "2"]]);
  });
});
