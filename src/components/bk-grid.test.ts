import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-input-text.js";
import "./bk-shell-app.js";
import { frames, settled } from "../test-utils.js";

afterEach(() => {
  document.body.innerHTML = "";
});

/** A grid of four items in a box of the given width; the first item spans two columns and two rows. */
async function grid(width: number, attrs = 'min="xs"') {
  // The test sets the steps of the width scale to round numbers.
  document.body.innerHTML = `<div style="width:${width}px;--bk-width-xs:100px;--bk-width-sm:200px;--bk-width-md:250px;--bk-width-lg:300px"><bk-grid ${attrs} style="--bk-grid-gap:10px;--bk-grid-row:50px">
    <div data-span="2" data-rows="2">a</div><div>b</div><div>c</div><div data-span="4">d</div></bk-grid></div>`;
  await settled();
  await frames(2);
  const el = document.querySelector("bk-grid")!;
  return { el, items: [...el.children] as HTMLElement[] };
}

describe("bk-grid spans", () => {
  it("recalculates spans when a CSS minimum changes while the host size stays fixed", async () => {
    document.body.innerHTML = `<div style="width:640px"><bk-grid style="height:320px;--bk-grid-min:180px;--bk-grid-gap:0px">
      <div data-span="2">Overview</div><div>Details</div><div>Notes</div></bk-grid></div>`;
    await settled();
    const el = document.querySelector("bk-grid")!;
    expect(el.matches(":state(cols-3)")).toBe(true);
    const before = el.getBoundingClientRect();
    el.style.setProperty("--bk-grid-min", "400px");
    await expect.poll(() => el.matches(":state(cols-1)")).toBe(true);
    expect(el.matches(":state(one-column)")).toBe(true);
    expect(el.getBoundingClientRect().width).toBe(before.width);
    expect(el.getBoundingClientRect().height).toBe(before.height);
    expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
    for (const child of el.children) expect(child.getBoundingClientRect().width).toBeCloseTo(640, 0);
    el.style.setProperty("--bk-grid-min", "180px");
    await expect.poll(() => el.matches(":state(cols-3)")).toBe(true);
  });

  it("a percentage minimum is a share of the grid, not of a wider positioned ancestor", async () => {
    document.body.innerHTML = `<div style="position:relative;width:1400px"><bk-grid style="width:700px;--bk-grid-min:40%;--bk-grid-gap:0px">
      <div data-span="4">Overview</div><div>Details</div><div>Notes</div></bk-grid></div>`;
    await settled();
    const el = document.querySelector("bk-grid")!;
    await expect.poll(() => el.matches(":state(cols-2)")).toBe(true);
    expect(getComputedStyle(el).gridTemplateColumns.split(" ").length).toBe(2);
    expect(el.children[0].getBoundingClientRect().width).toBeCloseTo(700, 0);
    // The share follows the width of the grid.
    el.style.width = "500px";
    await frames(3);
    expect(el.matches(":state(cols-2)")).toBe(true);
    expect(el.children[0].getBoundingClientRect().width).toBeCloseTo(500, 0);
  });

  it("updates spans when min or cols changes without resizing the container", async () => {
    const { el, items } = await grid(430);
    el.min = "md";
    await el.updateComplete;
    expect(el.matches(":state(cols-1)")).toBe(true);
    expect(items[0].getBoundingClientRect().width).toBeCloseTo(430, 0);
    el.min = "xs";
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
    document.body.innerHTML = `<div style="width:1000px"><bk-grid ratio="2:1" style="--bk-grid-ratio-gap:40px; --bk-grid-min: 200px">
      <div>a</div><div>b</div></bk-grid></div>`;
    await settled();
    await frames(2);
    const [a, b] = [...document.querySelector("bk-grid")!.children].map((c) => c.getBoundingClientRect());
    expect(b.left - a.right).toBeCloseTo(40, 0);
  });

  it("keeps the ratio when the items are grids with shares of their own", async () => {
    document.body.innerHTML = `<div style="width:1000px"><bk-grid ratio="3:2" style="--bk-grid-gap:0px; --bk-grid-min: 200px">
      <bk-grid cols="1"><div>a</div></bk-grid><bk-grid style="--bk-grid-min: 50px" ratio="1:1"><div>b</div><div>c</div></bk-grid></bk-grid></div>`;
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
  it("ignores a CSS-hidden neighbour and updates sticky state without a host resize", async () => {
    document.body.innerHTML = `<div style="width:640px"><bk-grid ratio="1:1" align="start" style="height:320px; --bk-grid-min: 180px">
      <div>Results</div><div data-sticky>Inputs</div></bk-grid></div>`;
    await settled();
    const el = document.querySelector("bk-grid")!;
    const [results, inputs] = [...el.children] as HTMLElement[];
    expect(getComputedStyle(inputs).position).toBe("sticky");
    const before = el.getBoundingClientRect();
    results.style.display = "none";
    await expect.poll(() => getComputedStyle(inputs).position).toBe("static");
    expect(el.getBoundingClientRect().width).toBe(before.width);
    expect(el.getBoundingClientRect().height).toBe(before.height);
    results.style.display = "";
    await expect.poll(() => getComputedStyle(inputs).position).toBe("sticky");
  });

  it("keeps an item with data-sticky in view beside a long neighbour; stacked in one column it scrolls with the others", async () => {
    document.body.innerHTML = `<div style="width:900px"><bk-grid style="--bk-grid-min: 200px" ratio="2:3" align="start">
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
    document.body.innerHTML = `<div style="width:620px"><bk-grid variant="masonry" style="--bk-grid-gap:10px; --bk-grid-min: 200px">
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
    const { el } = await grid(600, 'min="md"');
    expect(getComputedStyle(el).gridTemplateColumns.split(" ")).toHaveLength(2);
    expect(el.getAttribute("style")).not.toContain("--bk-grid-min");
  });
});

describe("bk-grid reversed", () => {
  async function pair(width: number, attrs: string) {
    document.body.innerHTML = `<div style="width:${width}px;--bk-width-xs:100px;--bk-width-sm:200px;--bk-width-md:250px;--bk-width-lg:300px"><bk-grid ${attrs} reversed style="--bk-grid-gap:10px"><div>a</div><div>b</div></bk-grid></div>`;
    await settled();
    await frames(2);
    return [...document.querySelectorAll("bk-grid > div")].map((d) => d.getBoundingClientRect());
  }

  it("a ratio row shows the second item on the start side", async () => {
    const [a, b] = await pair(400, 'ratio="1:1" min="xs"');
    expect(b.left).toBeLessThan(a.left);
  });

  it("stacked items keep the markup order", async () => {
    for (const attrs of ['ratio="1:1" min="lg"', 'min="lg"']) {
      const [a, b] = await pair(320, attrs);
      expect(b.top).toBeGreaterThan(a.top);
      expect(Math.abs(a.left - b.left)).toBeLessThan(1);
    }
  });
});

describe("bk-grid cols is a maximum", () => {
  const count = async (width: number, attrs: string) => {
    document.body.innerHTML = `<div style="width:${width}px;--bk-width-xs:100px;--bk-width-sm:200px;--bk-width-md:250px;--bk-width-lg:300px"><bk-grid ${attrs}><div>a</div><div>b</div><div>c</div><div>d</div></bk-grid></div>`;
    await settled();
    await frames(2);
    return getComputedStyle(document.querySelector("bk-grid")!).gridTemplateColumns.split(" ").length;
  };
  it("shows cols columns when each is at least min wide", async () => {
    expect(await count(1000, 'cols="3" min="sm"')).toBe(3);
  });
  it("drops columns when a column would be narrower than min", async () => {
    expect(await count(500, 'cols="3" min="sm"')).toBe(2);
    expect(await count(390, 'cols="3" min="sm"')).toBe(1);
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
        <bk-grid variant="divided" style="--bk-grid-line: rgb(255 0 0); --bk-grid-bg: #fff; --bk-grid-radius: 0px; --bk-grid-cell-padding: 8px; --bk-grid-min: 120px">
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
    document.body.innerHTML = `<div style="width:640px"><bk-stack align="center"><bk-grid style="--bk-grid-min: 150px">
      <div>a</div><div>b</div><div>c</div></bk-grid></bk-stack></div>`;
    await settled();
    await frames(2);
    const el = document.querySelector("bk-grid")!;
    expect(el.getBoundingClientRect().width).toBeCloseTo(640, 0);
    expect(getComputedStyle(el).gridTemplateColumns.split(" ")).toHaveLength(3);
  });
});

describe("bk-grid field composition", () => {
  async function fields(width = 500) {
    await import("./bk-input-text.js");
    const host = document.createElement("div");
    host.style.width = `${width}px`;
    host.innerHTML = `<bk-grid>
      <bk-input-text label="A project name that needs more than one line" hint="Keep this name recognisable for everyone in the team."></bk-input-text>
      <bk-input-text label="Reference"></bk-input-text>
      <bk-input-text label="Email" hint="Use a shared address."></bk-input-text>
      <bk-input-text label="Phone"></bk-input-text>
      <bk-input-text label="City"></bk-input-text>
      <bk-input-text label="Country"></bk-input-text>
    </bk-grid>`;
    document.body.append(host);
    await settled();
    return { host, grid: host.querySelector("bk-grid")!, items: [...host.querySelectorAll("bk-input-text")] };
  }
  const box = (el: Element) => el.shadowRoot!.querySelector(".box")!.getBoundingClientRect();

  it("shares label, control and message tracks and keeps exactly one flow gap between rows", async () => {
    const { grid: el, items } = await fields();
    expect(el.matches(":state(field-rows)")).toBe(true);
    for (let i = 0; i < items.length; i += 2) {
      expect(box(items[i]).top).toBeCloseTo(box(items[i + 1]).top, 0);
      if (i > 0) expect(items[i].getBoundingClientRect().top - items[i - 1].getBoundingClientRect().bottom)
        .toBeCloseTo(parseFloat(getComputedStyle(el).columnGap), 0);
    }
    // Without a message, the row ends at the boxes: no reserved empty message gap.
    expect(items[5].getBoundingClientRect().bottom).toBeCloseTo(box(items[5]).bottom, 0);
    expect(el.shadowRoot!.querySelectorAll(".field-gap")).toHaveLength(2);
  });

  it("one column returns to natural field heights and the flow gap", async () => {
    const { grid: el, items } = await fields(280);
    expect(el.matches(":state(field-rows)")).toBe(false);
    expect(el.shadowRoot!.querySelectorAll(".field-gap")).toHaveLength(0);
    expect(items[1].getBoundingClientRect().top - items[0].getBoundingClientRect().bottom)
      .toBeCloseTo(parseFloat(getComputedStyle(el).rowGap), 0);
    expect(items[1].getBoundingClientRect().height).toBeLessThan(items[0].getBoundingClientRect().height);
  });

  it("honours an explicit minimum and returns to the automatic field minimum", async () => {
    const { grid: el, items } = await fields();
    el.min = "lg";
    await el.updateComplete;
    expect(el.matches(":state(field-rows)")).toBe(false);
    expect(items[0].getBoundingClientRect().width).toBeCloseTo(500, 0);
    el.min = undefined;
    await el.updateComplete;
    expect(el.matches(":state(field-rows)")).toBe(true);
    expect(box(items[0]).top).toBeCloseTo(box(items[1]).top, 0);
  });

  it("mixed content and horizontal labels keep the ordinary layout; removing them restores field rows", async () => {
    const { grid: el, items } = await fields();
    const paragraph = document.createElement("p");
    paragraph.textContent = "Other content";
    el.append(paragraph);
    await settled();
    expect(el.matches(":state(fields)")).toBe(false);
    paragraph.remove();
    const text = document.createTextNode("Other content");
    el.append(text);
    await settled();
    expect(el.matches(":state(fields)")).toBe(false);
    text.textContent = " ";
    await settled();
    expect(el.matches(":state(fields)")).toBe(true);
    text.remove();
    items[0].setAttribute("label-position", "start");
    await settled();
    expect(el.matches(":state(fields)")).toBe(false);
    items[0].removeAttribute("label-position");
    await settled();
    expect(el.matches(":state(field-rows)")).toBe(true);
  });

  it("reflows hidden fields and preserves RTL order", async () => {
    const { grid: el, items } = await fields();
    el.dir = "rtl";
    items[1].hidden = true;
    await settled();
    expect(box(items[0]).top).toBeCloseTo(box(items[2]).top, 0);
    expect(items[0].getBoundingClientRect().left).toBeGreaterThan(items[2].getBoundingClientRect().left);
    expect(items[5].getBoundingClientRect().bottom).toBeCloseTo(box(items[5]).bottom, 0);
  });

  it("recognises a field that upgrades after the grid without importing a control from the layout", async () => {
    const { BkInputText } = await import("./bk-input-text.js");
    document.body.innerHTML = `<div style="width:430px"><bk-grid><bk-late-grid-field label="Name"></bk-late-grid-field><bk-input-text label="Reference"></bk-input-text></bk-grid></div>`;
    await settled();
    const el = document.querySelector("bk-grid")!;
    expect(el.matches(":state(fields)")).toBe(false);
    class LateGridField extends BkInputText {}
    customElements.define("bk-late-grid-field", LateGridField);
    await settled();
    expect(el.matches(":state(field-rows)")).toBe(true);
    expect(box(el.children[0]).top).toBeCloseTo(box(el.children[1]).top, 0);
  });
});

describe("bk-grid content minimum", () => {
  const probe = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>(".probe")!.getBoundingClientRect().width;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

  it("a grid of only cards uses the card minimum, only features the feature minimum, only stats the stat minimum", async () => {
    await import("./bk-card.js");
    await import("./bk-feature.js");
    await import("./bk-stat.js");
    document.body.innerHTML = `<div style="width:1000px">
      <bk-grid id="cards"><bk-card heading="A">a</bk-card><bk-card heading="B">b</bk-card></bk-grid>
      <bk-grid id="features"><bk-feature heading="A">a</bk-feature><bk-feature heading="B">b</bk-feature></bk-grid>
      <bk-grid id="stats"><bk-stat label="A" value="1"></bk-stat><bk-stat label="B" value="2"></bk-stat></bk-grid>
      <bk-grid id="mixed"><bk-card heading="A">a</bk-card><div>b</div></bk-grid>
      <bk-grid id="own" min="xs"><bk-card heading="A">a</bk-card></bk-grid></div>`;
    await settled();
    const grid = (id: string) => document.getElementById(id)!;
    expect(probe(grid("cards"))).toBeCloseTo(18 * rem, 0);
    expect(probe(grid("features"))).toBeCloseTo(14 * rem, 0);
    expect(probe(grid("stats"))).toBeCloseTo(12.5 * rem, 0);
    expect(probe(grid("mixed"))).toBeCloseTo(240, 0);
    expect(probe(grid("own"))).toBeCloseTo(10 * rem, 0);
    grid("cards").style.setProperty("--bk-grid-card-min", "200px");
    await expect.poll(() => probe(grid("cards"))).toBeCloseTo(200, 0);
  });

  it("a ratio row of a picture beside text centres the text and keeps a panel width", async () => {
    await import("./bk-picture.js");
    document.body.innerHTML = `<div style="width:1000px">
      <bk-grid id="media" ratio="1:1"><bk-picture ratio="4/3"></bk-picture><div>Text</div></bk-grid>
      <bk-grid id="start" ratio="1:1" align="start"><bk-picture ratio="4/3"></bk-picture><div>Text</div></bk-grid>
      <bk-grid id="plain" ratio="1:1"><div>a</div><div>b</div></bk-grid></div>`;
    await settled();
    const grid = (id: string) => document.getElementById(id)!;
    const panel = (() => { const d = document.createElement("div"); d.style.width = "var(--bk-width-panel)"; document.body.append(d); const w = d.getBoundingClientRect().width; d.remove(); return w; })();
    expect(grid("media").matches(":state(media-row)")).toBe(true);
    expect(getComputedStyle(grid("media")).alignItems).toBe("center");
    expect(probe(grid("media"))).toBeCloseTo(panel, 0);
    expect(getComputedStyle(grid("start")).alignItems).toBe("start");
    expect(grid("plain").matches(":state(media-row)")).toBe(false);
    expect(getComputedStyle(grid("plain")).alignItems).not.toBe("center");
  });
});

describe("bk-grid data-sticky=always", () => {
  afterEach(async () => { scrollTo(0, 0); document.documentElement.style.removeProperty("--bk-keyboard-inset"); await page.viewport(1280, 720); });

  /** A form in a shell with a header: the preview is first in the markup. */
  async function form(width: number, height: number, preview = 120) {
    await page.viewport(width, height);
    document.body.innerHTML = `<bk-shell-app><span slot="header">Brand</span><bk-grid ratio="1:1" align="start" reversed style="--bk-grid-min: 250px; --bk-ground: rgb(1, 2, 3)">
      <div data-sticky="always"><div style="height:${preview}px;outline:1px solid">Preview</div></div>
      <bk-stack>${Array.from({ length: 24 }, (_, i) => `<bk-input-text label="Line ${i}"></bk-input-text>`).join("")}</bk-stack></bk-grid></bk-shell-app>`;
    await settled();
    await frames(3);
    const item = document.querySelector<HTMLElement>("[data-sticky]")!;
    const header = document.querySelector("bk-shell-app")!.shadowRoot!.querySelector("header")!;
    return { item, header, fields: [...document.querySelectorAll("bk-input-text")] };
  }

  it("in one column it sticks at the header with no strip between them, on an opaque background", async () => {
    const { item, header, fields } = await form(390, 800);
    expect(item.getBoundingClientRect().bottom).toBeLessThanOrEqual(fields[0].getBoundingClientRect().top);
    for (const y of [150, 400, 900]) {
      scrollTo(0, y);
      expect(item.getBoundingClientRect().top).toBe(header.getBoundingClientRect().bottom);
      const { left, top } = item.getBoundingClientRect();
      for (const dy of [0, 2, 6]) expect(document.elementFromPoint(left + 20, top + dy)).toBe(item);
    }
    expect(getComputedStyle(item).backgroundColor).toBe("rgb(1, 2, 3)");
    expect(getComputedStyle(item).paddingTop).toBe("8px");
    // The shadow of a card beside the column stays covered too.
    expect(getComputedStyle(item).boxShadow).toBe("rgb(1, 2, 3) -4px 0px 0px 0px, rgb(1, 2, 3) 4px 0px 0px 0px");
    // At the end of the grid it goes with the grid, under the header.
    scrollTo(0, 1e6);
    expect(item.getBoundingClientRect().bottom).toBeLessThanOrEqual(document.querySelector("bk-grid")!.getBoundingClientRect().bottom);
  });

  it("does not cover a field that gets the focus", async () => {
    const { item, fields } = await form(390, 800);
    fields[20].focus();
    await frames(3);
    for (let i = 19; i >= 0; i--) {
      await userEvent.tab({ shift: true });
      await frames(3);
      expect(document.activeElement).toBe(fields[i]);
      expect(fields[i].getBoundingClientRect().top, `Line ${i}`).toBeGreaterThanOrEqual(item.getBoundingClientRect().bottom);
      expect(fields[i].getBoundingClientRect().bottom, `Line ${i}`).toBeLessThanOrEqual(innerHeight);
    }
  });

  it("scrolls with the fields when it leaves them too little room, and sticks again with room", async () => {
    const { item } = await form(390, 800, 700);
    expect(getComputedStyle(item).position).toBe("static");
    (item.firstElementChild as HTMLElement).style.height = "100px";
    await expect.poll(() => getComputedStyle(item).position).toBe("sticky");
    document.documentElement.style.setProperty("--bk-keyboard-inset", "600px");
    await expect.poll(() => getComputedStyle(item).position).toBe("static");
    document.documentElement.style.removeProperty("--bk-keyboard-inset");
    await expect.poll(() => getComputedStyle(item).position).toBe("sticky");
    await page.viewport(390, 280);
    await expect.poll(() => getComputedStyle(item).position).toBe("static");
  });

  it("side by side it is at the end and sticks below the header, without a background", async () => {
    const { item, header, fields } = await form(1000, 600);
    expect(item.getBoundingClientRect().left).toBeGreaterThan(fields[0].getBoundingClientRect().right);
    scrollTo(0, 500);
    expect(item.getBoundingClientRect().top).toBe(header.getBoundingClientRect().bottom + 16);
    expect(getComputedStyle(item).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  });

  it("side by side, an item higher than the visible area shows its end before it sticks", async () => {
    const { item } = await form(1000, 600, 900);
    scrollTo(0, 200);
    const top = item.getBoundingClientRect().top;
    scrollTo(0, 300);
    expect(item.getBoundingClientRect().top).toBe(top - 100);
    scrollTo(0, 800);
    expect(item.getBoundingClientRect().bottom).toBe(innerHeight - 16);
  });
});
