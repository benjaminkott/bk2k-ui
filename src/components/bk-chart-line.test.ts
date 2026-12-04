import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-line.js";
import "./bk-chart-mark.js";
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

  it("labels line ends directly for 2–4 series and fills areas from zero", async () => {
    const el = await chart('variant="area"');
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

const key = (target: Element, k: string, shiftKey = false) => target.dispatchEvent(new KeyboardEvent("keydown", { key: k, shiftKey, bubbles: true, composed: true }));
const bandAt = (el: Element, i: number) => el.shadowRoot!.querySelector<SVGElement>(`.band[data-i="${i}"]`)!;

describe("bk-chart-line marks, comparison, selection and summary", () => {
  it("draws reference marks from bk-chart-mark children and keeps them in the axis", async () => {
    const el = await mount<BkChartLine>(`<bk-chart-line heading="Trend" x="date">
      <bk-chart-mark value="500" label="Target" tone="danger"></bk-chart-mark>
      <bk-chart-mark from="120" to="160" label="Normal"></bk-chart-mark>
      <bk-chart-mark axis="category" value="2026-10-05" label="Release"></bk-chart-mark>
    </bk-chart-line>`, "bk-chart-line", (e) => { e.data = data as BkChartLine["data"]; e.series = series as BkChartLine["series"]; });
    await until(() => el.shadowRoot!.querySelector(".mark-line"));
    expect(el.shadowRoot!.querySelectorAll(".mark-line").length).toBe(2);
    expect(el.shadowRoot!.querySelectorAll(".mark-band").length).toBe(1);
    const texts = [...el.shadowRoot!.querySelectorAll(".mark-label")].map((t) => t.textContent);
    expect(texts).toEqual(expect.arrayContaining(["Target 500", "Normal", "Release"]));
    // the axis reaches the target (500) although the data stops at 300
    const ticks = [...el.shadowRoot!.querySelectorAll("text.tick")].map((t) => t.textContent);
    expect(ticks).toContain("500");
    // marks are in the summary, and a mark added later is drawn
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toContain("Target at 500");
    const m = document.createElement("bk-chart-mark");
    m.setAttribute("value", "250"); m.setAttribute("label", "Limit");
    el.append(m);
    await until(() => el.shadowRoot!.querySelectorAll(".mark-line").length === 3);
  });

  it("draws the previous period dashed and lists both values and the change", async () => {
    const before = data.map((r) => ({ a: r.a / 2, b: r.b === null ? null : (r.b as number) - 20 }));
    const el = await mount<BkChartLine>(`<bk-chart-line heading="Trend" x="date" compare-label="Last month"></bk-chart-line>`, "bk-chart-line", (e) => {
      e.data = data.map(({ date, a }) => ({ date, a })) as BkChartLine["data"];
      e.series = [series[0]] as BkChartLine["series"];
      e.compare = before.map(({ a }) => ({ a }));
    });
    await until(() => el.shadowRoot!.querySelector("path.line.compare"));
    expect(el.shadowRoot!.querySelectorAll("path.line").length).toBe(2);
    expect(el.shadowRoot!.querySelector("bk-chart-legend")!.shadowRoot!.textContent).toContain("Last month");
    const svg = el.shadowRoot!.querySelector("svg")!;
    const r = svg.getBoundingClientRect();
    svg.dispatchEvent(new PointerEvent("pointermove", { clientX: r.left + r.width / 2, clientY: r.top + 40, bubbles: true }));
    await el.updateComplete;
    const tip = el.shadowRoot!.querySelector(".tip")!.textContent!;
    expect(tip).toContain("Last month");
    expect(tip).toMatch(/\+\d+(\.\d)?%/);
    el.table = true;
    await el.updateComplete;
    const head = [...el.shadowRoot!.querySelectorAll("table.data thead th")].map((t) => t.textContent);
    expect(head).toEqual(["Category", "Alpha", "Alpha · Last month", "Alpha · Change"]);
  });

  it("selects a range with Shift + arrows and Enter, zooms, and resets", async () => {
    const el = await chart("selectable");
    const events: CustomEvent[] = [];
    el.addEventListener("select", (e) => events.push(e as CustomEvent));
    bandAt(el, 2).focus();
    key(bandAt(el, 2), "ArrowRight", true);
    await el.updateComplete;
    key(bandAt(el, 3), "ArrowRight", true);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".selection")).not.toBeNull();
    expect(el.shadowRoot!.querySelector("[role=status]")!.textContent).toContain("Range");
    key(bandAt(el, 4), "Enter");
    await el.updateComplete;
    expect(events.length).toBe(1);
    expect(events[0].detail).toMatchObject({ fromIndex: 2, toIndex: 4 });
    expect(el.shadowRoot!.querySelectorAll(".band").length).toBe(3);
    expect(el.shadowRoot!.querySelector("[role=status]")!.textContent).toContain("Showing");
    el.shadowRoot!.querySelector<HTMLButtonElement>("button[part=reset]")!.click();
    await el.updateComplete;
    expect(events[1].detail).toMatchObject({ from: null, to: null });
    expect(el.shadowRoot!.querySelectorAll(".band").length).toBe(10);
  });

  it("Escape cancels a selection, a cancelled select event keeps the full range, two clicks select too", async () => {
    const el = await chart("selectable");
    bandAt(el, 1).focus();
    key(bandAt(el, 1), "ArrowRight", true);
    await el.updateComplete;
    key(bandAt(el, 2), "Escape");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".selection")).toBeNull();
    el.addEventListener("select", (e) => e.preventDefault());
    const svg = el.shadowRoot!.querySelector("svg")!;
    const r = svg.getBoundingClientRect();
    const click = (x: number) => {
      const o = { clientX: r.left + x, clientY: r.top + 40, bubbles: true, button: 0 };
      svg.dispatchEvent(new PointerEvent("pointerdown", o));
      svg.dispatchEvent(new PointerEvent("pointerup", o));
    };
    click(r.width * 0.3);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".selection")).not.toBeNull(); // the start is set
    click(r.width * 0.7);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".selection")).toBeNull();
    expect(el.shadowRoot!.querySelectorAll(".band").length).toBe(10); // cancelled: no zoom
  });

  it("describes the data in German without a verb that depends on the number of the series name", async () => {
    const el = await chart(`lang="de"`, [{ date: "2000", w: 100 }, { date: "2026", w: 184.3 }], [{ key: "w", label: "Löhne nominal" }]);
    expect(el.shadowRoot!.querySelector("p#summary")!.textContent).toContain("Löhne nominal: von 100 (2000) auf 184,3 (2026) gestiegen.");
  });

  it("describes the data in one line: the figure's description, visible with show-summary, replaceable", async () => {
    const el = await chart();
    const p = el.shadowRoot!.querySelector("p#summary")!;
    expect(p.className).toBe("sr-only");
    expect(p.textContent).toContain("Alpha rose from 100");
    expect(el.shadowRoot!.querySelector("figure")!.getAttribute("aria-describedby")).toContain("summary");
    el.showSummary = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("p#summary")!.className).toBe("summary");
    el.summary = "Custom text";
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("p#summary")!.textContent).toBe("Custom text");
  });
});
