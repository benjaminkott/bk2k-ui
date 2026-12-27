import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-transform.js";
import type { BkTransform, TransformChange, TransformItem } from "./bk-transform.js";
import { settled } from "../testing.js";

// The picture has 1000 by 500 pixels and shows at half the size, at 20, 10 of the screen.
const A: TransformItem = { value: "a", label: "A", x: 300, y: 200, width: 200, height: 100 };
const B: TransformItem = { value: "b", label: "B", x: 340, y: 220, width: 200, height: 100 };
const FAR: TransformItem = { value: "far", label: "Far", x: 800, y: 350, width: 100, height: 100 };
type Log = { type: string; detail: TransformChange }[];

async function mount(items: TransformItem[], value = "", controlled = true) {
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:20px;top:10px;width:500px;height:250px";
  const el = document.createElement("bk-transform") as BkTransform;
  Object.assign(el, { width: 1000, height: 500, items, value, label: "Picture" });
  const log: Log = [];
  for (const type of ["select", "edit", "input", "change"]) el.addEventListener(type, (e) => {
    const { detail } = e as CustomEvent<TransformChange>;
    log.push({ type, detail });
    if (controlled && type === "input") {
      const { x, y, width, height, rotation } = detail;
      el.items = el.items.map((i) => (i.value === detail.value ? { ...i, x, y, width, height, rotation } : i));
    }
  });
  host.append(el);
  document.body.append(host);
  await settled(host);
  await frames();
  return { el, log, types: () => log.map((l) => l.type), last: () => log.at(-1)!.detail };
}
const frames = (n = 2) => new Promise<void>((done) => { const next = () => (n-- ? requestAnimationFrame(next) : done()); next(); });
const screen = (x: number, y: number) => ({ clientX: 20 + x / 2, clientY: 10 + y / 2 });
const partOf = (el: BkTransform, selector: string) => el.shadowRoot!.querySelector<HTMLElement>(selector);
const fire = (target: EventTarget, type: string, at: { clientX: number; clientY: number }, more: PointerEventInit = {}) =>
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, ...at, ...more }));

/** Drags from one place of the picture to another, from a grip or from what is there. */
async function drag(el: BkTransform, from: [number, number], to: [number, number], { grip, end = true, ...more }: { grip?: string; end?: boolean } & PointerEventInit = {}) {
  const at = screen(...from), target = grip ? partOf(el, grip)! : document.elementFromPoint(at.clientX, at.clientY)!.shadowRoot!.elementFromPoint(at.clientX, at.clientY)!;
  fire(target, "pointerdown", at, more);
  fire(window, "pointermove", screen((from[0] + to[0]) / 2, (from[1] + to[1]) / 2), more);
  fire(window, "pointermove", screen(...to), more);
  await frames();
  if (end) { fire(window, "pointerup", screen(...to), more); await frames(3); }
}
const clickAt = (el: BkTransform, x: number, y: number, count = 1) => userEvent.click(el, { position: { x: x / 2, y: y / 2 }, clickCount: count } as object);
const RIGHT_BOTTOM = '[data-hx="1"][data-hy="1"]';
afterEach(() => { document.body.innerHTML = ""; });

describe("bk-transform", () => {
  it("a click chooses the top item, a further click the one below, and a click beside all none", async () => {
    const { el, log } = await mount([A, B, FAR]);
    await clickAt(el, 320, 210);
    expect(el.value).toBe("b");
    await new Promise((r) => setTimeout(r, 550)); // not a double click
    await clickAt(el, 320, 210);
    await expect.poll(() => el.value).toBe("a");
    await clickAt(el, 600, 60);
    expect(el.value).toBe("");
    expect(log.map((l) => l.detail.value)).toEqual(["b", "a", ""]);
  });

  it("a double click edits the chosen item and does not choose the one below", async () => {
    const { el, log } = await mount([A, B]);
    await userEvent.dblClick(el, { position: { x: 160, y: 105 } });
    await userEvent.dblClick(el, { position: { x: 160, y: 105 } });
    await new Promise((r) => setTimeout(r, 350));
    expect(log.map((l) => [l.type, l.detail.value])).toEqual([["select", "b"], ["edit", "b"], ["edit", "b"]]);
  });

  it("a double click edits the top item also when the one below is chosen", async () => {
    const { el, log } = await mount([A, B], "a");
    await userEvent.dblClick(el, { position: { x: 160, y: 105 } });
    await new Promise((r) => setTimeout(r, 350));
    expect(log.map((l) => [l.type, l.detail.value])).toEqual([["select", "b"], ["edit", "b"]]);
  });

  it("the release after Escape does not choose the item below", async () => {
    const { el } = await mount([A, B], "b");
    await drag(el, [320, 210], [380, 210], { end: false });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    fire(window, "pointerup", screen(320, 210));
    el.shadowRoot!.querySelector(".layer")!.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, detail: 1, ...screen(320, 210) }));
    await new Promise((r) => setTimeout(r, 350));
    expect(el.value).toBe("b");
    // The next press counts again.
    await clickAt(el, 600, 60);
    expect(el.value).toBe("");
  });

  it("the app can refuse a choice", async () => {
    const { el } = await mount([A]);
    el.addEventListener("select", (e) => e.preventDefault());
    await clickAt(el, 300, 200);
    expect(el.value).toBe("");
  });

  it("a drag moves an item in pixels of the picture, with one change at the end", async () => {
    const { el, types, last } = await mount([A, FAR]);
    await drag(el, [300, 200], [340, 224]);
    expect(el.value).toBe("a");
    expect(last()).toEqual({ value: "a", type: "move", handle: undefined, x: 340, y: 224, width: 200, height: 100, rotation: 0 });
    expect(types().filter((t) => t === "change")).toHaveLength(1);
    expect(types().at(-1)).toBe("change");
  });

  it("a click without a move changes nothing", async () => {
    const { el, types } = await mount([A], "a");
    await clickAt(el, 300, 200);
    expect(types()).toEqual([]);
  });

  it("snaps to the middle with a line, and Alt switches it off", async () => {
    const { el, last } = await mount([A], "a");
    await drag(el, [300, 200], [494, 170], { end: false });
    expect(last()).toMatchObject({ x: 500, y: 170 });
    expect(partOf(el, ".guide.x")!.getBoundingClientRect().left).toBeCloseTo(269.5, 0);
    fire(window, "pointerup", screen(494, 170));
    await frames();
    expect(partOf(el, ".guide")).toBeNull();
    await drag(el, [500, 170], [512, 170], { altKey: true });
    expect(last().x).toBe(512);
    el.snap = "off";
    await drag(el, [512, 170], [494, 170]);
    expect(last().x).toBe(494);
  });

  it("Shift keeps a move on one axis", async () => {
    const { el, last } = await mount([A], "a");
    await drag(el, [300, 200], [370, 220], { shiftKey: true });
    expect(last()).toMatchObject({ x: 370, y: 200 });
  });

  it("Escape puts the item back without a change", async () => {
    const { el, types, last } = await mount([A], "a");
    await drag(el, [300, 200], [360, 160], { end: false });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await frames();
    fire(window, "pointerup", screen(360, 160));
    expect(last()).toMatchObject({ x: 300, y: 200 });
    expect(types()).not.toContain("change");
    expect(el.items[0]).toMatchObject({ x: 300, y: 200 });
  });

  it("each item has the grips that it names, and the event names the grip", async () => {
    const { el, last } = await mount([{ ...A, corners: "ratio", sides: "x" }], "a");
    const grips = () => [...el.shadowRoot!.querySelectorAll('[part="grip"]')].length;
    expect(grips()).toBe(6);
    await drag(el, [400, 250], [440, 270], { grip: RIGHT_BOTTOM });
    expect(last()).toMatchObject({ type: "resize", handle: "bottom-right", width: 240, height: 120, x: 320, y: 210 });
    await drag(el, [200, 210], [180, 210], { grip: '[data-hx="-1"][data-hy="0"]' });
    expect(last()).toMatchObject({ handle: "left", width: 260, height: 120 });
    el.items = [{ ...A, corners: "ratio", sides: "none" }];
    await el.updateComplete;
    expect(grips()).toBe(4);
    el.items = [{ ...A, turn: false }];
    await el.updateComplete;
    expect(partOf(el, ".turn")).toBeNull();
  });

  it("a low item keeps the grips of its sides, further out than the corners", async () => {
    const { el } = await mount([{ ...A, height: 24, corners: "ratio", sides: "x" }], "a");
    const at = (selector: string) => partOf(el, selector)!.getBoundingClientRect();
    expect(at('[data-hx="1"][data-hy="0"]').left).toBeGreaterThanOrEqual(at(RIGHT_BOTTOM).right);
  });

  it("the frame follows other values of the app during the drag", async () => {
    const { el, log } = await mount([A], "a", false);
    el.addEventListener("input", (e) => {
      const { x, y, width } = (e as unknown as CustomEvent<TransformChange>).detail;
      el.items = [{ ...A, x, y, width, height: 300 }];
    });
    await drag(el, [400, 200], [440, 200], { grip: '[data-hx="1"][data-hy="0"]', end: false });
    expect(partOf(el, ".frame")!.offsetHeight).toBe(150);
    fire(window, "pointerup", screen(440, 200));
    await frames(4);
    expect(partOf(el, ".frame")!.offsetHeight).toBe(150);
    expect(log.at(-1)!.type).toBe("change");
  });

  it("new data for another reason do not stop a drag", async () => {
    const { el } = await mount([A], "a", false);
    await drag(el, [300, 200], [340, 200], { end: false });
    el.items = [{ ...A }];
    await el.updateComplete;
    expect(partOf(el, ".frame")!.getBoundingClientRect().left).toBeCloseTo(20 + 120, 0);
    fire(window, "pointerup", screen(340, 200));
  });

  it("turns with its grip and snaps to a quarter", async () => {
    const { el, last } = await mount([A], "a");
    await drag(el, [300, 300], [202, 203], { grip: ".turn" });
    expect(last()).toMatchObject({ type: "turn", handle: "turn", rotation: 90, x: 300, y: 200 });
  });

  it("the user can choose a locked item, but not change it", async () => {
    const { el, types } = await mount([{ ...A, locked: true }]);
    await clickAt(el, 300, 200);
    expect(el.value).toBe("a");
    await drag(el, [300, 200], [360, 200]);
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(types()).toEqual(["select"]);
    expect(partOf(el, ".grip")).toBeNull();
  });

  it("an item outside the picture shows a line, and the user can move it back", async () => {
    const { el, last } = await mount([{ ...A, y: 650 }]);
    expect(partOf(el, ".item")!.classList).toContain("outside");
    await drag(el, [300, 650], [340, 300]);
    expect(last()).toMatchObject({ x: 340, y: 300 });
    expect(partOf(el, ".item")!.classList).not.toContain("outside");
  });

  it("the keys move, resize, turn and edit, with one change per press", async () => {
    const { el, log, last } = await mount([{ ...A, corners: "ratio", sides: "x" }, FAR]);
    await userEvent.tab();
    expect(el.value).toBe("a");
    await userEvent.keyboard("{ArrowRight}");
    expect(last()).toMatchObject({ x: 301, y: 200 });
    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(last()).toMatchObject({ x: 301, y: 210 });
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    expect(last()).toMatchObject({ handle: "right", width: 201, height: 100 });
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(last()).toMatchObject({ handle: "bottom-right", height: 101, width: 203.01 });
    await userEvent.keyboard("{PageUp}");
    expect(last()).toMatchObject({ type: "turn", rotation: 1 });
    expect(log.filter((l) => l.type === "change")).toHaveLength(5);
    await userEvent.keyboard("{Enter}");
    expect(log.at(-1)!.type).toBe("edit");
    await userEvent.tab();
    expect(el.value).toBe("far");
  });

  it("a held key is one change", async () => {
    const { el, types } = await mount([A], "a");
    const item = partOf(el, ".item")!;
    item.focus();
    for (const repeat of [false, true, true]) item.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", repeat, bubbles: true, cancelable: true }));
    item.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowLeft", bubbles: true }));
    expect(types()).toEqual(["input", "input", "input", "change"]);
    expect(el.items[0].x).toBe(297);
  });

  it("a finger moves only the chosen item", async () => {
    const { el, types } = await mount([A]);
    await drag(el, [300, 200], [360, 200], { pointerType: "touch" });
    expect(types()).toEqual([]);
    el.value = "a";
    await el.updateComplete;
    expect(getComputedStyle(partOf(el, ".item")!).touchAction).toBe("none");
    await drag(el, [300, 200], [360, 200], { pointerType: "touch" });
    expect(types().at(-1)).toBe("change");
  });

  it("the grip that turns goes to the other side at the edge of the picture", async () => {
    const { el } = await mount([{ ...A, y: 440 }], "a");
    expect(partOf(el, ".turn")!.classList).toContain("above");
    await drag(el, [300, 350], [390, 440], { grip: ".turn", end: false });
    // It stays on its side while the user turns the item.
    expect(partOf(el, ".frame")!.style.getPropertyValue("--_bk-transform-r")).toBe("90deg");
    expect(partOf(el, ".turn")!.classList).toContain("above");
    fire(window, "pointerup", screen(390, 440));
  });
});
