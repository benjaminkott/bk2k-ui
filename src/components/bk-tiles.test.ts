import { afterEach, describe, expect, it } from "vitest";
import "./bk-tiles.js";
import type { BkTiles, TilesReorderDetail, TilesResizeDetail } from "./bk-tiles.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function mount(markup: string, width = 1000, height = 400): Promise<BkTiles> {
  const host = document.createElement("div");
  host.style.cssText = `width:${width}px;height:${height}px;display:flex`;
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-tiles")!;
  el.style.flex = "1";
  el.style.setProperty("--bk-tiles-gap", "10px");
  el.style.setProperty("--bk-tiles-inset", "0px");
  await settle();
  await el.updateComplete;
  await frame();
  await el.updateComplete;
  return el;
}
const tiles = (n: number, attrs = (_: number) => "") =>
  Array.from({ length: n }, (_, i) => `<div data-tiles-label="T${i}" ${attrs(i)}><header data-tiles-handle>T${i}<input></header><p>Body ${i}</p></div>`).join("");
/** The boxes once the motion is over (the cells glide to their place). */
const boxes = (el: BkTiles) => {
  el.shadowRoot!.getAnimations().forEach((a) => a.finish());
  return el.tiles.map((t) => t.getBoundingClientRect());
};
const dividers = (el: BkTiles) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("[role=separator]")];
const cells = (el: BkTiles) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".cell")];

async function key(el: BkTiles, target: Element, k: string, init: KeyboardEventInit = {}) {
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

describe("bk-tiles", () => {
  it("puts as many tiles in a row as fit at min, the rest in the next row", async () => {
    const el = await mount(`<bk-tiles min="300">${tiles(4)}</bk-tiles>`);
    expect(el.fit).toBe(3);
    expect(el.columnCount).toBe(3);
    const b = boxes(el);
    expect(Math.round(b[0].top)).toBe(Math.round(b[2].top));
    expect(b[3].top).toBeGreaterThan(b[0].bottom);
    expect(Math.round(b[3].left)).toBe(Math.round(b[0].left));
  });

  it("fixes the columns with cols and shares the height with rows", async () => {
    const el = await mount(`<bk-tiles min="200" cols="2" rows="1">${tiles(4)}</bk-tiles>`);
    const b = boxes(el);
    expect(Math.round(b[0].width)).toBe(495);
    expect(Math.round(b[0].height)).toBe(400);
    expect(Math.round(b[2].top)).toBe(Math.round(b[0].bottom) + 10);
  });

  it("follows an areas template and falls back when it does not fit", async () => {
    const el = await mount(`<bk-tiles min="300" areas="a b, a c">${tiles(3)}</bk-tiles>`);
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
    const el = await mount(`<bk-tiles min="200" default-sizes="2 1">${tiles(2)}</bk-tiles>`);
    expect(Math.round(boxes(el)[0].width)).toBe(660);
    const changes: TilesResizeDetail[] = [];
    el.addEventListener("change", (e) => changes.push((e as CustomEvent<TilesResizeDetail>).detail));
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
    const el = await mount(`<bk-tiles min="200">${tiles(2)}</bk-tiles>`);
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
    let el = await mount(`<bk-tiles min="200" persist-key="t1">${tiles(2)}</bk-tiles>`);
    await key(el, dividers(el)[0], "Home");
    expect(Math.round(boxes(el)[0].width)).toBe(200);
    document.body.innerHTML = "";
    el = await mount(`<bk-tiles min="200" persist-key="t1">${tiles(2)}</bk-tiles>`);
    expect(Math.round(boxes(el)[0].width)).toBe(200);
  });

  it("restores the sizes property and ignores one of another length", async () => {
    const el = await mount(`<bk-tiles min="100">${tiles(3)}</bk-tiles>`);
    el.sizes = [1, 1, 2];
    await el.updateComplete;
    expect(Math.round(boxes(el)[2].width)).toBe(490);
    el.sizes = [1, 3];
    await el.updateComplete;
    expect(Math.round(boxes(el)[2].width)).toBe(327);
  });

  it("lets a tile with data-zoomed fill the tiles", async () => {
    const el = await mount(`<bk-tiles min="200">${tiles(3)}</bk-tiles>`);
    el.tiles[1].toggleAttribute("data-zoomed", true);
    await settle();
    await el.updateComplete;
    expect(cells(el).filter((c) => !c.hidden).length).toBe(1);
    expect(Math.round(boxes(el)[1].width)).toBe(1000);
    expect(dividers(el).length).toBe(0);
    el.tiles[1].removeAttribute("data-zoomed");
    await settle();
    await el.updateComplete;
    expect(cells(el).filter((c) => !c.hidden).length).toBe(3);
  });

  it("stacks below stack-below", async () => {
    const el = await mount(`<bk-tiles stack-below="600" min="100">${tiles(3)}</bk-tiles>`, 500);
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
    const el = await mount(`<bk-tiles min="100">${tiles(2)}</bk-tiles>`);
    const extra = document.createElement("div");
    extra.textContent = "new";
    el.append(extra);
    await settle();
    await el.updateComplete;
    expect(el.tiles.length).toBe(3);
    expect(cells(el).length).toBe(3);
    expect(extra.getBoundingClientRect().width).toBeGreaterThan(0);
    el.tiles[0].hidden = true;
    await settle();
    await el.updateComplete;
    expect(cells(el).length).toBe(2);
  });

  it("moves a tile by keyboard from a focusable handle", async () => {
    const el = await mount(`<bk-tiles min="200">${Array.from({ length: 3 }, (_, i) =>
      `<div data-tiles-label="T${i}"><button data-tiles-handle>Move T${i}</button></div>`).join("")}</bk-tiles>`);
    const moves: TilesReorderDetail[] = [];
    el.addEventListener("reorder", (e) => moves.push((e as CustomEvent<TilesReorderDetail>).detail));
    const handle = el.tiles[0].querySelector("button")!;
    handle.focus();
    expect(handle.getAttribute("aria-description")).toContain("Space");
    await key(el, handle, " ");
    const live = el.shadowRoot!.querySelector("[aria-live]")!;
    expect(live.textContent).toContain("Picked up T0");
    await key(el, handle, "ArrowRight");
    await key(el, handle, "ArrowRight");
    expect(cells(el)[2].classList.contains("target")).toBe(true);
    await key(el, handle, "Enter");
    expect(moves).toEqual([{ item: el.tiles[0], from: 0, to: 2 }]);
    await key(el, handle, " ");
    await key(el, handle, "ArrowRight");
    await key(el, handle, "Escape");
    expect(moves.length).toBe(1);
    expect(live.textContent).toContain("cancelled");
  });

  it("moves a tile by dragging its handle onto another, and lets other drags pass", async () => {
    const el = await mount(`<bk-tiles min="200">${tiles(3)}</bk-tiles>`);
    const moves: TilesReorderDetail[] = [];
    el.addEventListener("reorder", (e) => moves.push((e as CustomEvent<TilesReorderDetail>).detail));
    const head = el.tiles[2].querySelector("header")!;
    pointer(head, "pointerdown", 10);
    expect(head.draggable).toBe(true);
    const dt = new DataTransfer();
    head.dispatchEvent(new DragEvent("dragstart", { bubbles: true, composed: true, dataTransfer: dt }));
    const over = new DragEvent("dragover", { bubbles: true, composed: true, cancelable: true, dataTransfer: dt });
    el.tiles[0].querySelector("p")!.dispatchEvent(over);
    await el.updateComplete;
    expect(over.defaultPrevented).toBe(true);
    expect(cells(el)[0].classList.contains("target")).toBe(true);
    el.tiles[0].dispatchEvent(new DragEvent("drop", { bubbles: true, composed: true, cancelable: true, dataTransfer: dt }));
    expect(moves).toEqual([{ item: el.tiles[2], from: 2, to: 0 }]);
    // A press on the field in the handle keeps text selection; a drag from outside is not ours.
    pointer(head.querySelector("input")!, "pointerdown", 10);
    expect(head.draggable).toBe(false);
    const foreign = new DataTransfer();
    foreign.setData("text/plain", "x");
    const pass = new DragEvent("dragover", { bubbles: true, composed: true, cancelable: true, dataTransfer: foreign });
    el.tiles[0].dispatchEvent(pass);
    expect(pass.defaultPrevented).toBe(false);
  });

  it("glides tiles to their new place and fades them out with leave()", async () => {
    const el = await mount(`<bk-tiles min="200">${tiles(3)}</bk-tiles>`);
    el.prepend(el.tiles[2]);
    await settle();
    await el.updateComplete;
    expect(el.shadowRoot!.getAnimations().length).toBeGreaterThan(0);
    boxes(el);
    const leaving = el.leave([el.tiles[0]]);
    expect(el.shadowRoot!.getAnimations().length).toBe(1);
    await leaving;
    expect(el.tiles.length).toBe(3);
  });

  describe("handle menu (no dragging)", () => {
    const menuOf = (el: BkTiles) => el.shadowRoot!.querySelector<HTMLElement & { updateComplete: Promise<unknown>; open: boolean; items: (HTMLElement & { value: string })[] }>("bk-menu-context")!;
    const click = (target: HTMLElement) => target.dispatchEvent(new MouseEvent("click", { detail: 1, clientX: 20, clientY: 20, bubbles: true, composed: true, cancelable: true }));
    const open = async (el: BkTiles, tile: number) => {
      click(el.tiles[tile].querySelector<HTMLElement>("[data-tiles-handle]")!);
      await settle();
      await menuOf(el).updateComplete;
      await frame();
    };
    const choose = async (el: BkTiles, value: string) => {
      menuOf(el).items.find((i) => i.value === value)!.click();
      await settle();
      await el.updateComplete;
    };

    it("announces politely", async () => {
      const el = await mount(`<bk-tiles min="300">${tiles(2)}</bk-tiles>`);
      expect(el.shadowRoot!.querySelector("[aria-live]")!.getAttribute("aria-live")).toBe("polite");
    });

    it("a click on the handle opens the menu; Move later fires reorder and announces", async () => {
      const el = await mount(`<bk-tiles min="300">${tiles(3)}</bk-tiles>`);
      const events: TilesReorderDetail[] = [];
      el.addEventListener("reorder", (e) => events.push((e as CustomEvent<TilesReorderDetail>).detail));
      await open(el, 0);
      expect(menuOf(el).open).toBe(true);
      expect(menuOf(el).items.map((i) => i.value)).toEqual(["up", "down", "earlier", "later", "span-more", "span-less", "wider", "narrower"]);
      expect(menuOf(el).items[2].hasAttribute("disabled")).toBe(true); // first tile: no Move earlier
      await choose(el, "later");
      expect(events).toEqual([{ item: el.tiles[0], from: 0, to: 1 }]);
      expect(el.shadowRoot!.querySelector("[aria-live]")!.textContent!.trim()).toBe("Dropped T0. Position 2 of 3.");
    });

    it("a click on a button inside the handle is the button's, not the menu's", async () => {
      const el = await mount(`<bk-tiles min="300"><div data-tiles-label="A"><header data-tiles-handle>A <button>Act</button></header></div><div data-tiles-label="B"><header data-tiles-handle>B</header></div></bk-tiles>`);
      click(el.tiles[0].querySelector("button")!);
      await settle();
      expect(menuOf(el)?.open ?? false).toBe(false);
      click(el.tiles[0].querySelector("header")!);
      await settle();
      await menuOf(el).updateComplete;
      expect(menuOf(el).open).toBe(true);
    });

    it("Wider and Narrower step the column by 10 %", async () => {
      const el = await mount(`<bk-tiles min="200" cols="2">${tiles(2)}</bk-tiles>`);
      const widths: number[][] = [];
      el.addEventListener("change", (e) => widths.push((e as CustomEvent<TilesResizeDetail>).detail.sizes));
      await open(el, 0);
      await choose(el, "wider");
      expect(widths[0][0]).toBeCloseTo(0.6, 2);
      await open(el, 1);
      await choose(el, "wider"); // the last column takes from the first
      expect(widths[1][1]).toBeCloseTo(0.5, 2);
      await open(el, 0);
      await choose(el, "narrower");
      expect(widths[2][0]).toBeCloseTo(0.4, 2);
    });
  });
});

describe("bk-tiles spans", () => {
  const sets = (n: number, span = (_: number) => "") => tiles(n, (i) => `id="t${i}" data-tiles-span="${span(i)}"`);
  const key = (target: Element, k: string, init: KeyboardEventInit = {}) =>
    target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true, ...init }));

  it("a tile with data-tiles-span spans that many columns", async () => {
    const el = await mount(`<bk-tiles cols="3" min="100">${sets(4, (i) => (i === 0 ? "2" : "1"))}</bk-tiles>`);
    const b = boxes(el);
    expect(b[0].width).toBeGreaterThan(b[1].width * 1.9);
    expect(b[1].top).toBe(b[0].top);
  });

  it("Shift+Right on the handle widens the tile, fires change with spans, announces it", async () => {
    const el = await mount(`<bk-tiles cols="3" min="100">${sets(3)}</bk-tiles>`);
    const first = el.tiles[0];
    let spans: number[] | undefined;
    el.addEventListener("change", (e) => { spans = (e as unknown as CustomEvent<TilesResizeDetail>).detail.spans; });
    key(first.querySelector("header")!, "ArrowRight", { shiftKey: true });
    await el.updateComplete;
    expect(first.dataset.tilesSpan).toBe("2");
    expect(spans).toEqual([2, 1, 1]);
    expect(el.shadowRoot!.querySelector("[aria-live]")!.textContent).toContain("spans 2 of 3 columns");
    key(first.querySelector("header")!, "ArrowLeft", { shiftKey: true });
    await el.updateComplete;
    expect(first.dataset.tilesSpan).toBeUndefined();
  });

  it("keeps spans with persist-key and ids, and reset() goes back", async () => {
    localStorage.clear();
    const el = await mount(`<bk-tiles cols="3" min="100" persist-key="spans-test">${sets(3)}</bk-tiles>`);
    key(el.tiles[1].querySelector("header")!, "ArrowRight", { shiftKey: true });
    await el.updateComplete;
    expect(JSON.stringify(Object.entries(localStorage))).toContain("tiles:spans-test:spans");
    el.reset();
    await el.updateComplete;
    expect(el.tiles[1].dataset.tilesSpan).toBeUndefined();
    expect(JSON.stringify(Object.entries(localStorage))).not.toContain("tiles:spans-test:spans");
  });

  it("resize and change carry only sizes", async () => {
    const el = await mount(`<bk-tiles cols="2" min="100">${tiles(2)}</bk-tiles>`);
    const seen: TilesResizeDetail[] = [];
    el.addEventListener("resize", (e) => seen.push((e as unknown as CustomEvent<TilesResizeDetail>).detail));
    const handle = dividers(el)[0];
    key(handle, "ArrowRight");
    await el.updateComplete;
    expect(seen.length).toBeGreaterThan(0);
    expect(Object.keys(seen[0])).toEqual(["sizes"]);
  });
});
