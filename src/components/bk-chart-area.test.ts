import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-area.js";
import type { BkChartArea } from "./bk-chart-area.js";
import { mount, until } from "../charts/test-utils.js";

const data = Array.from({ length: 8 }, (_, i) => ({ date: new Date(2026, 9, 1 + i), direct: 100 + i * 5, search: 200 + i * 10, referral: i === 3 ? null : 50 }));
const series = [{ key: "direct", label: "Direct" }, { key: "search", label: "Search" }, { key: "referral", label: "Referral" }];

async function chart(attrs = "") {
  const table = attrs.includes("table");
  attrs = attrs.replace("table", "").trim();
  const el = await mount<BkChartArea>(`<bk-chart-area heading="Traffic" x="date" ${attrs}></bk-chart-area>`, "bk-chart-area", (e) => {
    e.data = data as BkChartArea["data"];
    e.series = series;
  });
  await until(() => el.shadowRoot!.querySelector("path.layer"));
  if (table) { el.table = true; await el.updateComplete; }
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-area", () => {
  it("stacks one layer per series and lists every layer and the total in the tooltip", async () => {
    const el = await chart();
    expect(el.shadowRoot!.querySelectorAll("path.layer").length).toBe(3);
    expect(el.shadowRoot!.querySelector("bk-chart-legend")).not.toBeNull();
    const band = el.shadowRoot!.querySelector<SVGElement>(`.band[data-i="1"]`)!;
    band.focus();
    await el.updateComplete;
    const tip = el.shadowRoot!.querySelector(".tip")!.textContent!;
    for (const t of ["Direct", "Search", "Referral", "Total", "365"]) expect(tip).toContain(t);
  });

  it("stacks to 100 percent with variant=percent", async () => {
    const el = await chart(`variant="percent"`);
    const ticks = [...el.shadowRoot!.querySelectorAll("text.tick")].map((t) => t.textContent);
    expect(ticks).toContain("100%");
    const band = el.shadowRoot!.querySelector<SVGElement>(`.band[data-i="0"]`)!;
    band.focus();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".tip")!.textContent).toMatch(/\d+(\.\d)?%/);
  });

  it("adds a total column to the table and summarises the layers", async () => {
    const el = await chart("table");
    const head = [...el.shadowRoot!.querySelectorAll("table.data thead th")].map((t) => t.textContent);
    expect(head).toEqual(["Category", "Direct", "Search", "Referral", "Total"]);
    expect(el.shadowRoot!.querySelector("#summary")!.textContent).toContain("3 layers. Largest: Search");
  });
});
