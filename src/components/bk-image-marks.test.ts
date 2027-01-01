import { afterEach, describe, expect, it, vi } from "vitest";
import { cdp, userEvent } from "vitest/browser";
import { imageAreaOutline, imageAreaPath } from "./bk-image-areas.js";
import type { BkImageAreas } from "./bk-image-areas.js";
import "./bk-image-crops.js";
import type { BkImageCrops, ImageCropItem } from "./bk-image-crops.js";

/** A picture of 600 × 400 px. */
async function mount<T extends HTMLElement & { updateComplete: Promise<unknown> }>(el: T, data: Partial<T>) {
  const host = document.createElement("div");
  host.style.cssText = "position: relative; width: 600px; height: 400px";
  Object.assign(el, data);
  host.append(el);
  document.body.append(host);
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  await el.updateComplete;
  const log: string[] = [];
  for (const type of ["select", "input", "change"]) el.addEventListener(type, () => log.push(type));
  return { el, root: el.shadowRoot!, host, log };
}
const pointer = (target: EventTarget, type: string, x: number, y: number) => target.dispatchEvent(new PointerEvent(type, { pointerId: 7, button: 0, clientX: x, clientY: y, bubbles: true, composed: true }));
const middle = (el: Element) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] as const; };

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-image-crops", () => {
  const crops: ImageCropItem[] = [
    { id: "wide", label: "4:3", ratio: "4/3", x: 0.1, y: 0.1, width: 0.4, height: 0.45 },
    { id: "free", label: "Free", x: 0.55, y: 0.2, width: 0.4, height: 0.5 },
  ];
  const make = (data: Partial<BkImageCrops>) => mount(document.createElement("bk-image-crops"), data);

  it("a crop without a place is the largest one of its format in the middle", async () => {
    const { el } = await make({ crops: [{ id: "a", label: "1:1", ratio: "1" }, { id: "b", label: "All" }], value: "a" });
    expect(el.crops[0]).toMatchObject({ x: 0.1667, y: 0, width: 0.6667, height: 1 });
    expect(el.crops[1]).toMatchObject({ x: 0, y: 0, width: 1, height: 1 });
  });

  it("shows all crops at their places; a tag or a press on a crop chooses it, and the app can prevent it", async () => {
    const { el, root, host, log } = await make({ crops, value: "wide" });
    const box = host.getBoundingClientRect(), f = root.querySelector(".crop-frame")!.getBoundingClientRect(), o = root.querySelector(".other")!.getBoundingClientRect();
    expect([f.left - box.left, f.top - box.top, f.width, f.height].map(Math.round)).toEqual([60, 40, 240, 180]);
    expect([o.left - box.left, o.width].map(Math.round)).toEqual([330, 240]);
    root.querySelectorAll<HTMLElement>(".tag")[1].click();
    await el.updateComplete;
    expect(el.value).toBe("free");
    expect([...root.querySelectorAll(".tag")].map((t) => t.getAttribute("aria-pressed"))).toEqual(["false", "true"]);
    el.addEventListener("select", (e) => e.preventDefault());
    root.querySelector<HTMLElement>(".other")!.click();
    expect(el.value).toBe("free");
    expect(log).toEqual(["select", "select"]);
  });

  it("a drag moves the chosen crop and keeps it in the picture; Escape takes it back", async () => {
    const { el, root, log } = await make({ crops, value: "wide" });
    const box = root.querySelector<HTMLElement>(".chosen")!, frame = root.querySelector(".crop-frame")!;
    const [x, y] = middle(frame);
    pointer(frame, "pointerdown", x, y);
    pointer(box, "pointermove", x + 60, y + 40);
    expect(el.crops[0]).toMatchObject({ x: 0.2, y: 0.2, width: 0.4, height: 0.45 });
    await userEvent.keyboard("{Escape}");
    expect(el.crops[0]).toMatchObject({ x: 0.1, y: 0.1 });
    pointer(box, "pointerup", x, y);
    expect(log).toEqual(["input", "input"]);
    pointer(frame, "pointerdown", x, y);
    pointer(box, "pointermove", x + 900, y + 900);
    pointer(box, "pointerup", x + 900, y + 900);
    expect(el.crops[0]).toMatchObject({ x: 0.6, y: 0.55 });
    expect(el.crops[1]).toEqual(crops[1]);
    expect(log.at(-1)).toBe("change");
  });

  it("a grip keeps the ratio in pixels; a crop without a ratio takes any shape", async () => {
    const { el, root } = await make({ crops, value: "wide" });
    const drag = async (dx: number, dy: number) => {
      await el.updateComplete;
      const grip = root.querySelector('.crop-grip[data-hx="1"][data-hy="1"]')!, box = root.querySelector(".chosen")!, [x, y] = middle(grip);
      pointer(grip, "pointerdown", x, y);
      pointer(box, "pointermove", x + dx, y + dy);
      pointer(box, "pointerup", x + dx, y + dy);
    };
    await drag(60, 10);
    const a = el.crops[0];
    expect((a.width! * 600) / (a.height! * 400)).toBeCloseTo(4 / 3, 2);
    expect(a.width).toBeCloseTo(0.5, 2);
    el.value = "free";
    await drag(-60, 40);
    expect(el.crops[1].width).toBeCloseTo(0.3, 2);
    expect(el.crops[1].height).toBeCloseTo(0.6, 2);
  });

  it("the keys move and size the crop; `readonly` stops them", async () => {
    const { el, root, log } = await make({ crops, value: "free" });
    root.querySelector<HTMLElement>(".chosen")!.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(el.crops[1].x).toBeCloseTo(0.53, 3);
    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(el.crops[1].height).toBeCloseTo(0.52, 3);
    await userEvent.keyboard("{0}");
    expect(el.crops[1]).toMatchObject({ x: 0, y: 0, width: 1, height: 1 });
    expect(log).toEqual(["change", "change", "change"]);
    await userEvent.keyboard("{0}");
    expect(log.length).toBe(3);
    el.readonly = true;
    await el.updateComplete;
    expect(root.querySelector(".crop-grip")).toBe(null);
    expect(root.querySelector(".chosen")!.hasAttribute("tabindex")).toBe(false);
  });

  it("tags at the same place stand one below the other", async () => {
    const { root } = await make({ crops: [{ id: "a", label: "Cover" }, { id: "b", label: "Header" }, { id: "c", label: "Card" }], value: "a" });
    const tags = [...root.querySelectorAll(".tag")].map((t) => t.getBoundingClientRect());
    expect(tags[1].top).toBeGreaterThanOrEqual(tags[0].bottom);
    expect(tags[2].top).toBeGreaterThanOrEqual(tags[1].bottom);
  });

  it("no tag covers another one when crops start close to the same corner, in any order and at any height", async () => {
    const at = (id: string, x: number, y: number, label = id): ImageCropItem => ({ id, label, x, y, width: 0.3, height: 0.3 });
    const { root, host } = await make({ crops: [at("a", 0.1, 0.17), at("b", 0.12, 0.1), at("c", 0.1, 0.2), at("A long name of a crop", 0.02, 0.5), at("d", 0.3, 0.52), at("far", 0.65, 0.1)], value: "a" });
    for (const height of [400, 180]) {
      host.style.height = `${height}px`;
      const tags = [...root.querySelectorAll(".tag")].map((t) => t.getBoundingClientRect());
      for (const [i, a] of tags.entries()) for (const b of tags.slice(i + 1)) expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true);
      expect(Math.round(tags[5].top)).toBe(Math.round(tags[1].top)); // a tag with room stays at its crop
    }
  });
});

describe("bk-image-areas", () => {
  const square = [{ x: 0.2, y: 0.2 }, { x: 0.6, y: 0.2 }, { x: 0.6, y: 0.6 }, { x: 0.2, y: 0.6 }];
  const areas = [{ id: "a", label: "Card", points: square }, { id: "b", label: "Table", points: [{ x: 0.7, y: 0.7 }, { x: 0.9, y: 0.7 }, { x: 0.8, y: 0.9 }] }];
  const make = (data: Partial<BkImageAreas>) => mount(document.createElement("bk-image-areas"), { areas, value: "a", ...data });
  const points = (root: ShadowRoot) => [...root.querySelectorAll<HTMLElement>(".point")];

  it("puts a point of the chosen area at its place, with a name and a value", async () => {
    const { root, host } = await make({});
    const box = host.getBoundingClientRect(), all = points(root), [x, y] = middle(all[1]);
    expect([x - box.left, y - box.top].map(Math.round)).toEqual([360, 80]);
    expect(all.length).toBe(4);
    expect(all[1].getAttribute("aria-label")).toBe("Card: Point 2 of 4");
    expect(all[1].getAttribute("aria-valuetext")).toBe("60% from the left, 20% from the top");
  });

  it("a drag moves one point and stays in the picture; Escape takes it back", async () => {
    const { el, root, log } = await make({});
    const p = points(root)[0], [x, y] = middle(p);
    pointer(p, "pointerdown", x, y);
    pointer(window, "pointermove", x + 30, y - 400);
    expect(el.areas[0].points[0]).toMatchObject({ x: 0.25, y: 0 });
    expect(el.areas[0].points[1]).toEqual(square[1]);
    await userEvent.keyboard("{Escape}");
    expect(el.areas[0].points).toEqual(square);
    expect(log).toEqual(["input", "input"]);
    pointer(p, "pointerdown", x, y);
    pointer(window, "pointermove", x + 30, y);
    pointer(window, "pointerup", x + 30, y);
    expect(log.at(-1)).toBe("change");
  });

  it("the keys move, add and remove a point; the focus stays in the area and three points stay", async () => {
    const { el, root } = await make({});
    points(root)[1].focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(el.areas[0].points[1].x).toBe(0.605);
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.areas[0].points.length).toBe(5);
    expect(root.activeElement).toBe(points(root)[2]);
    for (let i = 0; i < 4; i++) { await userEvent.keyboard("{Delete}"); await el.updateComplete; }
    expect(el.areas[0].points.length).toBe(3);
    expect(points(root)).toContain(root.activeElement);
  });

  it("Ctrl and a press anywhere on the line adds a point there, which follows the pointer; a double click removes it", async () => {
    const { el, root, host, log } = await make({});
    const box = host.getBoundingClientRect(), hit = root.querySelector(".hit")!, x = box.left + 180, y = box.top + 84;
    const down = (ctrlKey: boolean) => hit.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 7, button: 0, clientX: x, clientY: y, bubbles: true, composed: true, ctrlKey }));
    down(false);
    pointer(window, "pointerup", x, y);
    expect(el.areas[0].points.length).toBe(4);
    down(true);
    pointer(window, "pointermove", x, y - 40);
    pointer(window, "pointerup", x, y - 40);
    await el.updateComplete;
    expect(el.areas[0].points.length).toBe(5);
    expect(el.areas[0].points[1].x).toBeCloseTo(0.3, 2);
    expect(el.areas[0].points[1].y).toBeCloseTo(0.1, 2);
    expect(log.filter((t) => t === "change").length).toBe(1);
    await userEvent.dblClick(points(root)[1]);
    expect(el.areas[0].points).toEqual(square);
  });

  it("a real press with Ctrl adds a point and one with Alt removes it; the pointer shows the key", async () => {
    const { el, root } = await make({});
    const stage = root.querySelector<HTMLElement>(".stage")!, cursor = (e: Element) => getComputedStyle(e).cursor;
    await userEvent.hover(points(root)[1]);
    expect(cursor(points(root)[1])).toBe("move");
    await userEvent.keyboard("{Alt>}");
    expect(stage.dataset.key).toBe("minus");
    expect(cursor(points(root)[1])).toContain("url(");
    await userEvent.keyboard("{/Alt}");
    expect(stage.dataset.key).toBe("");
    await userEvent.keyboard("{Control>}");
    expect(cursor(root.querySelector(".hit")!)).toContain("copy");
    await userEvent.click(root.querySelector(".hit")!, { position: { x: 60, y: 12 } });
    await userEvent.keyboard("{/Control}");
    await el.updateComplete;
    expect(el.areas[0].points.length).toBe(5);
    await userEvent.click(points(root)[1], { modifiers: ["Alt"] });
    await el.updateComplete;
    expect(el.areas[0].points).toEqual(square);
    for (const i of [0, 0]) { await userEvent.click(points(root)[i], { modifiers: ["Alt"] }); await el.updateComplete; }
    expect(el.areas[0].points.length).toBe(3);
  });

  const press = (root: ShadowRoot, x: number, y: number, to?: [number, number]) => {
    const canvas = root.querySelector(".canvas")!, r = canvas.getBoundingClientRect();
    pointer(canvas, "pointerdown", r.left + x, r.top + y);
    if (to) pointer(window, "pointermove", r.left + to[0], r.top + to[1]);
    pointer(window, "pointerup", r.left + (to?.[0] ?? x), r.top + (to?.[1] ?? y));
  };
  const choose = async (root: ShadowRoot, value: string) => {
    await vi.waitFor(() => expect(root.querySelector("bk-menu-context")?.matches("[open]")).toBe(true));
    await userEvent.click(root.querySelector(`bk-menu-item[value=${value}]`)!);
  };

  // Before the tests with a right click: after one, Chromium sends no touch of the devtools protocol to the frame of the tests.
  it("the menu of a real tap stays open, also after the first one", async () => {
    const { root } = await make({});
    const session = cdp() as unknown as { send(method: string, params: object): Promise<unknown> };
    const frame = window.frameElement!.getBoundingClientRect(), scale = frame.width / window.innerWidth;
    const menu = () => root.querySelector("bk-menu-context");
    for (const i of [0, 2]) {
      const [x, y] = middle(points(root)[i]);
      await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: frame.left + x * scale, y: frame.top + y * scale }] });
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await vi.waitFor(() => expect(menu()?.open).toBe(true));
      await new Promise((r) => setTimeout(r, 150));
      expect(menu()!.open).toBe(true);
      menu()!.hide();
      await vi.waitFor(() => expect(menu()!.open).toBe(false));
    }
  });

  it("a right click on a point opens its menu; the last three points stay", async () => {
    const { el, root, log } = await make({});
    const colour = (i: number) => getComputedStyle(points(root)[i].querySelector(".dot")!).backgroundColor;
    await userEvent.click(points(root)[1], { button: "right" });
    await vi.waitFor(() => expect(colour(1)).not.toBe(colour(0)));
    await choose(root, "minus");
    await vi.waitFor(() => expect(el.areas[0].points).toEqual([square[0], square[2], square[3]]));
    expect(log).toEqual(["input", "change"]);
    await el.updateComplete;
    await userEvent.click(points(root)[0], { button: "right" });
    await vi.waitFor(() => expect(root.querySelector("bk-menu-context")?.matches("[open]")).toBe(true));
    expect(root.querySelector("bk-menu-item[value=minus]")!.hasAttribute("disabled")).toBe(true);
    await choose(root, "plus");
    await vi.waitFor(() => expect(el.areas[0].points.length).toBe(4));
  });

  it("a right click in the area adds a point on the nearest line", async () => {
    const { el, root, host } = await make({});
    await userEvent.click(host, { button: "right", position: { x: 180, y: 90 } });
    await choose(root, "plus");
    await vi.waitFor(() => expect(el.areas[0].points.length).toBe(5));
    expect(el.areas[0].points[1].x).toBeCloseTo(0.3, 2);
    expect(el.areas[0].points[1].y).toBe(0.2);
  });

  it("a tap of a finger opens the menu, a drag of a finger does not, and a fixed area has none", async () => {
    const { el, root } = await make({});
    const p = points(root)[0], [x, y] = middle(p);
    const touch = (target: EventTarget, type: string, px: number) => target.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: "touch", button: 0, clientX: px, clientY: y, bubbles: true, composed: true }));
    touch(p, "pointerdown", x);
    touch(window, "pointermove", x + 12);
    touch(window, "pointerup", x + 12);
    await el.updateComplete;
    expect(root.querySelector("bk-menu-context")).toBe(null);
    touch(p, "pointerdown", x);
    touch(window, "pointerup", x);
    await vi.waitFor(() => expect(root.querySelector("bk-menu-context")?.matches("[open]")).toBe(true));
    el.fixed = true;
    await el.updateComplete;
    const right = new PointerEvent("contextmenu", { pointerType: "mouse", bubbles: true, cancelable: true });
    points(root)[0].dispatchEvent(right);
    expect(right.defaultPrevented).toBe(false);
    expect(root.querySelector("bk-menu-context")).toBe(null);
  });

  it("the app draws with methods: it knows the number of points, takes one back, closes and stops", async () => {
    const { el, root } = await make({});
    const counts: number[] = [];
    let cancelled = 0;
    el.addEventListener("draw", (e) => counts.push((e as CustomEvent<{ points: unknown[] }>).detail.points.length));
    el.addEventListener("cancel", () => cancelled++);
    expect([el.undoPoint(), el.finishDrawing(), el.drawnPoints]).toEqual([false, false, 0]);
    el.draw({ id: "n", label: "N" });
    await el.updateComplete;
    press(root, 60, 60);
    press(root, 120, 60, [180, 90]);
    press(root, 120, 120);
    expect([el.drawnPoints, counts]).toEqual([3, [0, 1, 2, 3]]);
    expect(el.undoPoint()).toBe(true);
    expect([el.drawnPoints, el.finishDrawing(), el.drawing]).toEqual([2, false, true]);
    press(root, 90, 200);
    expect(el.finishDrawing()).toBe(true);
    await el.updateComplete;
    expect([el.drawing, el.drawnPoints, el.value, el.areas[2].points.length, el.activePoint]).toEqual([false, 0, "n", 3, 0]);
    await el.focusPoint(2);
    expect([root.activeElement === points(root)[2], el.activePoint]).toEqual([true, 2]);
    el.draw({ id: "m", label: "M" });
    el.stopDrawing();
    expect([el.drawing, cancelled]).toEqual([false, 1]);
  });

  it("`step` sets how far an arrow key moves a point and a handle", async () => {
    const { el, root } = await make({ step: 1 / 6000 });
    el.curvePoint(true, 1);
    await el.focusPoint(1);
    const { x, y, out } = el.areas[0].points[1];
    await userEvent.keyboard("{ArrowRight}{Shift>}{ArrowDown}{/Shift}");
    expect(el.areas[0].points[1].x - x).toBeCloseTo(1 / 6000, 5);
    expect(el.areas[0].points[1].y - y).toBeCloseTo(10 / 6000, 5);
    await el.updateComplete;
    root.querySelectorAll<HTMLElement>(".handle")[1].focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(el.areas[0].points[1].out!.x - out!.x).toBeCloseTo(1 / 6000, 5);
  });

  it("a drag in the area moves all its points, up to the edge of the picture", async () => {
    const { el, root } = await make({});
    const line = root.querySelector(".chosen .line")!, [x, y] = middle(line);
    pointer(line, "pointerdown", x, y);
    pointer(window, "pointermove", x + 900, y + 40);
    pointer(window, "pointerup", x + 900, y + 40);
    expect(el.areas[0].points[0]).toMatchObject({ x: 0.6, y: 0.3 });
    expect(el.areas[0].points[2]).toMatchObject({ x: 1, y: 0.7 });
  });

  it("`fixed` keeps the number of points, `readonly` shows none, a tag chooses another area", async () => {
    const { el, root, log } = await make({ fixed: true });
    expect(root.querySelector(".hit")).toBe(null);
    points(root)[0].focus();
    await userEvent.keyboard("{Delete}{Enter}");
    expect(el.addPoint(0)).toBe(false);
    expect(el.areas[0].points.length).toBe(4);
    root.querySelectorAll<HTMLElement>(".tag")[1].click();
    await el.updateComplete;
    expect([el.value, points(root).length, log.at(-1)]).toEqual(["b", 3, "select"]);
    el.readonly = true;
    await el.updateComplete;
    expect(points(root).length).toBe(0);
  });

  it("draws an area: a click is a corner, a drag a curve, a click on the first point closes it", async () => {
    const { el, root, log } = await make({ areas: [], value: "" });
    el.draw({ id: "new", label: "New" });
    await el.updateComplete;
    expect(el.drawing).toBe(true);
    press(root, 120, 80);
    press(root, 360, 80, [420, 120]);
    press(root, 360, 240);
    await el.updateComplete;
    expect(log).toEqual([]);
    const first = root.querySelector(".first.ready")!, [x, y] = middle(first);
    pointer(first, "pointerdown", x, y);
    await el.updateComplete;
    expect([el.drawing, el.value, log.join()]).toEqual([false, "new", "change"]);
    expect(el.areas[0].points).toEqual([{ x: 0.2, y: 0.2 }, { x: 0.6, y: 0.2, in: { x: -0.1, y: -0.1 }, out: { x: 0.1, y: 0.1 }, smooth: true }, { x: 0.6, y: 0.6 }]);
  });

  it("drawing with the keys: Backspace takes a point back, Escape stops, Enter makes an area or closes it", async () => {
    const { el, root } = await make({});
    let cancelled = 0;
    el.addEventListener("cancel", () => cancelled++);
    el.draw({ id: "n", label: "N" });
    await el.updateComplete;
    for (const x of [60, 120, 180]) press(root, x, x);
    await userEvent.keyboard("{Backspace}{Enter}");
    expect(el.drawing).toBe(true); // two points are no area
    await userEvent.keyboard("{Escape}");
    expect([el.drawing, cancelled, el.areas.length]).toEqual([false, 1, 2]);
    el.draw({ id: "n", label: "N" });
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect([el.value, el.areas[2].points.length, root.activeElement === points(root)[0]]).toEqual(["n", 4, true]);
  });

  it("the menu makes a point a curve; a handle bends it, and the other one turns with it, except with Alt", async () => {
    const { el, root } = await make({});
    await userEvent.click(points(root)[0], { button: "right" });
    await choose(root, "curve");
    await vi.waitFor(() => expect(el.areas[0].points[0].smooth).toBe(true));
    await el.updateComplete;
    const handles = () => [...root.querySelectorAll<HTMLElement>(".handle")];
    expect(handles().length).toBe(2);
    const drag = (altKey: boolean) => {
      const h = handles()[1], [x, y] = middle(h);
      h.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 7, button: 0, clientX: x, clientY: y, bubbles: true, composed: true, altKey }));
      pointer(window, "pointermove", x + 30, y + 30);
      pointer(window, "pointerup", x + 30, y + 30);
    };
    drag(false);
    let p = el.areas[0].points[0];
    expect(p.in!.x * p.out!.y - p.in!.y * p.out!.x).toBeCloseTo(0, 4);
    expect(p.in!.x * p.out!.x + p.in!.y * p.out!.y).toBeLessThan(0);
    const before = p.in;
    await el.updateComplete;
    drag(true);
    p = el.areas[0].points[0];
    expect([p.in, p.smooth]).toEqual([before, false]);
    el.curvePoint(false, 0);
    expect(el.areas[0].points[0]).toEqual(square[0]);
  });

  it("a new point on a curve keeps the shape; the outline is a path or a list of points", async () => {
    const { el } = await make({});
    el.curvePoint(true, 1);
    const length = (d: string) => { const path = document.createElementNS("http://www.w3.org/2000/svg", "path"); path.setAttribute("d", d); return path.getTotalLength(); };
    const d = () => imageAreaPath(el.areas[0].points, 600, 400), before = length(d());
    el.addPoint(0, 0.3);
    expect(el.areas[0].points.length).toBe(5);
    expect(length(d())).toBeCloseTo(before, 0);
    expect(imageAreaPath(square, 100, 100)).toBe("M20 20L60 20L60 60L20 60L20 20Z");
    expect(imageAreaOutline(square)).toEqual(square);
    expect(imageAreaOutline(el.areas[0].points, 8).length).toBe(2 + 3 * 8);
  });
});
