import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-line.js";
import "./bk-chart-mark.js";
import type { BkChartLine, ChartMarkDetail } from "./bk-chart-line.js";
import type { BkChartMark } from "./bk-chart-mark.js";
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
  it("lists tooltip-fields in the table and in the name of a point", async () => {
    const d = data.map((r, i) => ({ ...r, likes: 1000 + i }));
    const el = await chart(`tooltip-fields="likes"`, d);
    expect(el.tooltipFields).toEqual([{ key: "likes" }]);
    const band = el.shadowRoot!.querySelector(".band")!;
    expect(band.getAttribute("aria-label")).toContain("likes 1,000");
    expect([...el.shadowRoot!.querySelectorAll("table thead th")].map((t) => t.textContent!.trim())).toContain("likes");
  });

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

  it("computes the layout and the table again for a change, not for a move of the pointer", async () => {
    const el = await chart();
    const own = el as unknown as Record<"layout" | "tableModel", () => unknown>;
    const calls = { layout: 0, tableModel: 0 };
    for (const name of ["layout", "tableModel"] as const) {
      const make = own[name].bind(el);
      own[name] = () => { calls[name]++; return make(); };
    }
    const svg = el.shadowRoot!.querySelector("svg")!;
    const r = svg.getBoundingClientRect();
    for (const at of [0.2, 0.5, 0.8]) {
      svg.dispatchEvent(new PointerEvent("pointermove", { clientX: r.left + r.width * at, clientY: r.top + 40, bubbles: true }));
      await el.updateComplete;
    }
    expect(calls).toEqual({ layout: 0, tableModel: 0 });
    el.data = data.map((d) => ({ ...d, a: d.a + 1000 }));
    await el.updateComplete;
    expect(calls).toEqual({ layout: 1, tableModel: 1 });
    expect(el.shadowRoot!.querySelector("table tbody")!.textContent).toContain("1,100");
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

describe("bk-chart-line ranks", () => {
  const ranks = Array.from({ length: 8 }, (_, i) => ({ date: new Date(2026, 9, 1 + i), rank: [12, 9, 9, 7, 5, 4, 3, 2][i] }));
  const rankSeries = [{ key: "rank", label: "Rank" }];
  const ticks = (el: BkChartLine) => [...el.shadowRoot!.querySelectorAll("text.tick")]
    .filter((t) => t.getAttribute("text-anchor") === "end")
    .map((t) => ({ text: t.textContent!.trim(), y: Number(t.getAttribute("y")) }));

  it("y-direction=down puts the smallest value at the top, with whole ticks from min", async () => {
    const el = await chart(`y-direction="down" min="1"`, ranks, rankSeries);
    const t = ticks(el);
    expect(t[0].text).toBe("1");
    expect(t.every((x) => /^\d+$/.test(x.text))).toBe(true);
    // The values grow downwards
    for (let i = 1; i < t.length; i++) expect(t[i].y).toBeGreaterThan(t[i - 1].y);
    const d = el.shadowRoot!.querySelector("path.line")!.getAttribute("d")!;
    const ys = d.slice(1).split("L").map((p) => Number(p.split(",")[1]));
    expect(ys[ys.length - 1]).toBeLessThan(ys[0]); // rank 2 sits above rank 12
  });

  it("starts the axis at the best value without min, and never draws a fractional tick", async () => {
    const el = await chart(`y-direction="down"`, ranks.map((r) => ({ ...r, rank: r.rank > 4 ? 4 : r.rank })), rankSeries);
    const t = ticks(el);
    expect(t[0].text).toBe("2");
    expect(t.every((x) => /^\d+$/.test(x.text))).toBe(true);
  });

  it("reads a falling value as better in the summary and the tooltip", async () => {
    const el = await chart(`y-direction="down" min="1"`, ranks, rankSeries);
    const summary = el.shadowRoot!.querySelector("p#summary")!.textContent!;
    expect(summary).toContain("improved from 12 to 2");
    expect(summary).toContain("Best: 2");
    const band = el.shadowRoot!.querySelector<SVGElement>('.band[data-i="0"]')!;
    band.focus();
    press(band, "ArrowRight");
    const tip = el.shadowRoot!.querySelector(".tip")!;
    await until(() => tip.textContent!.includes("Oct 2"));
    expect(tip.textContent).toContain("3 better"); // 12 → 9
  });

  it("draws a value mark at its rank", async () => {
    const el = await mount<BkChartLine>(`<bk-chart-line heading="Rank" x="date" y-direction="down" min="1"><bk-chart-mark value="10" label="First page"></bk-chart-mark></bk-chart-line>`, "bk-chart-line", (e) => {
      e.data = ranks;
      e.series = rankSeries;
    });
    await until(() => el.shadowRoot!.querySelector("path.line"));
    const markY = Number(el.shadowRoot!.querySelector(".mark-line")!.getAttribute("y1"));
    const t = ticks(el);
    const one = t.find((x) => x.text === "1")!, ten = t.find((x) => x.text === "10")!;
    expect(Math.abs(markY - ten.y)).toBeLessThan(1);
    expect(markY).toBeGreaterThan(one.y);
  });
});

describe("bk-chart-line toggleable series", () => {
  const three = [...series, { key: "c", label: "Gamma", hidden: true }];
  const rows = data.map((r, i) => ({ ...r, c: 1000 + i }));
  const entries = (el: BkChartLine) => [...el.shadowRoot!.querySelector("bk-chart-legend")!.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.entry")];
  const settledLegend = async (el: BkChartLine) => { await el.updateComplete; await el.shadowRoot!.querySelector("bk-chart-legend")!.updateComplete; };

  it("shows legend entries as toggle buttons, a series can start hidden, the table lists all", async () => {
    const el = await chart("toggleable", rows, three);
    await settledLegend(el);
    const b = entries(el);
    expect(b.map((x) => x.getAttribute("aria-pressed"))).toEqual(["true", "true", "false"]);
    expect(el.visibleKeys).toEqual(["a", "b"]);
    expect(el.shadowRoot!.querySelectorAll("path.line").length).toBe(2);
    expect([...el.shadowRoot!.querySelectorAll("table th[scope=col]")].map((t) => t.textContent!.trim())).toContain("Gamma");
  });

  it("fires change with the visible keys and rescales the value axis", async () => {
    const el = await chart("toggleable", rows, three);
    await settledLegend(el);
    const top = () => Math.max(...[...el.shadowRoot!.querySelectorAll("text.tick")].filter((t) => t.getAttribute("text-anchor") === "end").map((t) => Number(t.textContent!.replace(/\D/g, ""))));
    const before = top();
    const events: CustomEvent[] = [];
    el.addEventListener("change", (e) => events.push(e as CustomEvent));
    entries(el)[2].click();
    await settledLegend(el);
    expect(events).toHaveLength(1);
    expect(events[0].detail).toEqual({ visible: ["a", "b", "c"] });
    expect(events[0].bubbles && !events[0].composed).toBe(true);
    expect(top()).toBeGreaterThan(before);
    expect(el.shadowRoot!.querySelectorAll("path.line").length).toBe(3);
  });

  it("keeps the last visible series on and says why", async () => {
    const el = await chart("toggleable", rows, three);
    await settledLegend(el);
    entries(el)[0].click();
    await settledLegend(el);
    const last = entries(el)[1];
    expect(last.getAttribute("aria-disabled")).toBe("true");
    const id = last.getAttribute("aria-describedby")!;
    expect(last.getRootNode() instanceof ShadowRoot && (last.getRootNode() as ShadowRoot).getElementById(id)!.textContent).toContain("Show another series");
    last.click();
    await settledLegend(el);
    expect(el.visibleKeys).toEqual(["b"]);
  });

  it("persist-key keeps the visible series", async () => {
    localStorage.removeItem("bk:chart-series:t1");
    const el = await chart(`toggleable persist-key="t1"`, rows, three);
    await settledLegend(el);
    entries(el)[1].click();
    await settledLegend(el);
    expect(JSON.parse(localStorage.getItem("bk:chart-series:t1")!)).toEqual(["a"]);
    document.body.innerHTML = "";
    const again = await chart(`toggleable persist-key="t1"`, rows, three);
    expect(again.visibleKeys).toEqual(["a"]);
    localStorage.removeItem("bk:chart-series:t1");
  });
});

describe("bk-chart-line event marks", () => {
  const days = Array.from({ length: 30 }, (_, i) => ({ date: new Date(2026, 9, 1 + i), v: 10 + (i % 5) }));
  const marked = async () => {
    const el = await mount<BkChartLine>(`<bk-chart-line heading="History" x="date">
      <bk-chart-mark id="c1" axis="category" value="2026-10-05" short="1" label="New cover image"></bk-chart-mark>
      <bk-chart-mark id="c2" axis="category" value="2026-10-06" short="2" label="Shorter title"></bk-chart-mark>
      <bk-chart-mark id="c3" axis="category" value="2026-10-20" short="3" label="Lower price" tone="success"></bk-chart-mark>
    </bk-chart-line>`, "bk-chart-line", (e) => { e.data = days; e.series = [{ key: "v", label: "Downloads" }]; });
    await until(() => el.shadowRoot!.querySelectorAll(".mark-hit").length === 3);
    return el;
  };
  const events = (el: HTMLElement) => {
    const got: ChartMarkDetail[] = [];
    el.addEventListener("mark", (e) => got.push((e as CustomEvent<ChartMarkDetail>).detail));
    return got;
  };

  it("draws the short label in a pill, puts close pills in rows, and keeps the full label for the name and the summary", async () => {
    const el = await marked();
    const texts = [...el.shadowRoot!.querySelectorAll(".mark-short")].map((t) => t.textContent);
    expect(texts).toEqual(["1", "2", "3"]);
    const pills = [...el.shadowRoot!.querySelectorAll(".mark-pill")].map((r) => r.getBoundingClientRect());
    // 1 and 2 are one day apart: 2 goes into the next row; 3 has room in the first row
    expect(pills[1].top).toBeGreaterThan(pills[0].bottom);
    expect(pills[2].top).toBe(pills[0].top);
    const hits = [...el.shadowRoot!.querySelectorAll(".mark-hit")];
    expect(hits.map((h) => h.getAttribute("role"))).toEqual(["button", "button", "button"]);
    expect(hits[0].getAttribute("aria-label")).toContain("New cover image");
    expect(hits.map((h) => h.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    for (const h of hits) expect(h.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
    expect(el.shadowRoot!.querySelector("figure")!.textContent).toContain("Lower price");
  });

  it("puts two short labels into two rows when their hit areas overlap in one row", async () => {
    // The pills are 21px apart: the pills (18px) have room side by side, their hit areas (24px) do not.
    const el = await mount<BkChartLine>(`<bk-chart-line x="x">
      <bk-chart-mark axis="category" value="0" short="1" label="A"></bk-chart-mark>
      <bk-chart-mark axis="category" value="1000" short="2" label="B"></bk-chart-mark>
    </bk-chart-line>`, "bk-chart-line", (e) => { e.data = Array.from({ length: 11 }, (_, i) => ({ x: i * 100, v: i })); e.series = [{ key: "v", label: "V" }]; });
    const lines = () => [...el.shadowRoot!.querySelectorAll(".mark-line")].map((l) => Number(l.getAttribute("x1")));
    await until(() => lines().length === 2);
    const [start, end] = lines();
    const mark = (px: number) => String(Math.round(((px - start) / (end - start)) * 1000));
    const [first, second] = el.querySelectorAll<BkChartMark>("bk-chart-mark");
    first.setAttribute("value", mark(start + 100));
    second.setAttribute("value", mark(start + 121));
    await until(() => lines()[1] < start + 130);
    expect(lines()[1] - lines()[0]).toBe(21);
    const pills = [...el.shadowRoot!.querySelectorAll(".mark-pill")].map((r) => r.getBoundingClientRect());
    expect(pills[1].top).toBeGreaterThan(pills[0].bottom);
  });

  it("highlights an active mark", async () => {
    const el = await marked();
    expect(el.shadowRoot!.querySelector(".mark.active")).toBeNull();
    el.querySelector<BkChartMark>("#c3")!.active = true;
    await until(() => el.shadowRoot!.querySelector(".mark.active .mark-short")?.textContent === "3");
    const line = el.shadowRoot!.querySelector(".mark.active .mark-line")!;
    expect(getComputedStyle(line).strokeDasharray).toBe("none");
  });

  it("fires mark on enter, leave and select, with the id and the value of the mark", async () => {
    const el = await marked();
    const got = events(el);
    const hit = el.shadowRoot!.querySelectorAll(".mark-hit")[2];
    hit.dispatchEvent(new PointerEvent("pointerenter"));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".mark.active .mark-short")?.textContent).toBe("3");
    expect((el.shadowRoot!.querySelector(".tip") as HTMLElement).textContent).toContain("Lower price");
    hit.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    hit.dispatchEvent(new PointerEvent("pointerleave"));
    await el.updateComplete;
    expect(got.map((d) => [d.kind, d.id, d.value, d.label])).toEqual([
      ["enter", "c3", "2026-10-20", "Lower price"], ["select", "c3", "2026-10-20", "Lower price"], ["leave", "c3", "2026-10-20", "Lower price"],
    ]);
    expect(el.shadowRoot!.querySelector(".mark.active")).toBeNull();
  });

  it("moves between the marks with the arrow keys and selects with Enter; the event bubbles out of the shadow root", async () => {
    const el = await marked();
    const got: ChartMarkDetail[] = [];
    document.body.addEventListener("mark", (e) => got.push((e as CustomEvent<ChartMarkDetail>).detail));
    const first = el.shadowRoot!.querySelector<SVGElement>(".mark-hit")!;
    first.focus();
    press(first, "ArrowRight");
    await until(() => (el.shadowRoot!.activeElement as Element | null)?.getAttribute("data-m") === "1");
    press(el.shadowRoot!.activeElement!, "Enter");
    expect(got.map((d) => `${d.kind}:${d.id}`)).toEqual(["enter:c1", "leave:c1", "enter:c2", "select:c2"]);
    expect(el.shadowRoot!.querySelector(".mark-hit[data-m='1']")!.getAttribute("tabindex")).toBe("0");
  });
});

describe("bk-chart-line gaps", () => {
  it("breaks the line and the area at null and never draws a missing value at zero", async () => {
    const d = Array.from({ length: 8 }, (_, i) => ({ date: new Date(2026, 9, 1 + i), v: i === 3 || i === 4 ? null : 50 }));
    const el = await chart(`variant="area"`, d, [{ key: "v", label: "Value" }]);
    const line = el.shadowRoot!.querySelector("path.line")!.getAttribute("d")!;
    const area = el.shadowRoot!.querySelector("path.area")!.getAttribute("d")!;
    expect(line.match(/M/g)!.length).toBe(2);
    expect(area.match(/M/g)!.length).toBe(2);
    // Every point of the line lies at the same height (50): no point drops to zero in the gap
    const ys = new Set(line.split(/[ML]/).filter(Boolean).map((p) => p.split(",")[1]));
    expect(ys.size).toBe(1);
  });

  /** Values at 1, 2, 5 and 7; nothing before 1 and after 7. */
  const sparse = Array.from({ length: 9 }, (_, i) => ({ date: new Date(2026, 9, 1 + i), v: [1, 2, 5, 7].includes(i) ? 40 + i : null }));
  const points = (d: string) => d.split("M").filter(Boolean).map((run) => run.split("L").map((p) => p.split(",").map(Number)));

  it("draws no bridge without connect: a lone point is a dot", async () => {
    const el = await chart("", sparse, [{ key: "v", label: "Value" }]);
    expect(el.gaps).toBe("break");
    expect(el.hasAttribute("gaps")).toBe(false);
    expect(el.shadowRoot!.querySelector("path.gap")).toBeNull();
    expect(points(el.shadowRoot!.querySelector("path.line")!.getAttribute("d")!).length).toBe(1);
    expect(el.shadowRoot!.querySelectorAll("circle.dot").length).toBe(2);
  });

  it("connect bridges each gap with a straight segment between real points, and not before the first or after the last", async () => {
    const el = await chart(`gaps="connect"`, sparse, [{ key: "v", label: "Value" }]);
    const solid = el.shadowRoot!.querySelector("path.line:not(.gap)")!;
    const gap = el.shadowRoot!.querySelector("path.line.gap")!;
    expect(points(solid.getAttribute("d")!).length).toBe(1);
    const bridges = points(gap.getAttribute("d")!);
    // 2 → 5 and 5 → 7: two straight segments of two points each
    expect(bridges.map((b) => b.length)).toEqual([2, 2]);
    const xs = [...el.shadowRoot!.querySelectorAll(".band")].map((b) => Number(b.getAttribute("x")) + Number(b.getAttribute("width")) / 2);
    const first = points(solid.getAttribute("d")!)[0][0][0];
    // The bridges start at the end of the solid run and end at the last real point (no bridge to the plot edges)
    expect(bridges[0][0][0]).toBeCloseTo(points(solid.getAttribute("d")!)[0][1][0], 0);
    expect(bridges[1][1][0]).toBeGreaterThan(bridges[1][0][0]);
    expect(first).toBeGreaterThan(xs[0]);
    expect(bridges[1][1][0]).toBeLessThan(xs[8]);
    // Same colour and width as the line
    const cs = getComputedStyle(gap), ls = getComputedStyle(solid);
    expect(cs.stroke).toBe(ls.stroke);
    expect(cs.strokeWidth).toBe(ls.strokeWidth);
    // Solid by default; the token gives the bridge a dash pattern
    expect(cs.strokeDasharray).toBe("none");
    expect(ls.strokeDasharray).toBe("none");
    el.style.setProperty("--bk-chart-line-gap-dash", "2 6");
    expect(getComputedStyle(gap).strokeDasharray).not.toBe("none");
    expect(getComputedStyle(solid).strokeDasharray).toBe("none");
    el.style.removeProperty("--bk-chart-line-gap-dash");
    // Dots only on real points: the lone points at 5 and 7, never at a missing value
    const dots = [...el.shadowRoot!.querySelectorAll("circle.dot")].map((c) => Number(c.getAttribute("cx")));
    expect(dots.length).toBe(2);
    expect(dots[0]).toBeCloseTo(bridges[0][1][0], 0);
    expect(dots[1]).toBeCloseTo(bridges[1][1][0], 0);
  });

  it("a series overrides the chart mode, and the area follows the bridged line", async () => {
    const d = sparse.map((r) => ({ ...r, w: r.v }));
    const el = await chart(`variant="area"`, d, [{ key: "v", label: "Value", gaps: "connect" }, { key: "w", label: "Other" }]);
    const groups = [...el.shadowRoot!.querySelectorAll("path.line:not(.gap)")].map((p) => p.parentElement!);
    expect(groups[0].querySelector("path.gap")).not.toBeNull();
    expect(groups[1].querySelector("path.gap")).toBeNull();
    expect(groups[0].querySelector("path.area")!.getAttribute("d")!.match(/M/g)!.length).toBe(1);
    el.gaps = "connect";
    await el.updateComplete;
    expect(el.getAttribute("gaps")).toBe("connect");
    expect(el.shadowRoot!.querySelectorAll("path.gap").length).toBe(2);
  });

  it("shows no value in the tooltip and the point name at a gap, and only real values in the table", async () => {
    const el = await chart(`gaps="connect"`, sparse, [{ key: "v", label: "Value" }]);
    const bands = [...el.shadowRoot!.querySelectorAll(".band")] as SVGElement[];
    expect(bands[3].getAttribute("aria-label")).toBe("Oct 4, 2026: Value no value");
    bands[3].focus();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".tip")!.textContent).toContain("no value");
    // No marker on the crosshair at a missing value
    expect(el.shadowRoot!.querySelectorAll("circle.dot").length).toBe(2);
    const cells = [...el.shadowRoot!.querySelectorAll("table tbody tr")].map((r) => r.querySelectorAll("td")[0]?.textContent!.trim());
    expect(cells.filter((c) => c !== "–")).toEqual(["41", "42", "45", "47"]);
  });

  // The ranges that gave one label: a cutoff from 0.05 to 0.99, and steps that start late.
  for (const [from, to] of [[0.05, 0.99], [8200, 12800], [3, 11]]) {
    it(`a narrow linear axis has at least two labels that do not touch: ${from} to ${to}`, async () => {
      const rows = Array.from({ length: 20 }, (_, i) => ({ x: from + ((to - from) * i) / 19, y: i }));
      const el = await mount<BkChartLine>(`<div style="width: 258px"><bk-chart-line heading="Trend" x="x" x-type="linear"></bk-chart-line></div>`, "bk-chart-line", (e) => {
        e.data = rows;
        e.series = [{ key: "y", label: "Y" }];
      });
      await until(() => el.shadowRoot!.querySelector("path.line"));
      const svg = el.shadowRoot!.querySelector("svg")!.getBoundingClientRect();
      const labels = [...el.shadowRoot!.querySelectorAll("text.tick[text-anchor=middle]")].map((t) => t.getBoundingClientRect());
      expect(labels.length).toBeGreaterThanOrEqual(2);
      labels.forEach((l, i) => {
        expect(l.left).toBeGreaterThanOrEqual(svg.left - 1);
        expect(l.right).toBeLessThanOrEqual(svg.right + 1);
        if (i) expect(l.left).toBeGreaterThan(labels[i - 1].right);
      });
    });
  }
});
