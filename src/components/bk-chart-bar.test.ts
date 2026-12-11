import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-bar.js";
import "./bk-chart-mark.js";
import type { BkChartBar } from "./bk-chart-bar.js";
import { mount, press, until } from "../charts/test-utils.js";

const data = [
  { q: "Q1", web: 4200, ios: 3100 },
  { q: "Q2", web: 4650, ios: 3380 },
  { q: "Q3", web: 5120, ios: 3510 },
];
const series = [{ key: "web", label: "Web" }, { key: "ios", label: "iOS" }];

async function chart(attrs = "", d: unknown[] = data, s: unknown[] = series) {
  const el = await mount<BkChartBar>(`<bk-chart-bar heading="Users" x="q" ${attrs}></bk-chart-bar>`, "bk-chart-bar", (e) => {
    e.data = d as BkChartBar["data"];
    e.series = s as BkChartBar["series"];
  });
  await until(() => el.shadowRoot!.querySelector("path.mark"));
  return el;
}
const $$ = (el: Element, sel: string) => [...el.shadowRoot!.querySelectorAll(sel)];

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-bar", () => {
  it("lists tooltip-fields in the tooltip, the table and the name of a bar, formatted in the locale", async () => {
    const d = [{ q: "Q1", web: 4200, likes: 1234.5, rate: 0.5 }, { q: "Q2", web: 4650, likes: 99, rate: 0.25 }];
    const el = await chart("", d, [{ key: "web", label: "Web" }]);
    el.tooltipFields = [{ key: "likes", label: "Likes" }, { key: "rate", label: "Rate", format: { style: "percent" } }];
    await el.updateComplete;
    const hit = await until(() => $$(el, ".hit").find((h) => h.getAttribute("aria-label")?.includes("Rate")));
    expect(hit.getAttribute("aria-label")).toContain("Likes 1,234.5, Rate 50%");
    (hit as SVGElement).dispatchEvent(new FocusEvent("focus"));
    const tip = await until(() => { const t = el.shadowRoot!.querySelector(".tip")!.textContent!; return t.includes("Likes") ? t : null; });
    expect(tip).toMatch(/1,234\.5\s*Likes/);
    expect(tip).toMatch(/50%\s*Rate/);
    expect($$(el, "table thead th").map((t) => t.textContent!.trim())).toEqual(["Category", "Web", "Likes", "Rate"]);
    expect($$(el, "table tbody tr")[1].textContent!.replace(/\s+/g, " ")).toContain("99");
  });

  it("reads tooltip-fields from the attribute as a list of keys", async () => {
    const el = await chart(`tooltip-fields="a  b"`);
    expect(el.tooltipFields).toEqual([{ key: "a" }, { key: "b" }]);
  });

  it("draws with a percent value-format that asks for more fraction digits than the ticks have", async () => {
    const d = [{ q: "2017", real: 0.01 }, { q: "2022", real: -0.04 }, { q: "2023", real: 0.001 }];
    const el = await chart(`labels value-format='{"style":"percent","minimumFractionDigits":1,"signDisplay":"exceptZero"}'`, d, [{ key: "real", label: "Real wages" }]);
    expect($$(el, "path.mark").length).toBe(3);
    // The values keep the digits of the app.
    expect($$(el, "text").map((t) => t.textContent!.trim())).toContain("+1.0%");
  });

  it("names a stacked series at the last column only where its segment is tall enough to read as its own", async () => {
    const d = [{ q: "Q1", web: 4200, ios: 3100 }, { q: "Q2", web: 4650, ios: 3380 }, { q: "Q3", web: 5120, ios: 4 }];
    const el = await chart(`mode="stacked"`, d);
    const names = $$(el, "g[aria-hidden] text").map((t) => t.textContent);
    expect(names).toContain("Web");
    expect(names).not.toContain("iOS");
  });

  it("series-labels=none leaves the names of stacked series to the legend", async () => {
    const d = [{ q: "Q1", web: 4200, ios: 3100 }, { q: "Q2", web: 4650, ios: 3380 }];
    const names = (el: Element) => $$(el, "g[aria-hidden] text").map((t) => t.textContent);
    const auto = await chart(`mode="stacked"`, d);
    const none = await chart(`mode="stacked" series-labels="none"`, d);
    expect(names(auto)).toEqual(expect.arrayContaining(["Web", "iOS"]));
    expect(names(none)).not.toContain("Web");
    expect(none.shadowRoot!.querySelector("bk-chart-legend")).not.toBeNull();
  });

  it("keeps long category labels inside the plot, clear of the value axis", async () => {
    const days = Array.from({ length: 12 }, (_, i) => ({ q: `${10 + i} October, Wednesday`, web: 100 + i * 10 }));
    const el = await chart("", days, [series[0]]);
    const svgEl = el.shadowRoot!.querySelector("svg")!;
    const ticks = [...svgEl.querySelectorAll<SVGTextElement>("text.tick")];
    const axisRight = Math.max(...ticks.map((t) => t.getBoundingClientRect().right));
    const labels = [...svgEl.querySelectorAll<SVGTextElement>("g[aria-hidden] text:not(.tick)")].filter((t) => t.textContent);
    const plot = svgEl.getBoundingClientRect();
    expect(labels.length).toBeGreaterThan(0);
    expect(labels[0].getBoundingClientRect().left).toBeGreaterThanOrEqual(axisRight);
    expect(labels.at(-1)!.getBoundingClientRect().right).toBeLessThanOrEqual(plot.right + 0.5);
  });

  // 640px: the labels fit at 12px but not at the drawn 18px. 480px: every other one fits, until the ends move inward.
  for (const width of [640, 480]) it(`thins out category labels by their drawn size, also when it is a calc() (${width}px)`, async () => {
    const days = Array.from({ length: 7 }, (_, i) => ({ q: `${15 + i} Nov, Wed`, web: 100 + i * 10 }));
    const el = await chart(`style="inline-size: ${width}px; --demo-size: 12px; --bk-chart-label-size: calc(var(--demo-size) * 1.5)"`, days, [series[0]]);
    const labels = [...el.shadowRoot!.querySelectorAll<SVGTextElement>("g[aria-hidden] text:not(.tick)")].filter((t) => t.textContent);
    const boxes = labels.map((t) => t.getBoundingClientRect());
    expect(parseFloat(getComputedStyle(labels[0]).fontSize)).toBe(18);
    for (let i = 1; i < boxes.length; i++) expect(boxes[i].left).toBeGreaterThanOrEqual(boxes[i - 1].right);
  });

  // 540px: a plot of about 500px, as in a card of half a page. 420px: the smallest step fits only when the last column
  // has no label.
  for (const [width, least] of [[540, 5], [420, 4]]) it(`shows every n-th day at an even step, each label under the centre of its column (${width}px)`, async () => {
    const days = Array.from({ length: 30 }, (_, i) => ({ q: new Date(Date.UTC(2026, 10, 12 + i)).toISOString().slice(0, 10), web: 10 + i }));
    const el = await chart(`style="inline-size: ${width}px"`, days, [series[0]]);
    const labels = ($$(el, "g[aria-hidden] text:not(.tick)") as SVGTextElement[]).filter((t) => t.textContent);
    const bars = ($$(el, "path.mark") as SVGPathElement[]).map((m) => { const b = m.getBoundingClientRect(); return b.left + b.width / 2; });
    expect(labels.length).toBeGreaterThanOrEqual(least);
    expect(labels.length).toBeLessThan(30);
    const centres = labels.map((t) => { const b = t.getBoundingClientRect(); return b.left + b.width / 2; });
    const index = labels.map((t) => days.findIndex((d) => d.q === t.textContent));
    for (let j = 0; j < labels.length; j++) expect(Math.abs(centres[j] - bars[index[j]])).toBeLessThan(1);
    const steps = index.slice(1).map((v, j) => v - index[j]);
    expect(new Set(steps).size).toBe(1);
    // The smallest step: one column less and two labels would touch.
    const band = bars[1] - bars[0], widest = Math.max(...labels.map((t) => t.getBoundingClientRect().width));
    expect((steps[0] - 1) * band).toBeLessThan(widest + 4);
  });

  it("tilts long names so that every column keeps its label, inside the chart", async () => {
    const names = ["core-patch-checkout", "extension-testing", "extension-health", "backend-module-development", "extension-documentation",
      "content-element-development", "core-issue-triage", "distribution-content", "sitepackage-development"];
    const d = names.map((q, i) => ({ q, web: 10 - i, ios: i }));
    const el = await chart("", d);
    const labels = ($$(el, "g[aria-hidden] text:not(.tick)") as SVGTextElement[]).filter((t) => t.textContent);
    expect(labels.length).toBe(names.length);
    expect(labels.every((t) => t.getAttribute("transform")?.startsWith("rotate(-45"))).toBe(true);
    expect(labels.map((t) => t.textContent)).toContain("core-patch-checkout");
    const box = el.shadowRoot!.querySelector("svg")!.getBoundingClientRect();
    for (const t of labels) {
      const b = t.getBoundingClientRect();
      expect(b.left).toBeGreaterThanOrEqual(box.left);
      expect(b.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
    }
  });

  it("thins out names with a second label instead of tilting them", async () => {
    const names = ["core-patch-checkout", "extension-testing", "extension-health", "backend-module-development", "extension-documentation", "core-issue-triage"];
    const d = names.map((q, i) => ({ q, web: 10 - i, when: `Day ${i}` }));
    const el = await chart(`detail="when"`, d, [series[0]]);
    const labels = ($$(el, "g[aria-hidden] text:not(.tick):not(.detail)") as SVGTextElement[]).filter((t) => t.textContent);
    expect(labels.length).toBeLessThan(names.length);
    expect(labels.some((t) => t.hasAttribute("transform"))).toBe(false);
  });

  it("draws one bar per value, colours by slot and caps the thickness", async () => {
    const el = await chart();
    const marks = $$(el, "path.mark") as SVGPathElement[];
    expect(marks.length).toBe(6);
    expect(marks[0].getAttribute("style")).toContain("--bk-chart-1");
    expect(marks[1].getAttribute("style")).toContain("--bk-chart-2");
    for (const m of marks) expect(m.getBBox().width).toBeLessThanOrEqual(24.01);
  });

  it("has a value axis with round ticks from zero", async () => {
    const el = await chart();
    const ticks = ($$(el, "text.tick") as SVGTextElement[]).map((t) => t.textContent);
    expect(ticks[0]).toBe("0");
    expect(ticks).toContain("6,000");
  });

  it("shows a legend for two or more series and none for one", async () => {
    const two = await chart();
    const legend = two.shadowRoot!.querySelector("bk-chart-legend")!;
    expect(legend.items.map((i) => i.label)).toEqual(["Web", "iOS"]);
    document.body.innerHTML = "";
    const one = await chart("", data, [series[0]]);
    expect(one.shadowRoot!.querySelector("bk-chart-legend")).toBeNull();
  });

  it("names every bar and moves focus and tooltip with the arrow keys", async () => {
    const el = await chart();
    const hits = $$(el, ".hit") as SVGElement[];
    expect(hits[0].getAttribute("role")).toBe("img");
    expect(hits[0].getAttribute("aria-label")).toBe("Q1, Web: 4,200");
    expect(hits.filter((h) => h.getAttribute("tabindex") === "0").length).toBe(1);
    hits[0].focus();
    await el.updateComplete;
    const tip = el.shadowRoot!.querySelector(".tip") as HTMLElement;
    expect(tip.matches(":popover-open")).toBe(true);
    expect(tip.textContent).toContain("Q1");
    press(hits[0], "ArrowRight");
    await until(() => el.shadowRoot!.activeElement?.getAttribute("data-i") === "1");
    expect(tip.textContent).toContain("Q2");
    press(el.shadowRoot!.activeElement!, "ArrowDown");
    await until(() => el.shadowRoot!.activeElement?.getAttribute("aria-label") === "Q2, iOS: 3,380");
    press(el.shadowRoot!.activeElement!, "End");
    await until(() => el.shadowRoot!.activeElement?.getAttribute("data-i") === "2");
    (el.shadowRoot!.activeElement as SVGElement).blur();
    await el.updateComplete;
    expect(tip.matches(":popover-open")).toBe(false);
  });

  it("ends the scale of a minimal chart at the data, so the longest bar fills the plot", async () => {
    const d = [7, 22, 18, 5, 6].map((web, i) => ({ q: `B${i}`, web }));
    const el = await chart('variant="minimal"', d, [{ key: "web", label: "Web" }]);
    const svg = el.shadowRoot!.querySelector("svg")!;
    const tops = [...svg.querySelectorAll<SVGPathElement>("path.mark")].map((p) => p.getBBox().y);
    // The top of the plot is half a line of text below the top of the chart; a rounded scale (0 to 40) leaves half the plot empty.
    expect(Math.min(...tops)).toBeLessThan(12);
  });

  it("keeps the hidden data table out of the layout on a narrow screen", async () => {
    const long = data.map((r, i) => ({ ...r, q: `A very long category name that does not wrap ${i}` }));
    const el = await chart("", long);
    const box = el.shadowRoot!.querySelector(".sr-only")!.getBoundingClientRect();
    expect(box.width).toBeLessThanOrEqual(1);
    expect(el.shadowRoot!.querySelector(".sr-only > table")!.getBoundingClientRect().width).toBeGreaterThan(1);
  });

  it("keeps a hidden data table and toggles a visible one", async () => {
    const el = await chart('x-label="Quarter"');
    const hidden = el.shadowRoot!.querySelector(".sr-only > table")!;
    expect([...hidden.querySelectorAll("thead th")].map((t) => t.textContent)).toEqual(["Quarter", "Web", "iOS"]);
    expect(hidden.querySelectorAll("tbody tr").length).toBe(3);
    const toggle = el.shadowRoot!.querySelector(".toggle") as HTMLButtonElement;
    expect(toggle.textContent!.trim()).toBe("Show as table");
    toggle.click();
    await el.updateComplete;
    expect(el.table).toBe(true);
    expect(el.shadowRoot!.querySelector("table.data")).not.toBeNull();
    expect(el.shadowRoot!.querySelector("svg")).toBeNull();
    expect((el.shadowRoot!.querySelector(".toggle") as HTMLElement).textContent!.trim()).toBe("Show as chart");
    const rows = el.shadowRoot!.querySelectorAll("table.data tbody tr");
    expect(getComputedStyle(rows[0].firstElementChild!).borderBottomStyle).toBe("solid");
    expect(getComputedStyle(rows[rows.length - 1].firstElementChild!).borderBottomStyle).toBe("none");
  });

  it("names the figure by its heading", async () => {
    const el = await chart();
    const fig = el.shadowRoot!.querySelector("figure")!;
    expect(el.shadowRoot!.getElementById(fig.getAttribute("aria-labelledby")!)!.textContent).toBe("Users");
  });

  it("stacks with totals and normalises to 100 % in percent mode", async () => {
    const el = await chart("mode=\"stacked\"");
    const hidden = el.shadowRoot!.querySelector(".sr-only > table")!;
    expect(hidden.querySelector("tbody tr")!.lastElementChild!.textContent).toBe("7,300");
    document.body.innerHTML = "";
    const pct = await chart("mode=\"percent\"");
    expect(($$(pct, "text.tick") as SVGTextElement[]).map((t) => t.textContent)).toContain("100%");
    expect(($$(pct, ".hit")[0] as SVGElement).getAttribute("aria-label")).toMatch(/^Q1, Web: 57\.5% \(4,200\)$/);
  });

  it("lays out horizontal bars and grows from zero for negatives", async () => {
    const el = await chart('orientation="horizontal"', [{ q: "A", v: 5 }, { q: "B", v: -3 }], [{ key: "v", label: "V" }]);
    const [a, b] = ($$(el, "path.mark") as SVGPathElement[]).map((m) => m.getBBox());
    expect(Math.round(a.x)).toBe(Math.round(b.x + b.width)); // both meet at the zero line
  });

  it("formats in the element's locale", async () => {
    const host = document.createElement("div");
    host.lang = "de";
    document.body.append(host);
    const el = document.createElement("bk-chart-bar");
    el.x = "q";
    el.data = data;
    el.series = series;
    host.append(el);
    await until(() => el.shadowRoot!.querySelector(".hit"));
    expect(el.shadowRoot!.querySelector(".hit")!.getAttribute("aria-label")).toBe("Q1, Web: 4.200");
    expect(el.shadowRoot!.querySelector("table caption")!.textContent).toBe("Diagrammdaten");
  });

  it("draws a single series in the app accent, several in categorical slots", async () => {
    const el = await chart("", data, [series[0]]);
    const marks = $$(el, "path.mark");
    expect(marks[0].getAttribute("style")).toContain("--bk-chart-single");
    const pinned = await chart("", data, [{ ...series[0], slot: 3 }]);
    expect($$(pinned, "path.mark")[0].getAttribute("style")).toContain("--bk-chart-3");
  });

  it("minimal: baseline and categories only, no grid and no value ticks", async () => {
    const el = await chart('variant="minimal" labels', data, [series[0]]);
    expect($$(el, "line.grid").length).toBe(0);
    expect($$(el, "text.tick").length).toBe(0);
    expect($$(el, "line.axis").length).toBe(1);
    expect($$(el, "text.value-label").length).toBe(3);
  });
});

const k = (target: Element, key: string, shiftKey = false) => target.dispatchEvent(new KeyboardEvent("keydown", { key, shiftKey, bubbles: true, composed: true }));

describe("bk-chart-bar marks, comparison, selection and summary", () => {
  it("draws value and category marks (both orientations) and widens the axis", async () => {
    const el = await mount<BkChartBar>(`<bk-chart-bar heading="Users" x="q">
      <bk-chart-mark value="9000" label="Goal"></bk-chart-mark>
      <bk-chart-mark axis="category" value="Q2" label="Launch"></bk-chart-mark>
      <bk-chart-mark axis="category" from="Q2" to="Q3" label="Promo"></bk-chart-mark>
    </bk-chart-bar>`, "bk-chart-bar", (e) => { e.data = data as BkChartBar["data"]; e.series = series as BkChartBar["series"]; });
    await until(() => el.shadowRoot!.querySelector(".mark-line"));
    expect(el.shadowRoot!.querySelectorAll(".mark-line").length).toBe(2);
    expect(el.shadowRoot!.querySelectorAll(".mark-band").length).toBe(1);
    expect($$(el, "text.tick").map((t) => t.textContent)).toContain("10K");
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toContain("Goal at 9,000");
    el.orientation = "horizontal";
    await el.updateComplete;
    await until(() => el.shadowRoot!.querySelector(".mark-band"));
    const band = el.shadowRoot!.querySelector(".mark-band")!;
    expect(Number(band.getAttribute("width"))).toBeGreaterThan(Number(band.getAttribute("height"))); // a category band runs across the plot
  });

  it("draws an outlined ghost bar for the previous period and lists the change", async () => {
    const el = await chart(`compare-label="Last year"`, data, [series[0]]);
    el.compare = data.map((r) => ({ web: r.web * 0.8 }));
    await el.updateComplete;
    await until(() => el.shadowRoot!.querySelector("path.ghost"));
    expect($$(el, "path.ghost").length).toBe(3);
    expect($$(el, "path.mark").length).toBe(3);
    expect(el.shadowRoot!.querySelector("bk-chart-legend")!.shadowRoot!.textContent).toContain("Last year");
    const hit = el.shadowRoot!.querySelector<SVGElement>(".hit")!;
    hit.focus();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".tip")!.textContent).toMatch(/Last year/);
    expect(el.shadowRoot!.querySelector(".tip")!.textContent).toContain("+25%");
  });

  it("selects categories with Shift + arrows and Enter, zooms and resets", async () => {
    const el = await chart("selectable", data, [series[0]]);
    const events: CustomEvent[] = [];
    el.addEventListener("select", (e) => events.push(e as CustomEvent));
    const hit = (i: number) => el.shadowRoot!.querySelector<SVGElement>(`.hit[data-i="${i}"]`)!;
    hit(0).focus();
    k(hit(0), "ArrowRight", true);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".selection")).not.toBeNull();
    k(hit(1), "Enter");
    await el.updateComplete;
    expect(events[0].detail).toMatchObject({ from: "Q1", to: "Q2", fromIndex: 0, toIndex: 1 });
    expect($$(el, ".hit").length).toBe(2);
    el.reset();
    await el.updateComplete;
    expect($$(el, ".hit").length).toBe(3);
  });

  it("summarises the categories in one line", async () => {
    const el = await chart("", data, [series[0]]);
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toBe("Web: 3 categories. Highest: Q3 (5,120). Lowest: Q1 (4,200).");
  });
});

describe("bk-chart-bar clickable categories", () => {
  const days = [
    { day: "Mon", date: "2026-11-30", prints: 4 }, { day: "Tue", date: "2026-12-01", prints: 7 },
    { day: "Wed", date: "2026-12-02", prints: 2 },
  ];
  const strip = async (attrs: string) => {
    const el = await mount<BkChartBar>(`<bk-chart-bar aria-label="Prints per day" x="day" ${attrs}></bk-chart-bar>`, "bk-chart-bar", (e) => {
      e.data = days;
      e.series = [{ key: "prints", label: "Prints" }];
    });
    await until(() => el.shadowRoot!.querySelector(".cat"));
    return el;
  };

  it("href renders a real link per category from the template, named by the category and its value", async () => {
    const el = await strip(`href="?day={date}&name={x}" current="Tue"`);
    const links = $$(el, "a.cat") as HTMLAnchorElement[];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["?day=2026-11-30&name=Mon", "?day=2026-12-01&name=Tue", "?day=2026-12-02&name=Wed"]);
    expect(links[0].getAttribute("aria-label")).toContain("Mon");
    expect(links[0].getAttribute("aria-label")).toContain("4");
    expect(links.map((a) => a.getAttribute("aria-current"))).toEqual([null, "page", null]);
    // The links are in the tab order; the bars of the other days rest.
    expect(links.every((a) => a.tabIndex === 0)).toBe(true);
    expect($$(el, "path.mark.rest")).toHaveLength(2);
    // The link covers the band of its day, the label included.
    const plot = el.shadowRoot!.querySelector("svg")!.getBoundingClientRect();
    expect(Math.round(links[1].getBoundingClientRect().height)).toBe(Math.round(plot.height));
  });

  it("a click on a link fires a cancelable navigate", async () => {
    const { userEvent } = await import("vitest/browser");
    const el = await strip(`href="?day={date}"`);
    const seen: string[] = [];
    el.addEventListener("navigate", (e) => { seen.push((e as CustomEvent<{ href: string }>).detail.href); e.preventDefault(); });
    await userEvent.click(($$(el, "a.cat") as HTMLElement[])[2]);
    expect(seen).toEqual(["?day=2026-12-02"]);
  });

  it("clickable: a click, Enter and Space fire select with the category; it becomes current unless the app cancels", async () => {
    const { userEvent } = await import("vitest/browser");
    const el = await strip("clickable");
    const got: unknown[] = [];
    el.addEventListener("select", (e) => got.push((e as CustomEvent).detail.category));
    const buttons = () => $$(el, "button.cat") as HTMLButtonElement[];
    expect(el.shadowRoot!.querySelector(".cats")!.getAttribute("role")).toBe("toolbar");
    expect(buttons().map((b) => b.tabIndex)).toEqual([0, -1, -1]);
    await userEvent.click(buttons()[1]);
    await el.updateComplete;
    expect(got).toEqual(["Tue"]);
    expect(el.current).toBe("Tue");
    expect(buttons()[1].getAttribute("aria-current")).toBe("true");
    // Arrow keys move the focus (roving tabindex); Enter and Space choose.
    buttons()[1].focus();
    await userEvent.keyboard("{ArrowRight}");
    await el.updateComplete;
    expect(el.shadowRoot!.activeElement).toBe(buttons()[2]);
    expect(buttons().map((b) => b.tabIndex)).toEqual([-1, -1, 0]);
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{Home}");
    await el.updateComplete;
    el.addEventListener("select", (e) => e.preventDefault(), { once: true });
    await userEvent.keyboard(" ");
    await el.updateComplete;
    expect(got).toEqual(["Tue", "Wed", "Mon"]);
    expect(el.current).toBe("Wed");
  });

  it("without href and clickable the bars stay one tab stop of marks", async () => {
    const el = await chart(`current="Q2"`);
    expect(el.shadowRoot!.querySelector(".cat")).toBeNull();
    expect($$(el, ".hit[tabindex='0']")).toHaveLength(1);
    // current still draws the chosen category.
    expect($$(el, "path.mark.rest")).toHaveLength(4);
  });
});

describe("bk-chart-bar links of a week, missing values and the second label", () => {
  // The days after Thu have no value yet. `url` is the own address of each row.
  const week = [
    { day: "Mon", date: "2026-11-30", when: "Nov 30", url: "/days/mon", views: 4 },
    { day: "Tue", date: "2026-12-01", when: "Dec 1", url: "/days/tue", views: 7 },
    { day: "Wed", date: "2026-12-02", when: "Dec 2", url: "/days/wed", views: 2 },
    { day: "Thu", date: "2026-12-03", when: "Dec 3", url: null, views: 5 },
    { day: "Fri", date: "2026-12-04", when: "Dec 4", url: "/days/fri", views: null },
    { day: "Sat", date: "2026-12-05", when: "Dec 5", url: "/days/sat", views: null },
  ];
  const strip = async (attrs: string, wrap = (m: string) => m) => {
    const el = await mount<BkChartBar>(wrap(`<bk-chart-bar aria-label="Views per day" x="day" detail="when" labels ${attrs}></bk-chart-bar>`), "bk-chart-bar", (e) => {
      e.data = week;
      e.series = [{ key: "views", label: "Views" }];
    });
    await until(() => el.shadowRoot!.querySelector(".cat"));
    return el;
  };
  const links = (el: Element) => $$(el, "a.cat") as HTMLAnchorElement[];

  it("a day without a value has no link: an image whose name says that it has no value", async () => {
    const el = await strip(`href="?day={date}"`);
    expect(links(el).map((a) => a.getAttribute("href"))).toEqual(["?day=2026-11-30", "?day=2026-12-01", "?day=2026-12-02", "?day=2026-12-03"]);
    const empty = $$(el, "div.cat") as HTMLElement[];
    expect(empty.map((d) => d.getAttribute("role"))).toEqual(["img", "img"]);
    expect(empty[0].getAttribute("aria-label")).toBe("Fri, Dec 4, Views: no value");
    expect(empty.every((d) => !d.hasAttribute("tabindex"))).toBe(true);
    // No bar for a missing value: a short outline at the baseline instead.
    expect($$(el, "path.mark")).toHaveLength(4);
    expect($$(el, "path.stub")).toHaveLength(2);
  });

  it("names each link by the day, its second label and its value, and shows the second label under the day", async () => {
    const el = await strip(`href="?day={date}"`);
    expect(links(el)[1].getAttribute("aria-label")).toBe("Tue, Dec 1, Views: 7");
    expect($$(el, "text.detail").map((t) => t.textContent)).toEqual(week.map((d) => d.when));
    const day = $$(el, "text").find((t) => t.textContent === "Tue")!.getBoundingClientRect();
    const date = $$(el, "text.detail")[1].getBoundingClientRect();
    expect(date.top).toBeGreaterThanOrEqual(day.bottom - 1);
    expect(Math.abs((date.left + date.right) / 2 - (day.left + day.right) / 2)).toBeLessThan(1);
    // The data table has a column for the second label.
    const head = [...el.shadowRoot!.querySelectorAll(".sr-only > table thead th")].map((th) => th.textContent?.trim());
    expect(head).toEqual(["Category", "Detail", "Views"]);
  });

  it("a template of one field takes the address of each row as it is; a row without it has no link", async () => {
    const el = await strip(`href="{url}"`);
    expect(links(el).map((a) => a.getAttribute("href"))).toEqual(["/days/mon", "/days/tue", "/days/wed"]);
    expect(el.shadowRoot!.querySelector("div.cat[data-i='3']")!.getAttribute("aria-label")).toBe("Thu, Dec 3, Views: 5");
  });

  it("resolves each address with the link resolver of the app", async () => {
    const { setLinkResolver } = await import("../links.js");
    setLinkResolver((h) => (h.startsWith("/") ? `/de${h}` : h));
    try {
      const el = await strip(`href="{url}"`);
      expect(links(el).map((a) => a.getAttribute("href"))).toEqual(["/de/days/mon", "/de/days/tue", "/de/days/wed"]);
    } finally {
      setLinkResolver(undefined);
    }
  });

  it.each(["light", "dark"])("marks the current day with aria-current and a mark under its labels that keeps 3:1 in %s", async (theme) => {
    const { contrast, over, parseColor } = await import("../internal/color/oklch.js");
    document.documentElement.setAttribute("data-theme", theme);
    document.body.style.background = "var(--bk-ground)";
    try {
      const el = await strip(`href="?day={date}" current="Tue"`);
      expect(links(el).map((a) => a.getAttribute("aria-current"))).toEqual([null, "page", null, null]);
      const marks = $$(el, "rect.current-mark");
      expect(marks).toHaveLength(1);
      const mark = marks[0].getBoundingClientRect();
      const date = $$(el, "text.detail")[1].getBoundingClientRect();
      expect(mark.top).toBeGreaterThanOrEqual(date.bottom - 1);
      expect(Math.abs((mark.left + mark.right) / 2 - (date.left + date.right) / 2)).toBeLessThan(1);
      expect(mark.width).toBeGreaterThanOrEqual(date.width - 1);
      expect(mark.bottom).toBeLessThanOrEqual(el.shadowRoot!.querySelector("svg")!.getBoundingClientRect().bottom);
      const bg = parseColor(getComputedStyle(document.body).backgroundColor)!;
      const fill = over(parseColor(getComputedStyle(marks[0]).fill)!, bg);
      expect(contrast(fill, bg)).toBeGreaterThanOrEqual(3);
    } finally {
      document.documentElement.removeAttribute("data-theme");
      document.body.style.background = "";
    }
  });

  it("draws the mark in Highlight in forced colours", async () => {
    const { cdp } = await import("vitest/browser");
    const session = cdp();
    await session.send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    try {
      const el = await strip(`href="?day={date}" current="Tue"`);
      const probe = document.createElement("span");
      probe.style.color = "Highlight";
      document.body.append(probe);
      expect(getComputedStyle(el.shadowRoot!.querySelector("rect.current-mark")!).fill).toBe(getComputedStyle(probe).color);
    } finally {
      await session.send("Emulation.setEmulatedMedia", { features: [] });
    }
  });

  it("clickable: a day without a value has no button, and the arrow keys skip it", async () => {
    const { userEvent } = await import("vitest/browser");
    const el = await strip("clickable");
    const buttons = () => $$(el, "button.cat") as HTMLButtonElement[];
    expect(buttons().map((b) => Number(b.dataset.i))).toEqual([0, 1, 2, 3]);
    buttons()[3].focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(el.shadowRoot!.activeElement).toBe(buttons()[3]);
    await userEvent.keyboard("{Home}");
    await until(() => el.shadowRoot!.activeElement === buttons()[0]);
  });

  it("keeps the direction of the arrows in a right-to-left page: the chart draws from left to right", async () => {
    const { userEvent } = await import("vitest/browser");
    document.documentElement.dir = "rtl";
    try {
      const el = await strip(`href="?day={date}"`);
      links(el)[1].focus();
      await userEvent.keyboard("{ArrowRight}");
      await until(() => links(el)[2].matches(":focus"));
      expect(links(el)[2].getBoundingClientRect().left).toBeGreaterThan(links(el)[1].getBoundingClientRect().left);
      // The links are in the order of the drawing, so Tab follows it too.
      expect(links(el).map((a) => Number(a.dataset.i))).toEqual([0, 1, 2, 3]);
      await userEvent.keyboard("{End}");
      await until(() => links(el)[3].matches(":focus"));
    } finally {
      document.documentElement.dir = "";
    }
  });

  it("says that a day has no value in German", async () => {
    const el = await strip(`href="?day={date}"`, (m) => `<div lang="de">${m}</div>`);
    expect($$(el, "div.cat")[0].getAttribute("aria-label")).toBe("Fri, Dec 4, Views: kein Wert");
  });
});

describe("bk-chart-bar with a line series", () => {
  const months = [{ q: "Jan", revenue: 4000, margin: 0.2 }, { q: "Feb", revenue: 5000, margin: 0.25 }, { q: "Mar", revenue: 4500, margin: null }];
  const combo = [{ key: "revenue", label: "Revenue" }, { key: "margin", label: "Margin", type: "line", axis: "end", format: { style: "percent" } }];

  it("draws the line over the bars, with its own axis at the end and its own format", async () => {
    const el = await chart(``, months, combo);
    expect($$(el, "path.mark").length).toBe(3);
    const line = el.shadowRoot!.querySelector<SVGPathElement>("path.series-line")!;
    expect(line.getAttribute("d")!.match(/[ML]/g)).toEqual(["M", "L"]);
    expect($$(el, "circle.dot").length).toBe(2);
    const ticks = $$(el, "text.tick").map((t) => t.textContent!);
    expect(ticks.some((t) => t.endsWith("%"))).toBe(true);
    // The end ticks stand on the gridlines of the start axis.
    const ys = (anchor: string) => $$(el, `text.tick[text-anchor="${anchor}"]`).map((t) => Math.round(Number(t.getAttribute("y")) * 100) / 100).sort((a, b) => a - b);
    expect(ys("start")).toEqual(ys("end"));
    const hits = $$(el, ".hit");
    expect(hits.map((h) => h.getAttribute("aria-label"))).toContain("Feb, Margin: 25%");
    expect(hits.map((h) => h.getAttribute("aria-label"))).toContain("Mar, Margin: no value");
    expect($$(el, "table tbody tr")[0].textContent!.replace(/\s+/g, " ")).toContain("20%");
    const legend = el.shadowRoot!.querySelector<HTMLElement & { items: { marker?: string }[] }>("bk-chart-legend")!;
    expect(legend.items.map((i) => i.marker)).toEqual([undefined, "line"]);
  });

  it("keeps the line out of the stack and its total", async () => {
    const el = await chart(`mode="stacked"`, months, [{ key: "revenue", label: "Revenue" }, { key: "margin", label: "Margin", type: "line", axis: "end" }]);
    expect($$(el, "path.mark").length).toBe(3);
    expect($$(el, "table thead th").map((t) => t.textContent!.trim())).toEqual(["Category", "Revenue", "Margin"]);
  });

  it("draws every series as bars in a horizontal chart", async () => {
    const el = await chart(`orientation="horizontal"`, months, combo);
    expect(el.shadowRoot!.querySelector("path.series-line")).toBeNull();
    expect($$(el, "path.mark").length).toBe(5);
  });
});
