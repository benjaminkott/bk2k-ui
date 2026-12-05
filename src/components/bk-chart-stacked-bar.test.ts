import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-stacked-bar.js";
import type { BkChartStackedBar } from "./bk-chart-stacked-bar.js";
import { mount, press, until } from "../charts/test-utils.js";

const parts = [{ label: "Fresh", value: 60 }, { label: "Stale", value: 30 }, { label: "Never", value: 0 }, { label: "Tiny", value: 10 }];

async function bar(attrs = "") {
  const el = await mount<BkChartStackedBar>(`<bk-chart-stacked-bar heading="Coverage" ${attrs}></bk-chart-stacked-bar>`, "bk-chart-stacked-bar", (e) => (e.data = parts));
  await until(() => el.shadowRoot!.querySelector("path.mark"));
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-stacked-bar", () => {
  it("show-total prints the sum after the bar; a part too small for its number gives it to the legend", async () => {
    const el = await mount<BkChartStackedBar>(`<bk-chart-stacked-bar heading="Salary" show="amount" show-total style="inline-size: 400px"></bk-chart-stacked-bar>`, "bk-chart-stacked-bar", (e) => {
      e.data = [{ label: "Old", value: 4200 }, { label: "Raise", value: 30 }];
    });
    await until(() => el.shadowRoot!.querySelector("path.mark"));
    const root = el.shadowRoot!;
    expect(root.querySelector("[part=total]")!.textContent).toBe("4,230");
    const legend = root.querySelector<HTMLElement & { items: { label: string; value?: string }[] }>("bk-chart-legend")!;
    await until(() => legend.items.some((i) => i.value));
    expect(legend.items.map((i) => i.value)).toEqual([undefined, "30"]);
  });

  it("rest-label names the rest up to max: legend, table, tooltip and keys reach it like a part", async () => {
    const el = await mount<BkChartStackedBar>(`<bk-chart-stacked-bar heading="Salary" show="amount" rest-label="Missing"></bk-chart-stacked-bar>`, "bk-chart-stacked-bar", (e) => {
      e.data = [{ label: "Old", value: 40 }, { label: "Raise", value: 20 }];
      e.max = 100;
    });
    await until(() => el.shadowRoot!.querySelector("path.mark"));
    const root = el.shadowRoot!;
    const legend = root.querySelector<HTMLElement & { items: { label: string }[] }>("bk-chart-legend")!;
    expect(legend.items.map((i) => i.label)).toEqual(["Old", "Raise", "Missing"]);
    const hits = [...root.querySelectorAll(".hit")];
    expect(hits.length).toBe(3);
    expect(hits[2].getAttribute("aria-label")).toBe("Missing: 40 (40%)");
    expect(root.querySelector("text.inside.rest")!.textContent).toBe("40");
    (hits[0] as SVGElement).focus();
    press(hits[0], "End");
    await until(() => root.activeElement === root.querySelector('.hit[data-i="2"]'));
    expect(root.querySelectorAll(".sr-only > table tbody tr").length).toBe(3);
  });

  it("leaves the rest of max empty on the track and gives shares of max", async () => {
    const el = await mount<BkChartStackedBar>(`<bk-chart-stacked-bar heading="Context" variant="thin"></bk-chart-stacked-bar>`, "bk-chart-stacked-bar", (e) => {
      e.data = [{ label: "Used", value: 25 }, { label: "Buffer", value: 25, pattern: "hatched" }];
      e.max = 100;
    });
    await until(() => el.shadowRoot!.querySelector("path.mark"));
    const svgW = el.shadowRoot!.querySelector("svg")!.getBBox().width || el.shadowRoot!.querySelector("svg")!.width.baseVal.value;
    const marks = [...el.shadowRoot!.querySelectorAll<SVGPathElement>("path.mark")];
    const used = marks[0].getBBox().width;
    expect(used / svgW).toBeGreaterThan(0.2);
    expect(used / svgW).toBeLessThan(0.3);
    const track = el.shadowRoot!.querySelector<SVGPathElement>("path.track")!;
    expect(track.getBBox().width / svgW).toBeGreaterThan(0.45);
    expect(marks[1].style.fill).toContain("url(");
    expect(el.shadowRoot!.querySelector("pattern")).not.toBeNull();
    expect(el.shadowRoot!.querySelector(".hit")!.getAttribute("aria-label")).toContain("25");
    expect(el.shadowRoot!.querySelector(".hit")!.getAttribute("aria-label")).toContain("25%");
    const legend = el.shadowRoot!.querySelector("bk-chart-legend");
    if (legend) {
      await (legend as unknown as { updateComplete: Promise<unknown> }).updateComplete;
      expect(legend.shadowRoot!.querySelectorAll(".sw.hatched").length).toBe(1);
    }
  });

  it("draws parts proportionally with a surface gap and nothing for zero", async () => {
    const el = await bar();
    const boxes = ([...el.shadowRoot!.querySelectorAll("path.mark")] as SVGPathElement[]).map((m) => m.getBBox());
    expect(boxes.length).toBe(3);
    expect(boxes[0].width / boxes[1].width).toBeCloseTo(2, 1);
    expect(Math.round(boxes[1].x - (boxes[0].x + boxes[0].width))).toBe(2);
  });

  it("prints a share only inside blocks it fits in", async () => {
    const host = document.createElement("div");
    host.style.width = "200px";
    document.body.append(host);
    const el = document.createElement("bk-chart-stacked-bar");
    el.data = parts;
    host.append(el);
    await until(() => el.shadowRoot!.querySelector("path.mark"));
    const texts = [...el.shadowRoot!.querySelectorAll("text.inside")].map((t) => t.textContent);
    expect(texts).toContain("60%");
    expect(texts).not.toContain("10%"); // 20px block: value stays in tooltip and table
  });

  it("names each part, moves by keyboard and lists everything in the table", async () => {
    const el = await bar();
    const hits = [...el.shadowRoot!.querySelectorAll(".hit")] as SVGElement[];
    expect(hits.map((h) => h.getAttribute("aria-label"))).toEqual(["Fresh: 60 (60%)", "Stale: 30 (30%)", "Tiny: 10 (10%)"]);
    hits[0].focus();
    press(hits[0], "ArrowRight");
    await until(() => el.shadowRoot!.activeElement === el.shadowRoot!.querySelector('.hit[data-i="1"]'));
    // The tooltip renders after the focus move: wait for it instead of reading it at once.
    await until(() => !!el.shadowRoot!.querySelector(".tip")?.textContent?.includes("Stale"));
    expect(el.shadowRoot!.querySelector(".tip")!.textContent).toContain("Stale");
    const rows = el.shadowRoot!.querySelectorAll(".sr-only > table tbody tr");
    expect(rows.length).toBe(4); // the zero part is in the table
  }, 15_000); // Under the load of the full run the focus move and the tooltip can take longer than the default 5 s.

  it("thin and bare: no text, no legend, no heading row", async () => {
    const el = await bar('variant="thin" bare aria-label="Coverage"');
    expect(el.shadowRoot!.querySelector("text.inside")).toBeNull();
    expect(el.shadowRoot!.querySelector("bk-chart-legend")).toBeNull();
    expect(el.shadowRoot!.querySelector(".head")).toBeNull();
    expect(el.shadowRoot!.querySelector("figure")!.getAttribute("aria-label")).toBe("Coverage");
  });

  it("thin: the legend carries the numbers the bar doesn't print", async () => {
    const el = await bar('variant="thin" show="amount"');
    const legend = el.shadowRoot!.querySelector("bk-chart-legend")!;
    await (legend as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const values = [...legend.shadowRoot!.querySelectorAll(".value")].map((v) => v.textContent);
    expect(values).toEqual(["60", "30", "0", "10"]);
    const tall = await bar();
    const tallLegend = tall.shadowRoot!.querySelector("bk-chart-legend")!;
    await (tallLegend as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    expect(tallLegend.shadowRoot!.querySelector(".value")).toBeNull();
  });
});

describe("bk-chart-stacked-bar tones and captions", () => {
  it("colours a part by its tone; color and slot win over tone", async () => {
    const el = await mount<BkChartStackedBar>(`<bk-chart-stacked-bar heading="Tasks"></bk-chart-stacked-bar>`, "bk-chart-stacked-bar", (e) => {
      e.data = [
        { label: "Done", value: 5, tone: "success" },
        { label: "Blocked", value: 2, tone: "danger", slot: 3 },
        { label: "Waiting", value: 2, tone: "attention", color: "rgb(1, 2, 3)" },
        { label: "Open", value: 1 },
      ];
    });
    await until(() => el.shadowRoot!.querySelector("path.mark"));
    const colours = [...el.shadowRoot!.querySelectorAll<SVGGElement>("path.mark")].map((m) => (m.parentElement as unknown as SVGGElement).style.getPropertyValue("--_bk-chart-c"));
    expect(colours[0]).toBe("var(--bk-success-solid)");
    expect(colours[1]).toBe("var(--bk-chart-3)");
    expect(colours[2]).toBe("rgb(1, 2, 3)");
    expect(colours[3]).toBe("var(--bk-chart-4)");
    const fill = getComputedStyle(el.shadowRoot!.querySelector("path.mark")!).fill;
    const probe = document.createElement("div");
    probe.style.color = "var(--bk-success-solid)";
    document.body.append(probe);
    expect(fill).toBe(getComputedStyle(probe).color);
    const legend = el.shadowRoot!.querySelector<HTMLElement & { items: { color?: string }[] }>("bk-chart-legend")!;
    expect(legend.items[0].color).toBe("var(--bk-success-solid)");
  });

  it("shows the caption under the label in the legend, in the name of the part, the tooltip and the table", async () => {
    const el = await mount<BkChartStackedBar>(`<bk-chart-stacked-bar heading="Tasks" show="amount"></bk-chart-stacked-bar>`, "bk-chart-stacked-bar", (e) => {
      e.data = [{ label: "Done", value: 6, tone: "success", caption: "This week: 2" }, { label: "Open", value: 4 }];
    });
    await until(() => el.shadowRoot!.querySelector("path.mark"));
    const root = el.shadowRoot!;
    const legend = root.querySelector("bk-chart-legend")!;
    await (legend as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const caption = legend.shadowRoot!.querySelector<HTMLElement>("[part=caption]")!;
    expect(caption.textContent).toBe("This week: 2");
    const label = caption.previousElementSibling!.getBoundingClientRect(), line = caption.getBoundingClientRect();
    expect(line.top).toBeGreaterThanOrEqual(label.bottom - 0.5);
    expect(Math.round(line.left)).toBe(Math.round(label.left));
    expect(legend.shadowRoot!.querySelectorAll("[part=caption]").length).toBe(1);
    const hits = [...root.querySelectorAll(".hit")];
    expect(hits[0].getAttribute("aria-label")).toBe("Done: 6 (60%), This week: 2");
    expect(hits[1].getAttribute("aria-label")).toBe("Open: 4 (40%)");
    (hits[0] as SVGElement).focus();
    await until(() => !!root.querySelector(".tip")?.textContent?.includes("This week: 2"));
    const head = [...root.querySelectorAll(".sr-only > table thead th")].map((t) => t.textContent);
    expect(head).toContain("Detail");
    const cells = [...root.querySelectorAll(".sr-only > table tbody tr:first-child :is(th, td)")].map((t) => t.textContent);
    expect(cells.at(-1)).toBe("This week: 2");
  });
});

describe("bk-chart-stacked-bar summary", () => {
  it("describes the parts; show-summary shows it and summary replaces it", async () => {
    const el = await bar();
    const p = el.shadowRoot!.querySelector<HTMLElement>("#summary")!;
    expect(p.textContent).toContain("Highest: Fresh (60)");
    expect(p.classList.contains("sr-only")).toBe(true);
    el.showSummary = true;
    el.summary = "Most is fresh.";
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=summary]")!.textContent).toBe("Most is fresh.");
  });
});
