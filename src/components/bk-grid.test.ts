import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import "./bk-grid.js";
import "./bk-stack.js";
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
  it("updates spans when min or cols changes without resizing the container", async () => {
    const { el, items } = await grid(430);
    el.min = "250px";
    await el.updateComplete;
    expect(el.matches(":state(cols-1)")).toBe(true);
    expect(items[0].getBoundingClientRect().width).toBeCloseTo(430, 0);
    el.min = "100px";
    el.cols = 2;
    await el.updateComplete;
    expect(el.matches(":state(cols-2)")).toBe(true);
    expect(items[3].getBoundingClientRect().width).toBeCloseTo(430, 0);
  });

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

/** The pixels of an element as RGBA rows: a screenshot drawn on a canvas. */
async function pixels(el: Element) {
  // Without a file, the screenshot comes back as a base64 string.
  const shot: unknown = await page.screenshot({ element: el, base64: true, save: false });
  const img = new Image();
  img.src = `data:image/png;base64,${typeof shot === "string" ? shot : (shot as { base64: string }).base64}`;
  await img.decode();
  const g = document.createElement("canvas").getContext("2d")!;
  g.canvas.width = img.width;
  g.canvas.height = img.height;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, img.width, img.height).data;
  // A line pixel is red: the test gives the lines pure red on a white frame.
  const red = (x: number, y: number) => { const i = (y * img.width + x) * 4; return d[i] > 200 && d[i + 1] < 80 && d[i + 2] < 80; };
  return { width: img.width, height: img.height, red };
}

/** The lengths of the runs of line pixels along one row (or one column) of the picture. */
function runs(length: number, isLine: (k: number) => boolean) {
  const out: number[] = [];
  let run = 0;
  for (let k = 0; k <= length; k++) {
    if (k < length && isLine(k)) run++;
    else if (run) { out.push(run); run = 0; }
  }
  return out;
}

describe("bk-grid divided", () => {
  // Odd widths give columns on fractions of a pixel: the lines must still be one pixel.
  for (const [width, columns, count] of [[401, 3, 5], [291, 2, 3]] as const) {
    it(`${columns} columns: neighbours share one hairline, and the empty cell of the last row stays blank`, async () => {
      document.body.innerHTML = `<div style="width:${width}px; padding: 3px; background: #fff">
        <bk-grid variant="divided" min="120px" style="--bk-grid-line: rgb(255 0 0); --bk-grid-bg: #fff; --bk-grid-radius: 0px; --bk-grid-cell-padding: 8px">
        ${Array.from({ length: count }, () => `<div style="height: 40px"></div>`).join("")}</bk-grid></div>`;
      await settled();
      await frames(2);
      const el = document.querySelector("bk-grid")!;
      expect(getComputedStyle(el).gridTemplateColumns.split(" ")).toHaveLength(columns);
      const cells = [...el.children].map((c) => c.getBoundingClientRect());
      const frame = el.getBoundingClientRect();
      const { width: w, height: h, red } = await pixels(el);
      // Across the first row: the frame, a line between each two cells, the frame. Every line is one pixel.
      const y = Math.round(cells[0].top + cells[0].height / 2 - frame.top);
      expect(runs(w, (x) => red(x, y))).toEqual(Array(columns + 1).fill(1));
      // Down the first column: the frame, a line between the two rows, the frame.
      const x = Math.round(cells[0].left + cells[0].width / 2 - frame.left);
      expect(runs(h, (k) => red(x, k))).toEqual([1, 1, 1]);
      // The empty cell at the end of the last row has no line in it: only the frame on its outer edges.
      const last = cells[count - 1];
      const ey = Math.round(last.top + last.height / 2 - frame.top);
      const emptyStart = Math.round(last.right - frame.left) + 2;
      for (let ex = emptyStart; ex < w - 1; ex++) expect(red(ex, ey), `pixel ${ex}, ${ey} of the empty cell`).toBe(false);
      // The last cell closes with a line at its end, so the row does not run open into the empty cell.
      expect(runs(w, (k) => red(k, ey))).toEqual([...Array(count - columns + 1).fill(1), 1]);
    });
  }

  it("keeps its columns in a centred stack: a grid takes the whole width", async () => {
    document.body.innerHTML = `<div style="width:640px"><bk-stack align="center"><bk-grid fit min="150px">
      <div>a</div><div>b</div><div>c</div></bk-grid></bk-stack></div>`;
    await settled();
    await frames(2);
    const el = document.querySelector("bk-grid")!;
    expect(el.getBoundingClientRect().width).toBeCloseTo(640, 0);
    expect(getComputedStyle(el).gridTemplateColumns.split(" ")).toHaveLength(3);
  });
});
