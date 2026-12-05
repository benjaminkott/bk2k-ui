import { afterEach, describe, expect, it } from "vitest";
import "./bk-grid.js";
import { frames, settled } from "../test-utils.js";

afterEach(() => {
  document.body.innerHTML = "";
});

/** A grid of four items in a box of the given width; the first item spans two columns and two rows. */
async function grid(width: number, attrs = 'min="100px"') {
  document.body.innerHTML = `<div style="width:${width}px"><bk-grid ${attrs} style="--bk-grid-gap:10px;--bk-grid-row:50px">
    <div data-span="2" data-rows="2">a</div><div>b</div><div>c</div><div data-span="4">d</div></bk-grid></div>`;
  await settled();
  await frames(2);
  const el = document.querySelector("bk-grid")!;
  return { el, items: [...el.children] as HTMLElement[] };
}

describe("bk-grid spans", () => {
  it("an item with data-span and data-rows takes two columns and two rows", async () => {
    const { items } = await grid(430); // four columns of 100px
    const a = items[0].getBoundingClientRect();
    const b = items[1].getBoundingClientRect();
    expect(a.width).toBeCloseTo(b.width * 2 + 10, 0);
    expect(a.height).toBeCloseTo(50 * 2 + 10, 0);
  });

  it("a span never asks for more columns than the grid has", async () => {
    const { el, items } = await grid(320); // three columns
    expect(getComputedStyle(el).gridTemplateColumns.split(" ")).toHaveLength(3);
    expect(items[3].getBoundingClientRect().right).toBeLessThanOrEqual(el.getBoundingClientRect().right + 0.5);
    expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
  });

  it("with one column every item takes one cell", async () => {
    const { el, items } = await grid(150);
    expect(getComputedStyle(el).gridTemplateColumns.split(" ")).toHaveLength(1);
    for (const item of items) expect(item.getBoundingClientRect().width).toBeCloseTo(150, 0);
    expect(items[0].getBoundingClientRect().height).toBeCloseTo(50, 0);
  });

  it("a fixed count of two columns keeps a span of four in two columns", async () => {
    const { el, items } = await grid(600, 'cols="2"');
    expect(getComputedStyle(el).gridTemplateColumns.split(" ")).toHaveLength(2);
    expect(items[3].getBoundingClientRect().width).toBeCloseTo(600, 0);
  });
});

describe("bk-grid ratio", () => {
  it("puts --bk-grid-ratio-gap between the items of a ratio row", async () => {
    document.body.innerHTML = `<div style="width:1000px"><bk-grid ratio="2:1" min="200px" style="--bk-grid-ratio-gap:40px">
      <div>a</div><div>b</div></bk-grid></div>`;
    await settled();
    await frames(2);
    const [a, b] = [...document.querySelector("bk-grid")!.children].map((c) => c.getBoundingClientRect());
    expect(b.left - a.right).toBeCloseTo(40, 0);
  });

  it("keeps the ratio when the items are grids with shares of their own", async () => {
    document.body.innerHTML = `<div style="width:1000px"><bk-grid ratio="3:2" min="200px" style="--bk-grid-gap:0px">
      <bk-grid cols="1"><div>a</div></bk-grid><bk-grid ratio="1:1" min="50px"><div>b</div><div>c</div></bk-grid></bk-grid></div>`;
    await settled();
    await frames(2);
    const outer = document.querySelector("bk-grid")!;
    const [a, b] = [...outer.children].map((c) => c.getBoundingClientRect().width);
    expect(a).toBeCloseTo(600, 0);
    expect(b).toBeCloseTo(400, 0);
    const inner = [...outer.children[1].children].map((c) => c.getBoundingClientRect().width);
    expect(inner[0]).toBeCloseTo(inner[1], 0);
  });
});

describe("bk-grid sticky item", () => {
  it("keeps an item with data-sticky in view beside a long neighbour; stacked in one column it scrolls with the others", async () => {
    document.body.innerHTML = `<div style="width:900px"><bk-grid ratio="2:3" align="start" min="200px">
      <div data-sticky>Inputs</div><div style="height:3000px">Results</div></bk-grid></div>`;
    await settled();
    await frames(2);
    const [inputs] = [...document.querySelector("bk-grid")!.children] as HTMLElement[];
    expect(getComputedStyle(inputs).position).toBe("sticky");
    window.scrollTo(0, 1000);
    await frames(1);
    expect(inputs.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    expect(inputs.getBoundingClientRect().top).toBeLessThan(100);
    window.scrollTo(0, 0);
    (document.body.firstElementChild as HTMLElement).style.width = "300px";
    await frames(3);
    expect(getComputedStyle(inputs).position).toBe("static");
  });
});

describe("bk-grid masonry", () => {
  it("packs items of different heights: an item starts at the end of the item above it plus the gap", async () => {
    const heights = [40, 120, 60, 30, 90, 50, 70, 20];
    document.body.innerHTML = `<div style="width:620px"><bk-grid variant="masonry" min="200px" style="--bk-grid-gap:10px">
      ${heights.map((h, i) => `<div style="height:${h}px">${i}</div>`).join("")}</bk-grid></div>`;
    await settled();
    await frames(2);
    const boxes = [...document.querySelector("bk-grid")!.children].map((i) => i.getBoundingClientRect());
    const columns = new Map<number, DOMRect[]>();
    for (const b of boxes) columns.set(Math.round(b.left), [...(columns.get(Math.round(b.left)) ?? []), b]);
    expect(columns.size).toBe(3);
    for (const column of columns.values()) {
      column.sort((a, b) => a.top - b.top);
      for (let i = 1; i < column.length; i++) expect(column[i].top - column[i - 1].bottom).toBeCloseTo(10, 0);
    }
  });

  it("the min attribute sets the width of a column without a style attribute on the host", async () => {
    const { el } = await grid(600, 'min="250px"');
    expect(getComputedStyle(el).gridTemplateColumns.split(" ")).toHaveLength(2);
    expect(el.getAttribute("style")).not.toContain("--bk-grid-min");
  });
});

describe("bk-grid reversed", () => {
  async function pair(width: number, attrs: string) {
    document.body.innerHTML = `<div style="width:${width}px"><bk-grid ${attrs} reversed style="--bk-grid-gap:10px"><div>a</div><div>b</div></bk-grid></div>`;
    await settled();
    await frames(2);
    return [...document.querySelectorAll("bk-grid > div")].map((d) => d.getBoundingClientRect());
  }

  it("a ratio row shows the second item on the start side", async () => {
    const [a, b] = await pair(400, 'ratio="1:1" min="100px"');
    expect(b.left).toBeLessThan(a.left);
  });

  it("stacked items keep the markup order", async () => {
    for (const attrs of ['ratio="1:1" min="300px"', 'min="300px"']) {
      const [a, b] = await pair(320, attrs);
      expect(b.top).toBeGreaterThan(a.top);
      expect(Math.abs(a.left - b.left)).toBeLessThan(1);
    }
  });
});

describe("bk-grid cols is a maximum", () => {
  const count = async (width: number, attrs: string) => {
    document.body.innerHTML = `<div style="width:${width}px"><bk-grid ${attrs}><div>a</div><div>b</div><div>c</div><div>d</div></bk-grid></div>`;
    await settled();
    await frames(2);
    return getComputedStyle(document.querySelector("bk-grid")!).gridTemplateColumns.split(" ").length;
  };
  it("shows cols columns when each is at least min wide", async () => {
    expect(await count(1000, 'cols="3" min="200px"')).toBe(3);
  });
  it("drops columns when a column would be narrower than min", async () => {
    expect(await count(500, 'cols="3" min="200px"')).toBe(2);
    expect(await count(390, 'cols="3" min="200px"')).toBe(1);
  });
  it("keeps one column for cols=1", async () => {
    expect(await count(1000, 'cols="1"')).toBe(1);
  });
});
