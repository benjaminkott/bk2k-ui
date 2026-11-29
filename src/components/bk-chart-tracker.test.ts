import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-tracker.js";
import type { BkChartTracker, ChartTrackerItem } from "./bk-chart-tracker.js";
import { mount, press, until } from "../charts/test-utils.js";

const data: ChartTrackerItem[] = Array.from({ length: 30 }, (_, i) => ({
  label: `Oct ${i + 1}`,
  status: i === 4 ? "danger" : i === 9 ? "warning" : i === 12 ? "neutral" : "success",
  detail: i === 4 ? "Outage, 12 min" : undefined,
}));

async function chart(attrs = "") {
  const table = attrs.includes("table");
  attrs = attrs.replace("table", "").trim();
  const el = await mount<BkChartTracker>(`<bk-chart-tracker heading="Uptime" start-label="30 days ago" end-label="Today" ${attrs}></bk-chart-tracker>`, "bk-chart-tracker", (e) => { e.data = data; });
  await until(() => el.shadowRoot!.querySelector(".cell"));
  if (table) { el.table = true; await el.updateComplete; }
  return el;
}
const cells = (el: Element) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".cell")];

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-tracker", () => {
  it("names each cell with its day and status and differs by height, not only by colour", async () => {
    const el = await chart();
    expect(cells(el).length).toBe(30);
    expect(cells(el)[4].getAttribute("aria-label")).toBe("Oct 5, Failure. Outage, 12 min");
    const h = (i: number) => cells(el)[i].getBoundingClientRect().height;
    expect(h(9)).toBeLessThan(h(0));
    expect(h(4)).toBeLessThan(h(9));
    expect(el.shadowRoot!.querySelector(".edges")!.textContent).toContain("Today");
    expect(el.shadowRoot!.querySelector("bk-chart-legend")).not.toBeNull();
  });

  it("has one tab stop, moves with the arrows and shows a tooltip on focus; Esc closes it", async () => {
    const el = await chart();
    expect(cells(el).filter((c) => c.tabIndex === 0).length).toBe(1);
    cells(el)[0].focus();
    await el.updateComplete;
    const row = el.shadowRoot!.querySelector(".plot")!;
    press(row, "ArrowRight");
    await until(() => cells(el)[1].matches(":focus"));
    press(row, "End");
    await until(() => cells(el)[29].matches(":focus"));
    cells(el)[4].focus();
    await el.updateComplete;
    const tip = el.shadowRoot!.querySelector(".tip") as HTMLElement;
    expect(tip.matches(":popover-open")).toBe(true);
    expect(tip.textContent).toContain("Outage, 12 min");
    press(row, "Escape");
    await el.updateComplete;
    expect(tip.matches(":popover-open")).toBe(false);
  });

  it("summarises the share of successes and lists every entry in the table", async () => {
    const el = await chart("table");
    expect(el.shadowRoot!.querySelectorAll("table.data tbody tr").length).toBe(30);
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toBe("Uptime: 93.1% Success in 30 entries. Latest: Success.");
  });
});
