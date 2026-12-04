import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-chart-bar-list.js";
import type { BkChartBarList } from "./bk-chart-bar-list.js";
import { settled } from "../test-utils.js";

async function mount(markup: string, data: BkChartBarList["data"], width = "600px"): Promise<BkChartBarList> {
  const host = document.createElement("div");
  host.style.width = width;
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-chart-bar-list")!;
  el.data = data;
  await settled(host);
  return el;
}
const all = (el: BkChartBarList, sel: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(sel)];
const text = (el: BkChartBarList, sel: string) => all(el, sel).map((n) => n.textContent!.trim());
const rows = [{ label: "Large", description: "Subagents", value: 300 }, { label: "Medium", value: 100 }, { label: "Small", value: 0 }];

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-bar-list", () => {
  it("shows a row's icon, colours its bar and icon, and links its name", async () => {
    const el = await mount(`<bk-chart-bar-list label="Cost"></bk-chart-bar-list>`, [
      { label: "backoffice", value: 3, icon: "folder", color: "rgb(255, 0, 0)", href: "#a" }, { label: "plain", value: 1 }]);
    const [first, second] = all(el, ".row:not(.sr-only)");
    const icon = first.querySelector("bk-icon")!;
    expect(icon.getAttribute("name")).toBe("folder");
    expect(getComputedStyle(icon).color).toBe("rgb(255, 0, 0)");
    expect(getComputedStyle(first.querySelector(".fill")!).backgroundColor).toBe("rgb(255, 0, 0)");
    const link = first.querySelector<HTMLAnchorElement>("a.label")!;
    expect(link.getAttribute("href")).toBe("#a");
    expect(second.querySelector("bk-icon")).toBeNull();
    expect(second.querySelector("a")).toBeNull();
    expect(getComputedStyle(second.querySelector(".fill")!).backgroundColor).not.toBe("rgb(255, 0, 0)");
  });

  it("is a named table: bars to the largest value, shares of the total, values formatted", async () => {
    const el = await mount(`<bk-chart-bar-list label="Cost by model" share value-format='{"style":"currency","currency":"USD"}'></bk-chart-bar-list>`, rows);
    expect(el.shadowRoot!.querySelector("[role=table]")!.getAttribute("aria-label")).toBe("Cost by model");
    expect(text(el, "[role=columnheader]")).toEqual(["Category", "Share", "Value"]);
    expect(all(el, ".fill").map((f) => Math.round(parseFloat(f.style.width)))).toEqual([100, 33, 0]);
    expect(text(el, "[part=share]")).toEqual(["75%", "25%", ""]);
    expect(text(el, "[part=value]")).toEqual(["$300.00", "$100.00", "$0.00"]);
    expect(text(el, "[part=description]")).toEqual(["Subagents"]);
    expect(el.shadowRoot!.querySelector(".bar-cell")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("shows column heads once one is set; total, max and display override the defaults", async () => {
    const el = await mount(`<bk-chart-bar-list label="x" share total="1000" max="600" label-header="Model" value-header="Cost"></bk-chart-bar-list>`,
      [{ label: "Large", value: 300, display: "<$0.01" }]);
    const head = el.shadowRoot!.querySelector(".head")!;
    expect(head.querySelector("[role=columnheader]")!.textContent!.trim()).toBe("Model");
    expect(head.querySelector(".share .sr-only")!.textContent).toBe("Share");
    expect(all(el, ".fill")[0].style.width).toBe("50%");
    expect(text(el, "[part=share]")).toEqual(["30%"]);
    expect(text(el, "[part=value]")).toEqual(["<$0.01"]);
  });

  it("narrow: bar and share give way; empty data says so", async () => {
    const el = await mount(`<bk-chart-bar-list label="x" share></bk-chart-bar-list>`, rows, "300px");
    expect(getComputedStyle(all(el, ".row .bar-cell")[1]).display).toBe("none");
    expect(getComputedStyle(all(el, "[part=share]")[0]).display).toBe("none");
    el.data = [];
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".empty")!.textContent!.trim()).toBe("No data");
  });
});

describe("bk-chart-bar-list summary", () => {
  it("describes the table with a generated summary; show-summary shows it, summary replaces it", async () => {
    const el = await mount(`<bk-chart-bar-list label="Cost"></bk-chart-bar-list>`, rows);
    const p = el.shadowRoot!.querySelector<HTMLElement>("#summary")!;
    expect(p.textContent).toContain("Highest: Large (300)");
    expect(p.classList.contains("sr-only")).toBe(true);
    expect(el.shadowRoot!.querySelector("[role=table]")!.getAttribute("aria-describedby")).toBe("summary");
    el.showSummary = true;
    el.summary = "Large leads.";
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=summary]")!.textContent).toBe("Large leads.");
  });
});
