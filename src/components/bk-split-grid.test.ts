import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-split-grid.js";
import type { BkSplitGrid, SplitGridDragOutsideDetail, SplitGridDropOutsideDetail, SplitGridReorderDetail, SplitGridResizeDetail } from "./bk-split-grid.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function mount(markup: string, width = 1000, height = 400): Promise<BkSplitGrid> {
  const host = document.createElement("div");
  // The test sets the steps of the width scale to round numbers.
  host.style.cssText = `width:${width}px;height:${height}px;display:flex;--bk-width-xs:100px;--bk-width-sm:200px;--bk-width-lg:300px`;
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
/** The width that the panes share: the rows scroll, so the scroll bar takes its room. */
const room = (el: BkSplitGrid) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("*")].find((e) => getComputedStyle(e).overflowY === "auto")!.clientWidth;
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
  vi.restoreAllMocks();
});

describe("bk-split-grid", () => {
  it("puts as many panes in a row as fit at min, the rest in the next row", async () => {
    const el = await mount(`<bk-split-grid min="lg">${panes(4)}</bk-split-grid>`);
    expect(el.fit).toBe(3);
    expect(el.columnCount).toBe(3);
    const b = boxes(el);
    expect(Math.round(b[0].top)).toBe(Math.round(b[2].top));
    expect(b[3].top).toBeGreaterThan(b[0].bottom);
    expect(Math.round(b[3].left)).toBe(Math.round(b[0].left));
  });

  it("fixes the columns with cols and shares the height with rows", async () => {
    const el = await mount(`<bk-split-grid min="sm" cols="2" rows="1">${panes(4)}</bk-split-grid>`);
    const b = boxes(el);
    expect(Math.round(b[0].width)).toBe((room(el) - 10) / 2);
    expect(Math.round(b[0].height)).toBe(400);
    expect(Math.round(b[2].top)).toBe(Math.round(b[0].bottom) + 10);
  });

  it("follows an areas template and falls back when it does not fit", async () => {
    const el = await mount(`<bk-split-grid min="lg" areas="a b, a c">${panes(3)}</bk-split-grid>`);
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
    const el = await mount(`<bk-split-grid min="sm" default-sizes="2 1">${panes(2)}</bk-split-grid>`);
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
    const el = await mount(`<bk-split-grid min="sm">${panes(2)}</bk-split-grid>`);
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
    let el = await mount(`<bk-split-grid min="sm" persist-key="t1">${panes(2)}</bk-split-grid>`);
    await key(el, dividers(el)[0], "Home");
    expect(Math.round(boxes(el)[0].width)).toBe(200);
    document.body.innerHTML = "";
    el = await mount(`<bk-split-grid min="sm" persist-key="t1">${panes(2)}</bk-split-grid>`);
    expect(Math.round(boxes(el)[0].width)).toBe(200);
  });

  it("restores the sizes property and ignores one of another length", async () => {
    const el = await mount(`<bk-split-grid min="xs">${panes(3)}</bk-split-grid>`);
    el.sizes = [1, 1, 2];
    await el.updateComplete;
    expect(Math.round(boxes(el)[2].width)).toBe(490);
    el.sizes = [1, 3];
    await el.updateComplete;
    expect(Math.round(boxes(el)[2].width)).toBe(327);
  });

  it("lets a pane with data-zoomed fill the element", async () => {
    const el = await mount(`<bk-split-grid min="sm">${panes(3)}</bk-split-grid>`);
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
    const el = await mount(`<bk-split-grid stack-below="md" min="xs">${panes(3)}</bk-split-grid>`, 500);
    const b = boxes(el);
    expect(Math.round(b[0].width)).toBe(room(el));
    expect(b[1].top).toBeGreaterThan(b[0].bottom);
    expect(dividers(el).length).toBe(0);
    await settle();
    await el.updateComplete;
    const scroller = el.shadowRoot!.querySelector(".scroller")!;
    expect(scroller.getAttribute("tabindex")).toBe("0");
    expect(scroller.getAttribute("aria-label")).toBe("Content");
  });

  it("follows added and removed children", async () => {
    const el = await mount(`<bk-split-grid min="xs">${panes(2)}</bk-split-grid>`);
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
    const el = await mount(`<bk-split-grid min="sm">${panes(3)}</bk-split-grid>`);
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

  it("a new width that changes the number of columns starts no motion", async () => {
    const el = await mount(`<bk-split-grid min="lg">${panes(4)}</bk-split-grid>`);
    const animate = vi.spyOn(Element.prototype, "animate");
    for (const [width, columns] of [[700, 2], [300, 1], [1000, 3]]) {
      el.parentElement!.style.width = `${width}px`;
      await frame();
      await el.updateComplete;
      expect(el.columnCount).toBe(columns);
    }
    expect(animate).not.toHaveBeenCalled();
  });

  it("the first layout starts no motion", async () => {
    const animate = vi.spyOn(Element.prototype, "animate");
    const el = await mount(`<bk-split-grid min="lg">${panes(4)}</bk-split-grid>`);
    expect(el.columnCount).toBe(3);
    expect(animate).not.toHaveBeenCalled();
  });

  it("the answer of the app to a new width, other areas, starts no motion", async () => {
    const el = await mount(`<bk-split-grid min="lg" areas="a b, a c">${panes(3)}</bk-split-grid>`);
    const animate = vi.spyOn(Element.prototype, "animate");
    let answers = 0;
    el.addEventListener("resize", () => { answers++; el.areas = el.fit < 2 ? "a, b, c" : "a b, a c"; });
    for (const [width, columns] of [[300, 1], [1000, 2]]) {
      el.parentElement!.style.width = `${width}px`;
      await frame();
      await el.updateComplete;
      expect(el.columnCount).toBe(columns);
    }
    expect(answers).toBe(2);
    expect(animate).not.toHaveBeenCalled();
  });

  it("other areas at the same width still move the panes, also after the width changed", async () => {
    const el = await mount(`<bk-split-grid min="lg" areas="a b, a c">${panes(3)}</bk-split-grid>`);
    const animate = vi.spyOn(Element.prototype, "animate");
    el.areas = "a a, b c";
    await el.updateComplete;
    expect(animate).toHaveBeenCalled();
    boxes(el);
    el.parentElement!.style.width = "900px";
    await frame();
    animate.mockClear();
    el.areas = "a b, a c";
    await el.updateComplete;
    expect(animate).toHaveBeenCalled();
  });

  it("resize and change carry the sizes of both axes", async () => {
    const el = await mount(`<bk-split-grid cols="2" min="xs">${panes(2)}</bk-split-grid>`);
    const seen: SplitGridResizeDetail[] = [];
    el.addEventListener("resize", (e) => seen.push((e as unknown as CustomEvent<SplitGridResizeDetail>).detail));
    await key(el, dividers(el)[0], "ArrowRight");
    expect(seen.length).toBeGreaterThan(0);
    expect(Object.keys(seen[0])).toEqual(["sizes", "rowSizes"]);
    expect(seen[0].rowSizes).toEqual([1]);
  });

  it("moves a divider against the writing direction in right to left", async () => {
    const el = await mount(`<bk-split-grid min="sm" dir="rtl">${panes(2)}</bk-split-grid>`);
    await key(el, dividers(el)[0], "ArrowLeft", { shiftKey: true });
    expect(el.sizes![0]).toBeCloseTo(0.6, 2);
  });

  describe("rows", () => {
    it("resizes the rows by keyboard, keeps min-row, and resets on double click", async () => {
      const el = await mount(`<bk-split-grid cols="2" min="xs" min-row="xs">${panes(4)}</bk-split-grid>`);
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
      const el = await mount(`<bk-split-grid cols="2" min="xs" min-row="xs">${panes(4)}</bk-split-grid>`);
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
      let el = await mount(`<bk-split-grid min="xs" areas="a b, a c">${panes(3)}</bk-split-grid>`);
      let b = boxes(el);
      expect(dividers(el).length).toBe(1);
      expect(Math.round(dividers(el)[0].getBoundingClientRect().height)).toBe(400);
      const row = rowDividers(el);
      expect(row.length).toBe(1);
      expect(row[0].getBoundingClientRect().left).toBeGreaterThanOrEqual(b[0].right);
      document.body.innerHTML = "";
      el = await mount(`<bk-split-grid min="xs" areas="a a, b c">${panes(3)}</bk-split-grid>`);
      b = boxes(el);
      expect(dividers(el).length).toBe(1);
      expect(dividers(el)[0].getBoundingClientRect().top).toBeGreaterThanOrEqual(b[0].bottom);
      expect(rowDividers(el).length).toBe(1);
      expect(Math.round(rowDividers(el)[0].getBoundingClientRect().width)).toBe(1000);
    });

    it("keeps the heights with persist-key", async () => {
      let el = await mount(`<bk-split-grid cols="2" min="xs" min-row="xs" persist-key="r1">${panes(4)}</bk-split-grid>`);
      await key(el, rowDividers(el)[0], "Home");
      expect(Math.round(boxes(el)[0].height)).toBe(100);
      document.body.innerHTML = "";
      el = await mount(`<bk-split-grid cols="2" min="xs" min-row="xs" persist-key="r1">${panes(4)}</bk-split-grid>`);
      expect(Math.round(boxes(el)[0].height)).toBe(100);
    });

    it("has no row dividers while the rows scroll", async () => {
      const el = await mount(`<bk-split-grid cols="2" rows="1" min="xs">${panes(4)}</bk-split-grid>`);
      expect(rowDividers(el).length).toBe(0);
      expect(dividers(el).length).toBe(1);
    });

    it("runs the column divider along the rows that scroll", async () => {
      const el = await mount(`<bk-split-grid cols="2" rows="2" min="xs">${panes(6)}</bk-split-grid>`);
      const b = boxes(el);
      const d = dividers(el)[0].getBoundingClientRect();
      expect(Math.round(d.top)).toBe(Math.round(b[0].top));
      expect(Math.round(d.bottom)).toBe(Math.round(b[5].bottom));
    });
  });
  describe("moving panes", () => {
    const handled = (n: number) => Array.from({ length: n }, (_, i) =>
      `<div data-split-grid-label="P${i}"><header data-split-grid-handle tabindex="0">P${i} <button type="button">Close</button></header><p>Body ${i}</p></div>`).join("");
    const press = (target: EventTarget, type: string, x: number, y: number) =>
      target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 9, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
    const centre = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    const heads = (el: BkSplitGrid) => el.panes.map((p) => p.querySelector("header")!);
    const ghost = (el: BkSplitGrid) => el.shadowRoot!.querySelector<HTMLElement>(".ghost")!;
    /** Presses the handle of pane `i` at its centre and moves the pointer to (x, y) in steps. */
    async function dragTo(el: BkSplitGrid, i: number, x: number, y: number) {
      const h = heads(el)[i];
      const at = h.getBoundingClientRect();
      const x0 = at.left + 8, y0 = at.top + at.height / 2;
      press(h, "pointerdown", x0, y0);
      press(h, "pointermove", x0 + 10, y0);
      await frame();
      press(document.body, "pointermove", x, y);
      await frame();
    }
    const record = <T>(el: BkSplitGrid, type: string) => {
      const list: T[] = [];
      el.addEventListener(type, (e) => list.push((e as CustomEvent<T>).detail));
      return list;
    };

    it("starts a drag only after the threshold, so a click stays a click", async () => {
      const el = await mount(`<bk-split-grid min="lg">${handled(3)}</bk-split-grid>`);
      const h = heads(el)[0];
      const { x, y } = centre(h);
      let clicks = 0;
      h.addEventListener("click", () => clicks++);
      press(h, "pointerdown", x, y);
      press(h, "pointermove", x + 2, y + 1);
      await frame();
      expect(el.hasAttribute("dragging")).toBe(false);
      press(h, "pointerup", x + 2, y + 1);
      h.click();
      expect(clicks).toBe(1);
      press(h, "pointerdown", x, y);
      press(h, "pointermove", x + 10, y);
      await frame();
      expect(el.hasAttribute("dragging")).toBe(true);
      expect(cells(el)[0].classList.contains("dragging")).toBe(true);
      expect(ghost(el).matches(":popover-open")).toBe(true);
      expect(ghost(el).textContent).toBe("P0");
      press(h, "pointerup", x + 10, y);
      expect(el.hasAttribute("dragging")).toBe(false);
      expect(ghost(el).matches(":popover-open")).toBe(false);
    });

    it("the ghost stays inside the viewport at each edge", async () => {
      const el = await mount(`<bk-split-grid min="lg">${handled(3)}</bk-split-grid>`);
      const h = heads(el)[1];
      const at = h.getBoundingClientRect();
      const x0 = at.right - 4, y0 = at.top + at.height / 2;
      press(h, "pointerdown", x0, y0);
      press(h, "pointermove", x0 - 10, y0);
      await frame();
      press(document.body, "pointermove", 1, 1);
      await frame();
      let g = ghost(el).getBoundingClientRect();
      expect(g.left).toBe(0);
      expect(g.top).toBe(0);
      press(document.body, "pointermove", innerWidth - 1, innerHeight - 1);
      await frame();
      g = ghost(el).getBoundingClientRect();
      expect(Math.round(g.right)).toBeLessThanOrEqual(innerWidth);
      expect(Math.round(g.bottom)).toBeLessThanOrEqual(innerHeight);
      press(document.body, "pointerup", innerWidth - 1, innerHeight - 1);
    });

    it("ignores a press on a control inside the handle", async () => {
      const el = await mount(`<bk-split-grid min="lg">${handled(3)}</bk-split-grid>`);
      const button = heads(el)[0].querySelector("button")!;
      const { x, y } = centre(button);
      press(button, "pointerdown", x, y);
      press(button, "pointermove", x + 40, y);
      await frame();
      expect(el.hasAttribute("dragging")).toBe(false);
      press(button, "pointerup", x + 40, y);
    });

    it("marks the pane under the pointer and fires reorder on the drop, without moving the nodes", async () => {
      const el = await mount(`<bk-split-grid min="lg">${handled(3)}</bk-split-grid>`);
      const before = el.panes;
      const reorders = record<SplitGridReorderDetail>(el, "reorder");
      const { x, y } = centre(before[2]);
      await dragTo(el, 0, x, y);
      expect(cells(el)[2].classList.contains("target")).toBe(true);
      press(document.body, "pointerup", x, y);
      expect(reorders).toHaveLength(1);
      const [d] = reorders;
      expect(d.pane).toBe(before[0]);
      expect([d.from, d.to]).toEqual([0, 2]);
      expect(d.order).toEqual([before[1], before[2], before[0]]);
      expect(el.panes).toEqual(before);
      expect(cells(el).some((c) => c.classList.contains("target") || c.classList.contains("dragging"))).toBe(false);
    });

    it("fires nothing on a drop on its own pane, and announces a cancelled reorder", async () => {
      const el = await mount(`<bk-split-grid min="lg">${handled(3)}</bk-split-grid>`);
      const reorders = record<SplitGridReorderDetail>(el, "reorder");
      const own = centre(el.panes[0]);
      await dragTo(el, 0, own.x, own.y + 20);
      press(document.body, "pointerup", own.x, own.y + 20);
      expect(reorders).toHaveLength(0);
      el.addEventListener("reorder", (e) => e.preventDefault());
      const { x, y } = centre(el.panes[1]);
      await dragTo(el, 0, x, y);
      press(document.body, "pointerup", x, y);
      expect(reorders).toHaveLength(1);
      await new Promise((r) => setTimeout(r, 80));
      expect(document.querySelector("[data-bk-announcer='']")?.textContent).toContain("Move cancelled");
    });

    it("fires dragoutside while outside, inside: true on the way back, and dropoutside on a release outside", async () => {
      const el = await mount(`<bk-split-grid min="lg">${handled(3)}</bk-split-grid>`);
      const outside = record<SplitGridDragOutsideDetail>(el, "dragoutside");
      const drops = record<SplitGridDropOutsideDetail>(el, "dropoutside");
      const reorders = record<SplitGridReorderDetail>(el, "reorder");
      const box = el.getBoundingClientRect();
      await dragTo(el, 1, box.left + 200, box.bottom + 50);
      expect(outside.at(-1)).toEqual({ pane: el.panes[1], clientX: box.left + 200, clientY: box.bottom + 50, inside: false });
      press(document.body, "pointermove", box.left + 210, box.bottom + 60);
      await frame();
      expect(outside.filter((d) => !d.inside).length).toBeGreaterThanOrEqual(2);
      const back = centre(el.panes[0]);
      press(document.body, "pointermove", back.x, back.y);
      await frame();
      expect(outside.at(-1)!.inside).toBe(true);
      press(document.body, "pointermove", box.left + 220, box.bottom + 70);
      await frame();
      const count = outside.length;
      press(document.body, "pointerup", box.left + 220, box.bottom + 70);
      expect(drops).toEqual([{ pane: el.panes[1], clientX: box.left + 220, clientY: box.bottom + 70 }]);
      expect(outside.length).toBe(count + 1);
      expect(outside.at(-1)!.inside).toBe(true);
      expect(reorders).toHaveLength(0);
    });

    it("cancels with Escape: only the end notice fires", async () => {
      const el = await mount(`<bk-split-grid min="lg">${handled(3)}</bk-split-grid>`);
      const outside = record<SplitGridDragOutsideDetail>(el, "dragoutside");
      const drops = record<SplitGridDropOutsideDetail>(el, "dropoutside");
      const reorders = record<SplitGridReorderDetail>(el, "reorder");
      const box = el.getBoundingClientRect();
      await dragTo(el, 0, box.left + 200, box.bottom + 50);
      const count = outside.length;
      document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      expect(el.hasAttribute("dragging")).toBe(false);
      expect(outside.length).toBe(count + 1);
      expect(outside.at(-1)!.inside).toBe(true);
      press(document.body, "pointerup", box.left + 200, box.bottom + 50);
      expect(drops).toHaveLength(0);
      expect(reorders).toHaveLength(0);
    });

    it("moves a pane with the keyboard from a focusable handle", async () => {
      const el = await mount(`<bk-split-grid min="lg">${handled(3)}</bk-split-grid>`);
      const reorders = record<SplitGridReorderDetail>(el, "reorder");
      const h = heads(el)[0];
      h.focus();
      expect(h.getAttribute("aria-description")).toBeTruthy();
      await key(el, h, " ");
      expect(cells(el)[0].classList.contains("dragging")).toBe(true);
      await key(el, h, "ArrowRight");
      expect(cells(el)[1].classList.contains("target")).toBe(true);
      await key(el, h, "End");
      expect(cells(el)[2].classList.contains("target")).toBe(true);
      await key(el, h, "Enter");
      expect(reorders.map((d) => [d.from, d.to])).toEqual([[0, 2]]);
      await key(el, h, " ");
      await key(el, h, "ArrowRight");
      await key(el, h, "Escape");
      expect(reorders).toHaveLength(1);
      expect(cells(el).some((c) => c.classList.contains("target") || c.classList.contains("dragging"))).toBe(false);
    });
  });
});
