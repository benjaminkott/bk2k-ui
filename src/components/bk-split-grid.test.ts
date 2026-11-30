import { afterEach, describe, expect, it } from "vitest";
import "./bk-split-grid.js";
import type { BkSplitGrid, SplitGridResizeDetail } from "./bk-split-grid.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function mount(markup: string, width = 1000, height = 400): Promise<BkSplitGrid> {
  const host = document.createElement("div");
  host.style.cssText = `width:${width}px;height:${height}px;display:flex`;
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-split-grid")!;
  el.style.flex = "1";
  el.style.setProperty("--bk-split-grid-gap", "10px");
  el.style.setProperty("--bk-split-grid-inset", "0px");
  await settle();
  await el.updateComplete;
  await frame();
  await el.updateComplete;
  return el;
}
const panes = (n: number) =>
  Array.from({ length: n }, (_, i) => `<div><header>P${i}</header><p>Body ${i}</p></div>`).join("");
/** The boxes once the motion is over (the cells glide to their place). */
const boxes = (el: BkSplitGrid) => {
  el.shadowRoot!.getAnimations().forEach((a) => a.finish());
  return el.panes.map((t) => t.getBoundingClientRect());
};
const dividers = (el: BkSplitGrid) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("[role=separator][aria-orientation=vertical]")];
const rowDividers = (el: BkSplitGrid) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("[role=separator][aria-orientation=horizontal]")];
const cells = (el: BkSplitGrid) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".cell")];

async function key(el: BkSplitGrid, target: Element, k: string, init: KeyboardEventInit = {}) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true, ...init }));
  await el.updateComplete;
}
function pointer(target: EventTarget, type: string, x: number, y = 100) {
  target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 7, button: 0, bubbles: true, composed: true, cancelable: true }));
}

afterEach(() => {
  document.body.innerHTML = "";
  localStorage.clear();
});

describe("bk-split-grid", () => {
  it("puts as many panes in a row as fit at min, the rest in the next row", async () => {
    const el = await mount(`<bk-split-grid min="300">${panes(4)}</bk-split-grid>`);
    expect(el.fit).toBe(3);
    expect(el.columnCount).toBe(3);
    const b = boxes(el);
    expect(Math.round(b[0].top)).toBe(Math.round(b[2].top));
    expect(b[3].top).toBeGreaterThan(b[0].bottom);
    expect(Math.round(b[3].left)).toBe(Math.round(b[0].left));
  });

  it("fixes the columns with cols and shares the height with rows", async () => {
    const el = await mount(`<bk-split-grid min="200" cols="2" rows="1">${panes(4)}</bk-split-grid>`);
    const b = boxes(el);
    expect(Math.round(b[0].width)).toBe(495);
    expect(Math.round(b[0].height)).toBe(400);
    expect(Math.round(b[2].top)).toBe(Math.round(b[0].bottom) + 10);
  });

  it("follows an areas template and falls back when it does not fit", async () => {
    const el = await mount(`<bk-split-grid min="300" areas="a b, a c">${panes(3)}</bk-split-grid>`);
    let b = boxes(el);
    expect(Math.round(b[0].height)).toBe(400);
    expect(Math.round(b[1].height)).toBe(195);
    expect(Math.round(b[2].left)).toBe(Math.round(b[1].left));
    el.parentElement!.style.width = "500px";
    await frame();
    await el.updateComplete;
    b = boxes(el);
    expect(el.columnCount).toBe(1);
    expect(b[1].top).toBeGreaterThan(b[0].top);
  });

  it("resizes the columns by keyboard, keeps min, and resets on double click", async () => {
    const el = await mount(`<bk-split-grid min="200" default-sizes="2 1">${panes(2)}</bk-split-grid>`);
    expect(Math.round(boxes(el)[0].width)).toBe(660);
    const changes: SplitGridResizeDetail[] = [];
    el.addEventListener("change", (e) => changes.push((e as CustomEvent<SplitGridResizeDetail>).detail));
    const d = dividers(el)[0];
    expect(d.getAttribute("aria-label")).toBe("Resize column 1");
    await key(el, d, "End");
    expect(Math.round(boxes(el)[1].width)).toBe(200);
    await key(el, d, "ArrowLeft", { shiftKey: true });
    expect(changes.length).toBe(2);
    expect(el.sizes!.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    d.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(Math.round(boxes(el)[0].width)).toBe(660);
  });

  it("resizes by pointer", async () => {
    const el = await mount(`<bk-split-grid min="200">${panes(2)}</bk-split-grid>`);
    const d = dividers(el)[0];
    const box = d.getBoundingClientRect();
    pointer(d, "pointerdown", box.left + box.width / 2);
    pointer(window, "pointermove", 300);
    await frame();
    pointer(window, "pointerup", 300);
    await el.updateComplete;
    expect(Math.round(boxes(el)[0].width)).toBe(295);
  });

  it("keeps the widths per layout with persist-key", async () => {
    let el = await mount(`<bk-split-grid min="200" persist-key="t1">${panes(2)}</bk-split-grid>`);
    await key(el, dividers(el)[0], "Home");
    expect(Math.round(boxes(el)[0].width)).toBe(200);
    document.body.innerHTML = "";
    el = await mount(`<bk-split-grid min="200" persist-key="t1">${panes(2)}</bk-split-grid>`);
    expect(Math.round(boxes(el)[0].width)).toBe(200);
  });

  it("restores the sizes property and ignores one of another length", async () => {
    const el = await mount(`<bk-split-grid min="100">${panes(3)}</bk-split-grid>`);
    el.sizes = [1, 1, 2];
    await el.updateComplete;
    expect(Math.round(boxes(el)[2].width)).toBe(490);
    el.sizes = [1, 3];
    await el.updateComplete;
    expect(Math.round(boxes(el)[2].width)).toBe(327);
  });

  it("lets a pane with data-zoomed fill the element", async () => {
    const el = await mount(`<bk-split-grid min="200">${panes(3)}</bk-split-grid>`);
    el.panes[1].toggleAttribute("data-zoomed", true);
    await settle();
    await el.updateComplete;
    expect(cells(el).filter((c) => !c.hidden).length).toBe(1);
    expect(Math.round(boxes(el)[1].width)).toBe(1000);
    expect(dividers(el).length).toBe(0);
    el.panes[1].removeAttribute("data-zoomed");
    await settle();
    await el.updateComplete;
    expect(cells(el).filter((c) => !c.hidden).length).toBe(3);
  });

  it("stacks below stack-below", async () => {
    const el = await mount(`<bk-split-grid stack-below="600" min="100">${panes(3)}</bk-split-grid>`, 500);
    const b = boxes(el);
    expect(Math.round(b[0].width)).toBe(500);
    expect(b[1].top).toBeGreaterThan(b[0].bottom);
    expect(dividers(el).length).toBe(0);
    await settle();
    await el.updateComplete;
    const scroller = el.shadowRoot!.querySelector(".scroller")!;
    expect(scroller.getAttribute("tabindex")).toBe("0");
    expect(scroller.getAttribute("aria-label")).toBe("Content");
  });

  it("follows added and removed children", async () => {
    const el = await mount(`<bk-split-grid min="100">${panes(2)}</bk-split-grid>`);
    const extra = document.createElement("div");
    extra.textContent = "new";
    el.append(extra);
    await settle();
    await el.updateComplete;
    expect(el.panes.length).toBe(3);
    expect(cells(el).length).toBe(3);
    expect(extra.getBoundingClientRect().width).toBeGreaterThan(0);
    el.panes[0].hidden = true;
    await settle();
    await el.updateComplete;
    expect(cells(el).length).toBe(2);
  });

  it("glides panes to their new place and fades them out with leave()", async () => {
    const el = await mount(`<bk-split-grid min="200">${panes(3)}</bk-split-grid>`);
    el.prepend(el.panes[2]);
    await settle();
    await el.updateComplete;
    expect(el.shadowRoot!.getAnimations().length).toBeGreaterThan(0);
    boxes(el);
    const leaving = el.leave([el.panes[0]]);
    expect(el.shadowRoot!.getAnimations().length).toBe(1);
    await leaving;
    expect(el.panes.length).toBe(3);
  });

  it("resize and change carry the sizes of both axes", async () => {
    const el = await mount(`<bk-split-grid cols="2" min="100">${panes(2)}</bk-split-grid>`);
    const seen: SplitGridResizeDetail[] = [];
    el.addEventListener("resize", (e) => seen.push((e as unknown as CustomEvent<SplitGridResizeDetail>).detail));
    await key(el, dividers(el)[0], "ArrowRight");
    expect(seen.length).toBeGreaterThan(0);
    expect(Object.keys(seen[0])).toEqual(["sizes", "rowSizes"]);
    expect(seen[0].rowSizes).toEqual([1]);
  });

  it("moves a divider against the writing direction in right to left", async () => {
    const el = await mount(`<bk-split-grid min="200" dir="rtl">${panes(2)}</bk-split-grid>`);
    await key(el, dividers(el)[0], "ArrowLeft", { shiftKey: true });
    expect(el.sizes![0]).toBeCloseTo(0.6, 2);
  });

  describe("rows", () => {
    it("resizes the rows by keyboard, keeps min-row, and resets on double click", async () => {
      const el = await mount(`<bk-split-grid cols="2" min="100" min-row="100">${panes(4)}</bk-split-grid>`);
      expect(Math.round(boxes(el)[0].height)).toBe(195);
      const d = rowDividers(el);
      expect(d.length).toBe(1);
      expect(d[0].getAttribute("aria-label")).toBe("Resize row 1");
      const changes: SplitGridResizeDetail[] = [];
      el.addEventListener("change", (e) => changes.push((e as CustomEvent<SplitGridResizeDetail>).detail));
      await key(el, d[0], "ArrowDown", { shiftKey: true });
      expect(changes[0].rowSizes[0]).toBeCloseTo(0.6, 2);
      expect(Math.round(boxes(el)[0].height)).toBe(234);
      expect(el.rowSizes![0]).toBeCloseTo(0.6, 2);
      await key(el, d[0], "End");
      expect(Math.round(boxes(el)[2].height)).toBe(100);
      d[0].dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
      await el.updateComplete;
      expect(Math.round(boxes(el)[0].height)).toBe(195);
    });

    it("resizes a row by pointer", async () => {
      const el = await mount(`<bk-split-grid cols="2" min="100" min-row="100">${panes(4)}</bk-split-grid>`);
      const d = rowDividers(el)[0];
      const box = d.getBoundingClientRect();
      const top = el.getBoundingClientRect().top;
      pointer(d, "pointerdown", box.left + 10, box.top + box.height / 2);
      pointer(window, "pointermove", box.left + 10, top + 150);
      await frame();
      pointer(window, "pointerup", box.left + 10, top + 150);
      await el.updateComplete;
      expect(Math.round(boxes(el)[0].height)).toBe(145);
    });

    it("draws a divider only where two panes meet", async () => {
      let el = await mount(`<bk-split-grid min="100" areas="a b, a c">${panes(3)}</bk-split-grid>`);
      let b = boxes(el);
      expect(dividers(el).length).toBe(1);
      expect(Math.round(dividers(el)[0].getBoundingClientRect().height)).toBe(400);
      const row = rowDividers(el);
      expect(row.length).toBe(1);
      expect(row[0].getBoundingClientRect().left).toBeGreaterThanOrEqual(b[0].right);
      document.body.innerHTML = "";
      el = await mount(`<bk-split-grid min="100" areas="a a, b c">${panes(3)}</bk-split-grid>`);
      b = boxes(el);
      expect(dividers(el).length).toBe(1);
      expect(dividers(el)[0].getBoundingClientRect().top).toBeGreaterThanOrEqual(b[0].bottom);
      expect(rowDividers(el).length).toBe(1);
      expect(Math.round(rowDividers(el)[0].getBoundingClientRect().width)).toBe(1000);
    });

    it("keeps the heights with persist-key", async () => {
      let el = await mount(`<bk-split-grid cols="2" min="100" min-row="100" persist-key="r1">${panes(4)}</bk-split-grid>`);
      await key(el, rowDividers(el)[0], "Home");
      expect(Math.round(boxes(el)[0].height)).toBe(100);
      document.body.innerHTML = "";
      el = await mount(`<bk-split-grid cols="2" min="100" min-row="100" persist-key="r1">${panes(4)}</bk-split-grid>`);
      expect(Math.round(boxes(el)[0].height)).toBe(100);
    });

    it("has no row dividers while the rows scroll", async () => {
      const el = await mount(`<bk-split-grid cols="2" rows="1" min="100">${panes(4)}</bk-split-grid>`);
      expect(rowDividers(el).length).toBe(0);
      expect(dividers(el).length).toBe(1);
    });

    it("runs the column divider along the rows that scroll", async () => {
      const el = await mount(`<bk-split-grid cols="2" rows="2" min="100">${panes(6)}</bk-split-grid>`);
      const b = boxes(el);
      const d = dividers(el)[0].getBoundingClientRect();
      expect(Math.round(d.top)).toBe(Math.round(b[0].top));
      expect(Math.round(d.bottom)).toBe(Math.round(b[5].bottom));
    });
  });
});
