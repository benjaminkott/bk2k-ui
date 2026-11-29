import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-chart-waterfall.js";
import type { BkChartWaterfall, WaterfallSelectDetail } from "./bk-chart-waterfall.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}

afterEach(() => (document.body.innerHTML = ""));

const spans = [
  { id: "turn", name: "Turn", start: 0, end: 4000 },
  { id: "a", parent: "turn", name: "search_docs", start: 1000, end: 2000 },
  { id: "b", parent: "turn", name: "answer", start: 2000, end: 4000 },
];

describe("bk-chart-waterfall", () => {
  it("bars scale to start and end; rows are a tree with levels", async () => {
    const el = await mount<BkChartWaterfall>(`<bk-chart-waterfall label="Run"></bk-chart-waterfall>`);
    el.spans = spans;
    await el.updateComplete;
    const rows = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".span")];
    expect(rows.map((r) => r.getAttribute("aria-level"))).toEqual(["1", "2", "2"]);
    expect(rows[0].getAttribute("aria-expanded")).toBe("true");
    const track = rows[1].querySelector<HTMLElement>(".track")!.getBoundingClientRect();
    const bar = rows[1].querySelector<HTMLElement>(".bar")!.getBoundingClientRect();
    expect((bar.left - track.left) / track.width).toBeCloseTo(0.25, 1);
    expect(bar.width / track.width).toBeCloseTo(0.25, 1);
    expect(rows[1].querySelector(".duration")!.textContent).toMatch(/^1(\.0)?\s?s/);
  });

  it("the keyboard moves between rows, closes and opens children and selects", async () => {
    const el = await mount<BkChartWaterfall>(`<bk-chart-waterfall label="Run"></bk-chart-waterfall>`);
    el.spans = spans;
    await el.updateComplete;
    const picked: string[] = [];
    el.addEventListener("select", (e) => picked.push((e as CustomEvent<WaterfallSelectDetail>).detail.span.id));
    el.shadowRoot!.querySelector<HTMLElement>(".span")!.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".span").length).toBe(1);
    await userEvent.keyboard("{ArrowRight}");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".span").length).toBe(3);
    await userEvent.keyboard("{ArrowRight}");
    await el.updateComplete;
    expect((el.shadowRoot!.activeElement as HTMLElement).dataset.id).toBe("a");
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await el.updateComplete;
    expect(picked).toEqual(["b"]);
    expect(el.selected).toBe("b");
    await userEvent.keyboard("{ArrowLeft}");
    await el.updateComplete;
    expect((el.shadowRoot!.activeElement as HTMLElement).dataset.id).toBe("turn");
  });
});
