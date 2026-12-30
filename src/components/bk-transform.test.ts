import { afterEach, describe, expect, it } from "vitest";
import { cdp, userEvent } from "vitest/browser";
import "./bk-stage.js";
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

  describe("two fingers", () => {
    type Finger = [id: number, x: number, y: number];
    const finger = (target: EventTarget, type: string, [id, x, y]: Finger) => fire(target, type, screen(x, y), { pointerType: "touch", pointerId: id, isPrimary: id === 1 });
    const down = (el: BkTransform, f: Finger) => { const at = screen(f[1], f[2]); finger(el.shadowRoot!.elementFromPoint(at.clientX, at.clientY) ?? document.elementFromPoint(at.clientX, at.clientY)!, "pointerdown", f); };
    const move = async (...fingers: Finger[]) => { for (const f of fingers) finger(window, "pointermove", f); await frames(); };
    const up = async (...fingers: Finger[]) => { for (const f of fingers) finger(window, "pointerup", f); await frames(3); };
    const escape = () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));

    it("resize and move the item around the point between them, with one change", async () => {
      const { el, types, last } = await mount([{ ...A, corners: "ratio" }], "a");
      down(el, [1, 260, 200]);
      down(el, [2, 300, 200]);
      // The point between them, 280, is 20 left of the centre. At double the size it is 40.
      await move([1, 250, 230], [2, 330, 230]);
      expect(last()).toEqual({ value: "a", type: "pinch", handle: undefined, x: 330, y: 230, width: 400, height: 200, rotation: 0 });
      await up([1, 250, 230], [2, 330, 230]);
      expect(types().filter((t) => t === "change")).toHaveLength(1);
      expect(types().at(-1)).toBe("change");
      expect(last()).toMatchObject({ type: "pinch", x: 330, y: 230, width: 400, height: 200 });
    });

    it("turn the item only after a small turn, and it snaps to a quarter", async () => {
      const { el, last, types } = await mount([A], "a");
      down(el, [1, 250, 200]);
      down(el, [2, 350, 200]);
      const at = (degrees: number): Finger[] => [-1, 1].map((side, i) => [i + 1, 300 + side * 50 * Math.cos((degrees * Math.PI) / 180), 200 + side * 50 * Math.sin((degrees * Math.PI) / 180)]);
      await move(...at(4));
      expect(types()).toEqual([]);
      await move(...at(35));
      expect(last()).toMatchObject({ rotation: 30, x: 300, y: 200, width: 200 });
      await move(...at(70));
      await move(...at(97));
      expect(last().rotation).toBe(90);
      await up(...at(97));
      expect(last()).toMatchObject({ type: "pinch", rotation: 90 });
    });

    it("keep the spot of a turned item", async () => {
      const { el, last } = await mount([{ ...A, rotation: 90 }], "a");
      down(el, [1, 300, 220]);
      down(el, [2, 300, 260]);
      await move([1, 300, 200], [2, 300, 280]);
      expect(last()).toMatchObject({ x: 300, y: 160, width: 400, height: 200, rotation: 90 });
      await up([1, 300, 200], [2, 300, 280]);
    });

    it("change only what the item allows", async () => {
      const { el, last } = await mount([{ ...A, corners: "none", turn: false }], "a");
      down(el, [1, 260, 200]);
      down(el, [2, 340, 200]);
      await move([1, 320, 140], [2, 320, 300]);
      expect(last()).toMatchObject({ x: 320, y: 220, width: 200, height: 100, rotation: 0 });
      await up([1, 320, 140], [2, 320, 300]);
      const locked = await mount([{ ...A, locked: true }], "a");
      down(locked.el, [1, 260, 200]);
      down(locked.el, [2, 340, 200]);
      await move([1, 200, 200], [2, 400, 200]);
      await up([1, 200, 200], [2, 400, 200]);
      expect(locked.types()).toEqual([]);
    });

    it("do not make the item smaller than the smallest size", async () => {
      const { el, last } = await mount([A], "a");
      down(el, [1, 210, 200]);
      down(el, [2, 390, 200]);
      await move([1, 299, 200], [2, 301, 200]);
      expect(last()).toMatchObject({ width: 16, height: 8 });
      await up([1, 299, 200], [2, 301, 200]);
    });

    it("take a move over and leave a move behind, without a jump and with one change", async () => {
      const { el, log, types, last } = await mount([A, FAR], "a");
      down(el, [1, 280, 200]);
      await move([1, 310, 210]);
      await move([1, 313, 217]);
      expect(last()).toMatchObject({ type: "move", x: 333, y: 217 });
      const steps = log.length;
      down(el, [2, 353, 217]);
      await frames();
      expect(log).toHaveLength(steps);
      await move([2, 393, 217]);
      expect(last()).toMatchObject({ type: "pinch", x: 353, y: 217, width: 400, height: 200 });
      await up([1, 313, 217]);
      expect(types()).not.toContain("change");
      expect(last()).toMatchObject({ x: 353, y: 217, width: 400 });
      // The left edge is 3 pixels from a guide after this step: a short way does not snap.
      await move([2, 397, 217]);
      expect(last()).toMatchObject({ x: 357, y: 217, width: 400 });
      await move([2, 453, 260]);
      expect(last()).toMatchObject({ type: "pinch", x: 413, y: 250, width: 400 }); // the middle of the picture
      await up([2, 453, 260]);
      expect(types().filter((t) => t === "change")).toHaveLength(1);
    });

    it("a finger on a grip counts as on the item", async () => {
      const { el, last } = await mount([A], "a");
      finger(partOf(el, RIGHT_BOTTOM)!, "pointerdown", [1, 400, 250]);
      await move([1, 420, 260]);
      expect(last()).toMatchObject({ type: "resize", handle: "bottom-right", width: 220 });
      down(el, [2, 220, 160]);
      await move([1, 440, 270], [2, 200, 150]);
      expect(last()).toMatchObject({ type: "pinch", handle: undefined, width: 264 });
      await up([1, 440, 270], [2, 200, 150]);
    });

    it.each(["Escape", "pointercancel"])("%s puts the item back without a change", async (how) => {
      const { el, types, last } = await mount([A], "a");
      down(el, [1, 280, 200]);
      await move([1, 320, 200]);
      down(el, [2, 360, 200]);
      await move([2, 460, 260]);
      if (how === "Escape") escape(); else finger(window, "pointercancel", [2, 460, 260]);
      await frames();
      expect(last()).toMatchObject({ x: 300, y: 200, width: 200, height: 100, rotation: 0 });
      const steps = types().length;
      await move([1, 200, 200]);
      await up([1, 200, 200], [2, 460, 260]);
      expect(types()).toHaveLength(steps);
      expect(types()).not.toContain("change");
      // The next touch counts again.
      down(el, [1, 280, 200]);
      down(el, [2, 320, 200]);
      await move([2, 360, 200]);
      expect(last()).toMatchObject({ width: 400 });
      await up([1, 280, 200], [2, 360, 200]);
      expect(types().at(-1)).toBe("change");
    });

    it("one of them can be beside the item on the stage, and then the page does not zoom", async () => {
      const stage = document.createElement("bk-stage"), { el, last, types } = await mount([A], "a");
      stage.ratio = "2/1";
      el.parentElement!.style.width = "600px";
      el.parentElement!.append(stage);
      el.slot = "overlay";
      stage.append(el);
      await settled(stage);
      await frames();
      const touch = (target: Element, type: string) => { const e = new Event(type, { bubbles: true, composed: true, cancelable: true }); target.dispatchEvent(e); return e.defaultPrevented; };
      // The first one is on the empty area of the stage, left of the picture.
      const beside = { pointerType: "touch", pointerId: 1, isPrimary: true }, box = el.getBoundingClientRect(), y = box.top + 100;
      expect(box.left).toBeGreaterThan(40);
      fire(stage, "pointerdown", { clientX: box.left - 20, clientY: y }, beside);
      expect(touch(stage, "touchstart")).toBe(false);
      const item = partOf(el, ".item")!;
      fire(item, "pointerdown", { clientX: box.left + 150, clientY: y }, { ...beside, pointerId: 2, isPrimary: false });
      expect(touch(item, "touchstart")).toBe(true);
      fire(window, "pointermove", { clientX: box.left + 235, clientY: y }, { ...beside, pointerId: 2, isPrimary: false });
      await frames();
      expect(touch(stage, "touchmove")).toBe(true);
      expect(last()).toMatchObject({ type: "pinch", width: 300, height: 150 });
      fire(window, "pointerup", { clientX: box.left - 20, clientY: y }, beside);
      fire(window, "pointerup", { clientX: box.left + 235, clientY: y }, { ...beside, pointerId: 2, isPrimary: false });
      await frames();
      expect(types().at(-1)).toBe("change");
      expect(touch(stage, "touchmove")).toBe(false);
    });

    it("both beside the item belong to the page", async () => {
      const { el, types } = await mount([A, FAR], "a");
      down(el, [1, 540, 350]);
      down(el, [2, 580, 350]);
      await move([1, 500, 350], [2, 620, 350]);
      await up([1, 500, 350], [2, 620, 350]);
      expect(types()).toEqual([]);
    });
  });
});

describe("bk-transform invalid items", () => {
  const BAD: TransformItem = { ...B, value: "bad", label: "Title", invalid: true, x: 700, y: 200 };
  const itemOf = (el: BkTransform, value: string) => partOf(el, `.item[data-value="${value}"]`)!;
  const colour = (value: string) => {
    const probe = document.createElement("span");
    probe.style.color = value;
    document.body.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  };

  it("have a frame in the danger colour, chosen or not, and the grips too", async () => {
    const { el } = await mount([A, BAD], "a");
    const danger = colour("var(--bk-danger-solid)"), accent = colour("var(--bk-accent-solid)");
    expect(danger).not.toBe(accent);
    expect(getComputedStyle(itemOf(el, "a")).boxShadow).toBe("none");
    expect(getComputedStyle(itemOf(el, "bad")).boxShadow).toContain(danger);
    expect(getComputedStyle(partOf(el, ".frame")!).boxShadow).toContain(accent);
    el.value = "bad";
    await el.updateComplete;
    // One frame, not two on one another.
    expect(getComputedStyle(itemOf(el, "bad")).boxShadow).toBe("none");
    expect(getComputedStyle(partOf(el, ".frame")!).boxShadow).toContain(danger);
    expect(getComputedStyle(partOf(el, ".grip")!, "::after").borderTopColor).toBe(danger);
    el.items = [A, { ...BAD, invalid: false }];
    await el.updateComplete;
    expect(getComputedStyle(partOf(el, ".frame")!).boxShadow).toContain(accent);
  });

  it("outside the picture they keep the dashed line, in the danger colour", async () => {
    const { el } = await mount([{ ...BAD, x: 1300 }]);
    const s = getComputedStyle(itemOf(el, "bad"));
    expect([s.borderTopStyle, s.borderTopColor, s.boxShadow]).toEqual(["dashed", colour("var(--bk-danger-solid)"), "none"]);
  });

  it("the description says it first, also in German, and the live region says it after a change with the keyboard", async () => {
    const { el } = await mount([A, BAD], "bad");
    expect(itemOf(el, "a").getAttribute("aria-description")).toMatch(/^A: centre at/);
    expect(itemOf(el, "bad").getAttribute("aria-description")).toMatch(/^Title is not valid\. Title: centre at/);
    itemOf(el, "bad").focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => [...document.querySelectorAll("[aria-live], [role=status]")].map((n) => n.textContent).join()).toContain("Title is not valid. Title: centre at 701");
    document.documentElement.lang = "de";
    try {
      await expect.poll(() => itemOf(el, "bad").getAttribute("aria-description")).toMatch(/^Title ist nicht gültig\. /);
    } finally { document.documentElement.lang = "en"; }
  });

  it("forced colours: a double line, chosen or not", async () => {
    const { el } = await mount([A, BAD], "a");
    const session = cdp();
    await session.send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    try {
      expect(getComputedStyle(itemOf(el, "bad")).outlineStyle).toBe("double");
      expect(getComputedStyle(partOf(el, ".frame")!).outlineStyle).toBe("solid");
      el.value = "bad";
      await el.updateComplete;
      expect(getComputedStyle(partOf(el, ".frame")!).outlineStyle).toBe("double");
    } finally { await session.send("Emulation.setEmulatedMedia", { features: [] }); }
  });
});
