import { afterEach, describe, expect, it } from "vitest";
import "./bk-grid.js";
import type { BkGrid } from "./bk-grid.js";

afterEach(() => (document.body.innerHTML = ""));

async function mount(width: number, markup: string) {
  const host = document.createElement("div");
  host.style.cssText = `width: ${width}px; --bk-grid-gap: 20px`;
  host.innerHTML = markup;
  document.body.append(host);
  const grid = host.querySelector<BkGrid>("bk-grid")!;
  await grid.updateComplete;
  return grid;
}
const box = (el: Element) => el.getBoundingClientRect();

describe("bk-grid ratio", () => {
  it("gives the items of a row the shares of the ratio", async () => {
    const grid = await mount(1020, `<bk-grid ratio="3:2" min="200px"><div>a</div><div>b</div></bk-grid>`);
    const [a, b] = [...grid.children].map(box);
    expect(a.top).toBe(b.top);
    expect(a.width).toBeCloseTo(600, 0);
    expect(b.width).toBeCloseTo(400, 0);
  });

  it("stacks the items when the narrowest would get less than min", async () => {
    const grid = await mount(480, `<bk-grid ratio="3:2" min="200px"><div>a</div><div>b</div></bk-grid>`);
    const [a, b] = [...grid.children].map(box);
    expect(b.top).toBeGreaterThanOrEqual(a.bottom);
    expect(a.width).toBe(480);
    expect(b.width).toBe(480);
  });

  it("a single item takes the whole row, and nothing runs past a narrow grid", async () => {
    const one = await mount(800, `<bk-grid ratio="3:2"><div>a</div></bk-grid>`);
    expect(box(one.children[0]).width).toBe(800);
    document.body.innerHTML = "";
    const narrow = await mount(150, `<bk-grid ratio="3:2" min="200px"><div>a</div><div>b</div></bk-grid>`);
    for (const el of narrow.children) expect(box(el).width).toBe(150);
  });

  it("a grid in an item keeps its own min: the row still has the shares of the ratio", async () => {
    const grid = await mount(820, `<bk-grid ratio="1:3" min="100px"><div>a</div><bk-grid min="400px"><div>x</div><div>y</div></bk-grid></bk-grid>`);
    const [a, b] = [...grid.children].map(box);
    expect(b.top).toBe(a.top);
    expect(Math.round(a.width)).toBe(200);
    expect(Math.round(b.width)).toBe(600);
  });

  it('align="start" keeps each item at its own height', async () => {
    const markup = (align: string) => `<bk-grid ratio="3:2" min="200px" ${align}><div style="height: 100px">a</div><div>b</div></bk-grid>`;
    const stretch = await mount(1020, markup(""));
    expect(box(stretch.children[1]).height).toBe(100);
    document.body.innerHTML = "";
    const start = await mount(1020, markup('align="start"'));
    expect(box(start.children[1]).height).toBeLessThan(100);
  });
});

describe("bk-grid masonry", () => {
  it("packs items of different heights in columns without a script", async () => {
    const host = document.createElement("div");
    host.style.width = "620px";
    host.innerHTML = `<bk-grid variant="masonry" min="180px"><div style="height: 100px">a</div><div style="height: 40px">b</div><div style="height: 60px">c</div><div style="height: 40px">d</div></bk-grid>`;
    document.body.append(host);
    const grid = host.querySelector("bk-grid")!;
    await grid.updateComplete;
    const display = getComputedStyle(grid).display;
    expect(["grid-lanes", "block"]).toContain(display);
    const lefts = new Set([...grid.children].map((el) => Math.round(el.getBoundingClientRect().left)));
    expect(lefts.size).toBeGreaterThan(1); // items sit in columns
    host.remove();
  });
});
