import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-calendar.js";
import type { BkChartCalendar } from "./bk-chart-calendar.js";
import { mount, press, until } from "../charts/test-utils.js";

// 2026-10-01 is a Thursday
const data = Array.from({ length: 40 }, (_, i) => ({ day: new Date(2026, 9, 1 + i), n: i % 7 === 0 ? 0 : i % 5 === 0 ? null : i }));

async function chart(attrs = "") {
  const table = attrs.includes("table");
  attrs = attrs.replace("table", "").trim();
  const el = await mount<BkChartCalendar>(`<bk-chart-calendar heading="Commits" x="day" value="n" first-day="1" ${attrs}></bk-chart-calendar>`, "bk-chart-calendar", (e) => { e.data = data; });
  await until(() => el.shadowRoot!.querySelector("rect.cell"));
  if (table) { el.table = true; await el.updateComplete; }
  return el;
}
const cells = (el: Element) => [...el.shadowRoot!.querySelectorAll<SVGElement>("rect.cell")];

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-calendar", () => {
  it("draws one cell per day in whole-week columns starting on the chosen weekday", async () => {
    const el = await chart();
    expect(cells(el).length).toBe(40);
    // Thursday is the fourth row when the week starts on Monday
    const first = cells(el)[0], second = cells(el)[1];
    expect(Number(second.getAttribute("y")) - Number(first.getAttribute("y"))).toBeCloseTo(Number(first.getAttribute("width")) + 2, 0);
    expect(Number(cells(el)[4].getAttribute("y"))).toBeLessThan(Number(first.getAttribute("y"))); // Mon 5 Oct is a row above Thu 1 Oct
    expect(cells(el).some((c) => c.classList.contains("empty"))).toBe(true);
    expect(cells(el)[0].getAttribute("data-level")).toBe("0"); // a 0 is the lowest step, not "no data"
  });

  it("moves a week with the horizontal arrows, a day with the vertical ones, a month with Page keys", async () => {
    const el = await chart();
    cells(el)[10].focus();
    await el.updateComplete;
    const svg = el.shadowRoot!.querySelector("svg")!;
    press(svg, "ArrowRight");
    await until(() => cells(el)[17].matches(":focus"));
    press(svg, "ArrowDown");
    await until(() => cells(el)[18].matches(":focus"));
    press(svg, "PageDown");
    await until(() => cells(el)[18 + 31 - 31 + 0] !== undefined && cells(el).findIndex((c) => c.matches(":focus")) > 18);
    press(svg, "Home");
    await until(() => cells(el)[0].matches(":focus"));
    expect(el.shadowRoot!.querySelector(".tip")!.textContent).toContain("Oct");
  });

  it("lists days with data in the table and summarises the total", async () => {
    const el = await chart("table");
    const rows = el.shadowRoot!.querySelectorAll("table.data tbody tr").length;
    expect(rows).toBeGreaterThan(20);
    expect(rows).toBeLessThan(40);
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toMatch(/Busiest day/);
  });

  it("keeps the direction of the arrows in a right-to-left page: the chart draws from left to right", async () => {
    document.documentElement.dir = "rtl";
    try {
      const el = await chart();
      cells(el)[10].focus();
      await el.updateComplete;
      press(el.shadowRoot!.querySelector("svg")!, "ArrowRight");
      await until(() => cells(el)[17].matches(":focus"));
      expect(cells(el)[17].getBoundingClientRect().left).toBeGreaterThan(cells(el)[10].getBoundingClientRect().left);
    } finally {
      document.documentElement.dir = "";
    }
  });
});
