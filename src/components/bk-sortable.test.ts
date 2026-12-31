import { html, render } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { afterEach, describe, expect, it } from "vitest";
import { loadHandleMenu } from "../internal/handle-menu.js";
import "./bk-sortable.js";
import type { BkSortable, SortableReorderDetail } from "./bk-sortable.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.cssText = "width:400px";
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const lists = [...host.querySelectorAll("bk-sortable")];
  await Promise.all(lists.map((l) => l.updateComplete));
  return lists;
}
const rows = (attrs = "", items = ["A", "B", "C", "D"]) =>
  `<bk-sortable ${attrs.includes("label=") ? "" : `label="List" `}${attrs}>${items.map((t) => `<div class="row" style="height:40px">${t}</div>`).join("")}</bk-sortable>`;
const texts = (el: BkSortable) => el.items.map((i) => i.textContent!.trim());
const live = (el: BkSortable) => el.shadowRoot!.querySelector("[aria-live]")!.textContent!.trim();
const indicator = (el: BkSortable) => el.shadowRoot!.querySelector<HTMLElement>("[part=placeholder]")!;

async function key(target: HTMLElement, k: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
  await settle();
}
function pointer(target: EventTarget, type: string, x: number, y: number, pointerType = "mouse") {
  target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 3, pointerType, isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
}
/** Drags `item` by its centre to the point (x, y). */
async function drag(item: HTMLElement, x: number, y: number, { release = true } = {}) {
  const r = item.getBoundingClientRect();
  const sx = r.left + r.width / 2, sy = r.top + r.height / 2;
  pointer(item, "pointerdown", sx, sy);
  pointer(item, "pointermove", sx, sy + 6);
  pointer(item, "pointermove", x, y);
  await frame();
  if (release) pointer(item, "pointerup", x, y);
  await settle();
}
function collect(el: EventTarget) {
  const events: CustomEvent<SortableReorderDetail>[] = [];
  el.addEventListener("reorder", (e) => events.push(e as CustomEvent<SortableReorderDetail>));
  return events;
}

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.lang = "";
});

describe("bk-sortable", () => {
  it("makes every item focusable and describes the keyboard model", async () => {
    const [el] = await mount(rows());
    for (const item of el.items) {
      expect(item.tabIndex).toBe(0);
      expect(item.getAttribute("data-sortable-grip")).toBe("item");
      expect(item.ariaDescription).toContain("Space or Enter");
    }
  });

  it("handles take the grip: focusable, a button with a name", async () => {
    const [el] = await mount(`<bk-sortable><div><span data-sortable-handle></span>Alpha</div><div><button data-sortable-handle>Grip</button>Beta</div></bk-sortable>`);
    const [a, b] = el.items;
    const h = a.querySelector<HTMLElement>("[data-sortable-handle]")!;
    expect(a.hasAttribute("tabindex")).toBe(false);
    expect(h.tabIndex).toBe(0);
    expect(h.getAttribute("role")).toBe("button");
    expect(h.getAttribute("aria-label")).toBe("Move Alpha");
    expect(h.getAttribute("data-sortable-grip")).toBe("handle");
    const btn = b.querySelector("button")!;
    expect(btn.hasAttribute("role")).toBe(false);
    expect(btn.hasAttribute("tabindex")).toBe(false);
  });

  it("keyboard: pick up, move, drop fires reorder and announces each step", async () => {
    const [el] = await mount(rows());
    const events = collect(el);
    const b = el.items[1];
    b.focus();
    await key(b, " ");
    expect(b.hasAttribute("data-sortable-dragging")).toBe(true);
    await el.updateComplete;
    expect(live(el)).toBe("B picked up. Position 2 of 4.");
    await key(b, "ArrowDown");
    await el.updateComplete;
    expect(live(el)).toBe("B, position 3 of 4.");
    expect(indicator(el).hidden).toBe(false);
    await key(b, "ArrowDown");
    await key(b, "ArrowDown"); // clamped at the end
    await el.updateComplete;
    expect(live(el)).toBe("B, position 4 of 4.");
    await key(b, "Enter");
    await el.updateComplete;
    expect(events).toHaveLength(1);
    const e = events[0];
    expect(e.cancelable && e.bubbles && e.composed).toBe(true);
    expect(e.detail).toMatchObject({ item: b, from: 1, to: 3, fromList: el, toList: el });
    expect(live(el)).toBe("B dropped. Position 4 of 4.");
    expect(b.hasAttribute("data-sortable-dragging")).toBe(false);
    expect(indicator(el).hidden).toBe(true);
    // Without `move` the app owns the order: the DOM is unchanged.
    expect(texts(el)).toEqual(["A", "B", "C", "D"]);
  });

  it("with `uncontrolled` the element moves the node and keeps the focus on it", async () => {
    const [el] = await mount(rows("uncontrolled"));
    const c = el.items[2];
    c.focus();
    await key(c, "Enter");
    await key(c, "Home");
    await key(c, " ");
    expect(texts(el)).toEqual(["C", "A", "B", "D"]);
    await frame();
    expect(document.activeElement).toBe(c);
  });

  it("Escape cancels: no event, announced", async () => {
    const [el] = await mount(rows("uncontrolled"));
    const events = collect(el);
    const a = el.items[0];
    a.focus();
    await key(a, " ");
    await key(a, "End");
    await key(a, "Escape");
    await el.updateComplete;
    expect(events).toHaveLength(0);
    expect(texts(el)).toEqual(["A", "B", "C", "D"]);
    expect(live(el)).toBe("Move cancelled. A is back at position 1 of 4.");
  });

  it("a cancelled reorder keeps the order, also with `uncontrolled`", async () => {
    const [el] = await mount(rows("uncontrolled"));
    el.addEventListener("reorder", (e) => e.preventDefault());
    const a = el.items[0];
    a.focus();
    await key(a, " ");
    await key(a, "ArrowDown");
    await key(a, " ");
    await el.updateComplete;
    expect(texts(el)).toEqual(["A", "B", "C", "D"]);
    expect(live(el)).toContain("Move cancelled");
  });

  it("announces in German", async () => {
    document.documentElement.lang = "de";
    const [el] = await mount(rows());
    const a = el.items[0];
    a.focus();
    await key(a, " ");
    await el.updateComplete;
    expect(live(el)).toBe("A aufgenommen. Position 1 von 4.");
    expect(a.ariaDescription).toContain("Pfeiltasten");
  });

  it("pointer drag shows the line, lifts the item and fires reorder on release", async () => {
    const [el] = await mount(rows("uncontrolled"));
    const events = collect(el);
    const [a, , , d] = el.items;
    const target = d.getBoundingClientRect();
    await drag(a, target.left + 10, target.bottom - 5, { release: false });
    expect(a.hasAttribute("data-sortable-dragging")).toBe(true);
    expect(indicator(el).hidden).toBe(false);
    expect(getComputedStyle(a).translate).not.toBe("none");
    pointer(a, "pointerup", target.left + 10, target.bottom - 5);
    await settle();
    expect(events).toHaveLength(1);
    expect(events[0].detail).toMatchObject({ from: 0, to: 3 });
    expect(texts(el)).toEqual(["B", "C", "D", "A"]);
    expect(a.hasAttribute("data-sortable-dragging")).toBe(false);
  });

  it("a press without movement is a click, not a drag", async () => {
    const [el] = await mount(rows());
    const events = collect(el);
    const a = el.items[0];
    const r = a.getBoundingClientRect();
    pointer(a, "pointerdown", r.left + 5, r.top + 5);
    pointer(a, "pointerup", r.left + 5, r.top + 5);
    await settle();
    expect(a.hasAttribute("data-sortable-dragging")).toBe(false);
    expect(events).toHaveLength(0);
  });

  it("with handles, only the handle starts a drag", async () => {
    const [el] = await mount(`<bk-sortable uncontrolled>
      <div style="height:40px"><span data-sortable-handle style="display:inline-block;width:20px;height:20px"></span><span class="t">A</span></div>
      <div style="height:40px"><span data-sortable-handle style="display:inline-block;width:20px;height:20px"></span><span class="t">B</span></div>
    </bk-sortable>`);
    const [a, b] = el.items;
    const below = b.getBoundingClientRect().bottom - 2;
    await drag(a.querySelector<HTMLElement>(".t")!, 10, below);
    expect(texts(el)).toEqual(["A", "B"]);
    await drag(a.querySelector<HTMLElement>("[data-sortable-handle]")!, 10, below);
    expect(texts(el)).toEqual(["B", "A"]);
  });

  it("items with data-sortable-disabled can not be picked up and keep their index", async () => {
    const [el] = await mount(`<bk-sortable uncontrolled><div data-sortable-disabled>Pinned</div><div>B</div><div>C</div></bk-sortable>`);
    const [pinned, , c] = el.items;
    expect(pinned.hasAttribute("tabindex")).toBe(false);
    pinned.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }));
    expect(pinned.hasAttribute("data-sortable-dragging")).toBe(false);
    c.focus();
    await key(c, " ");
    await key(c, "Home"); // index 0 would push the pinned item: stops at 1
    await key(c, " ");
    expect(texts(el)).toEqual(["Pinned", "C", "B"]);
  });

  it("disabled turns sorting off", async () => {
    const [el] = await mount(rows("disabled"));
    const a = el.items[0];
    a.focus();
    await key(a, " ");
    expect(a.hasAttribute("data-sortable-dragging")).toBe(false);
    expect(a.ariaDescription).toBeFalsy();
  });

  it("lists of one group exchange items, by keyboard and by pointer", async () => {
    const [one, two] = await mount(`<div style="display:flex;gap:20px">
      ${rows(`group="g" uncontrolled label="To do"`, ["A", "B"])}
      ${rows(`group="g" uncontrolled label="Done"`, ["X", "Y"])}
    </div>`);
    const events = collect(document.body);
    const a = one.items[0];
    a.focus();
    await key(a, " ");
    await key(a, "ArrowRight");
    await one.updateComplete;
    expect(live(one)).toBe("A, in Done, position 1 of 3.");
    expect(indicator(two).hidden).toBe(false);
    await key(a, "ArrowDown");
    await key(a, " ");
    expect(events.at(-1)!.detail).toMatchObject({ item: a, from: 0, to: 1, fromList: one, toList: two });
    expect(texts(one)).toEqual(["B"]);
    expect(texts(two)).toEqual(["X", "A", "Y"]);
    // Pointer: B to the end of the second list.
    const last = two.items.at(-1)!.getBoundingClientRect();
    await drag(one.items[0], last.left + 10, last.bottom - 2);
    expect(texts(one)).toEqual([]);
    expect(texts(two)).toEqual(["X", "A", "Y", "B"]);
  });

  it("lists without a shared group stay apart", async () => {
    const [one, two] = await mount(`<div style="display:flex;gap:20px">${rows("uncontrolled", ["A", "B"])}${rows("uncontrolled", ["X", "Y"])}</div>`);
    const a = one.items[0];
    a.focus();
    await key(a, " ");
    await key(a, "ArrowRight");
    await key(a, " ");
    expect(texts(one)).toEqual(["A", "B"]);
    expect(texts(two)).toEqual(["X", "Y"]);
  });

  it("horizontal lists move with Left/Right", async () => {
    const [el] = await mount(`<bk-sortable orientation="horizontal" uncontrolled><span>A</span><span>B</span><span>C</span></bk-sortable>`);
    const a = el.items[0];
    a.focus();
    await key(a, " ");
    await key(a, "ArrowDown"); // the cross axis: no other list, nothing happens
    await key(a, "ArrowRight");
    await key(a, " ");
    expect(texts(el)).toEqual(["B", "A", "C"]);
  });

  it("grid moves by rows with Up/Down", async () => {
    const [el] = await mount(`<bk-sortable orientation="grid" uncontrolled style="--bk-sortable-min: 90px">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<div style="height:40px">${n}</div>`).join("")}</bk-sortable>`);
    const one = el.items[0];
    one.focus();
    await key(one, " ");
    await key(one, "ArrowDown");
    await key(one, " ");
    // 400px wide, 90px columns with gaps: 3 columns
    expect(texts(el)).toEqual(["2", "3", "4", "1", "5", "6", "7", "8"]);
  });

  it("grid: the placeholder takes the cell where the item lands, and the other items move aside", async () => {
    const [el] = await mount(`<bk-sortable orientation="grid" uncontrolled style="--bk-sortable-min: 90px">${[1, 2, 3, 4, 5, 6].map((n) => `<div style="height:40px">${n}</div>`).join("")}</bk-sortable>`);
    const [one, two, three] = el.items;
    const cell1 = one.getBoundingClientRect();
    const cell2 = two.getBoundingClientRect();
    const cell3 = three.getBoundingClientRect();
    const start = el.getBoundingClientRect();
    await drag(one, cell3.right - 4, cell3.top + cell3.height / 2, { release: false });
    // Positions relative to the list: the page can scroll while the pointer is near its edge.
    const now = el.getBoundingClientRect();
    const rel = (r: DOMRect, base: DOMRect) => [r.left - base.left, r.top - base.top, r.width, r.height].map(Math.round);
    expect(indicator(el).hidden).toBe(false);
    expect(rel(indicator(el).getBoundingClientRect(), now)).toEqual(rel(cell3, start));
    // The items before the place move up into the free cells.
    expect(rel(two.getBoundingClientRect(), now)).toEqual(rel(cell1, start));
    expect(rel(three.getBoundingClientRect(), now)).toEqual(rel(cell2, start));
    pointer(one, "pointerup", cell3.right - 4, cell3.top + cell3.height / 2);
    await settle();
    expect(texts(el)).toEqual(["2", "3", "1", "4", "5", "6"]);
    expect(indicator(el).hidden).toBe(true);
    expect(el.items.every((i) => !i.style.order)).toBe(true);
  });

  it("the lifted item leaves the flow also when the app positions its items, so no other item moves", async () => {
    const style = document.createElement("style");
    style.textContent = ".cell { position: relative; height: 40px }";
    document.head.append(style);
    const [el] = await mount(`<bk-sortable orientation="grid" style="--bk-sortable-min: 90px">${[1, 2, 3, 4].map((n) => `<div class="cell">${n}</div>`).join("")}</bk-sortable>`);
    const [one, two] = el.items;
    const before = two.offsetLeft;
    one.focus();
    await key(one, " ");
    const during = two.offsetLeft;
    await key(one, "Escape");
    style.remove();
    expect(during).toBe(before);
  });

  it("in the shadow root of a component, the item keeps the focus after a pointer drop", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    let list = ["A", "B", "C"];
    const draw = () => render(html`<bk-sortable label="List" @reorder=${(e: CustomEvent<SortableReorderDetail>) => {
      const next = [...list];
      next.splice(e.detail.to, 0, ...next.splice(e.detail.from, 1));
      list = next;
      draw();
    }}>${repeat(list, (t) => t, (t) => html`<div style="height:40px">${t}</div>`)}</bk-sortable>`, root);
    draw();
    const el = root.querySelector("bk-sortable")!;
    await el.updateComplete;
    await settle();
    const [a, , c] = el.items;
    a.focus();
    const r = c.getBoundingClientRect();
    await drag(a, r.left + 20, r.bottom - 2);
    await frame();
    expect(texts(el)).toEqual(["B", "C", "A"]);
    expect(root.activeElement?.textContent).toBe("A");
  });

  describe("swap", () => {
    const cells = (attrs = "", items = ["1", "2", "3", "4", "5", "6"]) => mount(`<bk-sortable orientation="grid" swap ${attrs} label="Keys" style="--bk-sortable-min: 90px">${items.map((n) =>
      `<div style="height:40px" ${n === "-" ? "data-sortable-empty" : n === "x" ? "data-sortable-disabled" : ""}>${n}</div>`).join("")}</bk-sortable>`);
    const centre = (i: HTMLElement) => { const r = i.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] as const; };

    it("pointer: two items change places, and no other item moves", async () => {
      const [el] = await cells("uncontrolled");
      const events = collect(el);
      const [one, two, , , five] = el.items;
      const at = (i: HTMLElement) => [i.offsetLeft, i.offsetTop];
      const before = [at(two), at(five)];
      await drag(one, ...centre(five), { release: false });
      expect([at(two), at(five)]).toEqual(before);
      expect(el.items.filter((i) => i.hasAttribute("data-sortable-target"))).toEqual([five]);
      pointer(one, "pointerup", ...centre(five));
      await settle();
      expect(texts(el)).toEqual(["5", "2", "3", "4", "1", "6"]);
      expect([events[0].detail.from, events[0].detail.to]).toEqual([0, 4]);
      expect(el.querySelector("[data-sortable-target]")).toBeNull();
    });

    it("swaps neighbours in both directions", async () => {
      const [el] = await cells("uncontrolled");
      await drag(el.items[0], ...centre(el.items[1]));
      expect(texts(el)).toEqual(["2", "1", "3", "4", "5", "6"]);
      await drag(el.items[1], ...centre(el.items[0]));
      expect(texts(el)).toEqual(["1", "2", "3", "4", "5", "6"]);
    });

    it("back over its own place, nothing changes", async () => {
      const [el] = await cells("uncontrolled");
      const events = collect(el);
      const [one, two] = el.items;
      const home = centre(one);
      await drag(one, ...centre(two), { release: false });
      pointer(one, "pointermove", ...home);
      await frame();
      pointer(one, "pointerup", ...home);
      await settle();
      expect([events.length, texts(el).join("")]).toEqual([0, "123456"]);
    });

    it("keyboard: the arrow keys choose the place, and the lifted item stands over it", async () => {
      const [el] = await cells("uncontrolled");
      const [one, , , four] = el.items;
      one.focus();
      await key(one, " ");
      await key(one, "ArrowDown");
      expect(Math.round(one.getBoundingClientRect().top)).toBe(Math.round(four.getBoundingClientRect().top));
      await key(one, " ");
      expect(texts(el)).toEqual(["4", "2", "3", "1", "5", "6"]);
    });

    it("an item goes to an empty place, not to a fixed one, and an empty place cannot be picked up", async () => {
      const [el] = await cells("uncontrolled", ["1", "x", "3", "4", "-", "-"]);
      const [one, fixed, , , empty] = el.items;
      expect(empty.hasAttribute("data-sortable-grip")).toBe(false);
      await drag(one, ...centre(empty));
      expect(texts(el)).toEqual(["-", "x", "3", "4", "1", "-"]);
      await drag(el.items[2], ...centre(fixed));
      expect(el.items[1]).toBe(fixed);
    });
  });

  it("keyboard: the lifted item stands over the placeholder at its new place", async () => {
    const [el] = await mount(rows());
    const [a, b] = el.items;
    const second = b.getBoundingClientRect();
    a.focus();
    await key(a, " ");
    await key(a, "ArrowDown");
    const ph = indicator(el).getBoundingClientRect();
    expect(Math.round(ph.top)).toBe(Math.round(second.top));
    expect(Math.round(a.getBoundingClientRect().top)).toBe(Math.round(ph.top));
    await key(a, "Escape");
  });

  it("a pointer drop gives the focus back to the moved handle", async () => {
    const [el] = await mount(`<bk-sortable uncontrolled>${["A", "B", "C"].map((t) => `<div style="height:40px"><button data-sortable-handle>Move</button>${t}</div>`).join("")}</bk-sortable>`);
    const a = el.items[0];
    const handle = a.querySelector("button")!;
    handle.focus();
    const r = el.items[2].getBoundingClientRect();
    await drag(handle, r.left + 10, r.bottom - 2);
    await frame();
    expect(el.items[2]).toBe(a);
    expect(document.activeElement).toBe(handle);
  });

  it("focus leaving the item cancels a keyboard drag", async () => {
    const [el] = await mount(rows() + `<button id="out">out</button>`);
    const a = el.items[0];
    a.focus();
    await key(a, " ");
    document.getElementById("out")!.focus();
    await settle();
    expect(a.hasAttribute("data-sortable-dragging")).toBe(false);
  });

  it("Lit-rendered: the app reorders its data in the handler and renders again; the focus follows the item", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const data = ["A", "B", "C"];
    const update = () => render(html`<bk-sortable @reorder=${(e: CustomEvent<SortableReorderDetail>) => {
      const [x] = data.splice(e.detail.from, 1);
      data.splice(e.detail.to, 0, x);
      update();
    }}>${repeat(data, (d) => d, (d) => html`<div>${d}</div>`)}</bk-sortable>`, host);
    update();
    const el = host.querySelector("bk-sortable")!;
    await el.updateComplete;
    const a = el.items[0];
    a.focus();
    await key(a, " ");
    await key(a, "End");
    await key(a, " ");
    expect(data).toEqual(["B", "C", "A"]);
    expect(texts(el)).toEqual(["B", "C", "A"]);
    await frame();
    expect(document.activeElement).toBe(el.items[2]);
    // Rendering again keeps the order (Lit's markers are intact).
    update();
    expect(texts(el)).toEqual(["B", "C", "A"]);
  });

  it("touch: a long press picks up an item without a handle", async () => {
    const [el] = await mount(rows("uncontrolled"));
    const a = el.items[0];
    const r = a.getBoundingClientRect();
    pointer(a, "pointerdown", r.left + 5, r.top + 5, "touch");
    pointer(a, "pointermove", r.left + 5, r.top + 7, "touch");
    expect(a.hasAttribute("data-sortable-dragging")).toBe(false);
    await new Promise((res) => setTimeout(res, 350));
    expect(a.hasAttribute("data-sortable-dragging")).toBe(true);
    const last = el.items[3].getBoundingClientRect();
    pointer(a, "pointermove", r.left + 5, last.bottom - 2, "touch");
    await frame();
    pointer(a, "pointerup", r.left + 5, last.bottom - 2, "touch");
    await settle();
    expect(texts(el)).toEqual(["B", "C", "D", "A"]);
  });

  it("touch: moving before the long press scrolls instead of dragging", async () => {
    const [el] = await mount(rows());
    const a = el.items[0];
    const r = a.getBoundingClientRect();
    pointer(a, "pointerdown", r.left + 5, r.top + 5, "touch");
    pointer(a, "pointermove", r.left + 5, r.top + 30, "touch");
    await new Promise((res) => setTimeout(res, 350));
    expect(a.hasAttribute("data-sortable-dragging")).toBe(false);
  });

  describe("handle menu (no dragging)", () => {
    const handled = (attrs = "uncontrolled", label = "List") =>
      `<bk-sortable ${attrs} label="${label}">${["A", "B", "C"].map((t) => `<div style="height:40px"><span data-sortable-handle style="display:inline-block;width:20px;height:20px"></span>${t}</div>`).join("")}</bk-sortable>`;
    const click = (target: HTMLElement) => {
      const r = target.getBoundingClientRect();
      target.dispatchEvent(new MouseEvent("click", { detail: 1, clientX: r.left + 5, clientY: r.top + 5, bubbles: true, composed: true, cancelable: true }));
    };
    const menuOf = (el: BkSortable) => el.shadowRoot!.querySelector<HTMLElement & { updateComplete: Promise<unknown>; open: boolean; items: HTMLElement[] }>("bk-menu-context")!;
    const choose = async (el: BkSortable, value: string) => {
      const item = menuOf(el).items.find((i) => (i as HTMLElement & { value: string }).value === value)!;
      item.click();
      await settle();
      await frame();
    };

    it("a click on the handle, without movement, opens the menu and Move down reorders", async () => {
      const [el] = await mount(handled());
      const events = collect(el);
      const handle = el.items[0].querySelector<HTMLElement>("[data-sortable-handle]")!;
      expect(handle.getAttribute("aria-haspopup")).toBe("menu");
      handle.focus();
      pointer(handle, "pointerdown", 10, 10);
      pointer(handle, "pointerup", 10, 10);
      click(handle);
      await loadHandleMenu();
      await settle();
      await menuOf(el).updateComplete;
      await frame();
      expect(menuOf(el).open).toBe(true);
      const values = menuOf(el).items.map((i) => (i as HTMLElement & { value: string }).value);
      expect(values).toEqual(["up", "down", "top", "bottom"]);
      expect(menuOf(el).items[0].hasAttribute("disabled")).toBe(true); // first item: no Move up
      await choose(el, "down");
      expect(events).toHaveLength(1);
      expect(events[0].detail).toMatchObject({ from: 0, to: 1 });
      expect(texts(el)).toEqual(["B", "A", "C"]);
      expect(live(el)).toBe("A dropped. Position 2 of 3.");
    });

    it("Move to bottom and Move to top", async () => {
      const [el] = await mount(handled());
      click(el.items[1].querySelector<HTMLElement>("[data-sortable-handle]")!);
      await settle();
      await menuOf(el).updateComplete;
      await choose(el, "bottom");
      expect(texts(el)).toEqual(["A", "C", "B"]);
    });

    it("a group offers Move to <list> for each other list", async () => {
      const lists = await mount(`${handled('group="g" uncontrolled', "Todo")}${handled('group="g" uncontrolled', "Done")}`);
      const [todo, done] = lists;
      const events = collect(todo);
      click(todo.items[0].querySelector<HTMLElement>("[data-sortable-handle]")!);
      await settle();
      await menuOf(todo).updateComplete;
      const labels = menuOf(todo).items.map((i) => i.textContent!.trim());
      expect(labels).toContain("Move to Done");
      await choose(todo, "list-0");
      expect(events[0].detail).toMatchObject({ from: 0, to: 3, fromList: todo, toList: done });
      expect(texts(done)).toEqual(["A", "B", "C", "A"]);
    });

    it("an item without a handle does not open a menu on click", async () => {
      const [el] = await mount(rows("uncontrolled"));
      click(el.items[0]);
      await settle();
      expect(el.shadowRoot!.querySelector("bk-menu-context")).toBeNull();
    });
  });
});
