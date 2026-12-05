import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-image-crop.js";
import type { BkImageCrop } from "./bk-image-crop.js";

const picture = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="400" height="200" fill="#4a7"/><rect x="200" width="200" height="200" fill="#a47"/></svg>`);

async function mount(attrs = `ratio="1"`): Promise<BkImageCrop> {
  const host = document.createElement("div");
  host.style.width = "300px";
  host.innerHTML = `<form><bk-image-crop name="avatar" src="${picture}" ${attrs} label="Profile photo"></bk-image-crop></form>`;
  document.body.append(host);
  const el = host.querySelector("bk-image-crop")!;
  await el.updateComplete;
  await vi.waitFor(() => expect(el.rect).toBeDefined());
  await el.updateComplete;
  return el;
}
afterEach(() => (document.body.innerHTML = ""));
const stage = (el: BkImageCrop) => el.shadowRoot!.querySelector<HTMLElement>(".stage")!;
const key = async (el: BkImageCrop, k: string, shift = false) => {
  stage(el).dispatchEvent(new KeyboardEvent("keydown", { key: k, shiftKey: shift, bubbles: true }));
  await el.updateComplete;
};

describe("bk-image-crop", () => {
  it("starts with the largest centred crop of the frame's ratio; the form value is the rectangle", async () => {
    const el = await mount();
    expect(el.rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
    expect(new FormData(el.closest("form")!).get("avatar")).toBe("100,0,200,200");
    const wide = await mount(`ratio="2/1"`);
    expect(wide.rect).toEqual({ x: 0, y: 0, width: 400, height: 200 });
  });

  it("is a named group; the frame is the focusable part with a hint", async () => {
    const el = await mount();
    expect(stage(el).getAttribute("role")).toBe("group");
    expect(stage(el).getAttribute("aria-label")).toBe("Profile photo");
    expect(stage(el).getAttribute("tabindex")).toBe("0");
    expect(el.shadowRoot!.querySelector("#help")!.textContent).toContain("The arrow keys");
  });

  it("arrow keys move the picture inside the limits; Shift moves further", async () => {
    const el = await mount();
    const x0 = el.rect!.x;
    await key(el, "ArrowRight");
    expect(el.rect!.x).toBeLessThan(x0);
    await key(el, "ArrowLeft", true);
    await key(el, "ArrowLeft", true);
    await key(el, "ArrowLeft", true);
    // The crop cannot leave the picture.
    expect(el.rect!.x + el.rect!.width).toBeLessThanOrEqual(400);
    for (let i = 0; i < 20; i++) await key(el, "ArrowRight", true);
    expect(el.rect!.x).toBe(0);
  });

  it("plus and minus zoom; zoom makes the crop smaller; 0 resets", async () => {
    const el = await mount();
    await key(el, "+", true);
    expect(el.zoom).toBeCloseTo(1.5);
    expect(el.rect!.width).toBeLessThan(200);
    await key(el, "-", true);
    await key(el, "-", true);
    expect(el.zoom).toBe(1);
    await key(el, "+");
    await key(el, "0");
    expect(el.zoom).toBe(1);
    expect(el.rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
  });

  it("every drag has a single-pointer alternative: a click moves the centre there, zoom buttons and a slider change the size", async () => {
    const el = await mount();
    const zoom = el.shadowRoot!.querySelector("bk-zoom")!;
    await zoom.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".controls > bk-button, .moves").length).toBe(0);
    const buttons = [...zoom.shadowRoot!.querySelectorAll("bk-button")];
    expect(buttons).toHaveLength(2);
    let detail: unknown;
    el.addEventListener("change", (e) => (detail = (e as CustomEvent).detail));
    buttons.find((b) => b.label === "Zoom in")!.click();
    await el.updateComplete;
    expect(el.zoom).toBeCloseTo(1.25);
    expect(detail).toMatchObject({ width: expect.any(Number) });
    // A click left of the middle moves the crop to the left.
    const before = el.rect!.x;
    const r = stage(el).getBoundingClientRect();
    const pointer = (type: string, x: number) => stage(el).dispatchEvent(new PointerEvent(type, { clientX: x, clientY: r.top + r.height / 2, pointerId: 4, pointerType: "mouse", button: 0, bubbles: true, composed: true }));
    pointer("pointerdown", r.left + r.width * 0.3);
    pointer("pointerup", r.left + r.width * 0.3);
    await el.updateComplete;
    expect(el.rect!.x).toBeLessThan(before);
    expect(zoom.shadowRoot!.querySelector("bk-input-slider")!.getAttribute("aria-label")).toBe("Zoom level");
    for (const b of buttons) expect(b.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
  });

  it("a drag with the pointer moves the picture and fires input, then change", async () => {
    const el = await mount();
    const types: string[] = [];
    el.addEventListener("input", () => types.push("input"));
    el.addEventListener("change", () => types.push("change"));
    const s = stage(el);
    const fire = (type: string, x: number) => s.dispatchEvent(new PointerEvent(type, { pointerId: 3, pointerType: "touch", clientX: x, clientY: 50, bubbles: true }));
    const x0 = el.rect!.x;
    fire("pointerdown", 100);
    fire("pointermove", 60);
    fire("pointerup", 60);
    await el.updateComplete;
    expect(el.rect!.x).toBeGreaterThan(x0);
    expect(types).toEqual(["input", "change"]);
  });

  it("toBlob crops in the browser; the output follows the ratio", async () => {
    const el = await mount(`ratio="2/1"`);
    const blob = await el.toBlob({ width: 100 });
    expect(blob).not.toBeNull();
    const bitmap = await createImageBitmap(blob!);
    expect([bitmap.width, bitmap.height]).toEqual([100, 50]);
  });

  it("form reset goes back to the centred crop", async () => {
    const el = await mount();
    await key(el, "+", true);
    el.closest("form")!.reset();
    await el.updateComplete;
    expect(el.zoom).toBe(1);
    expect(el.rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
  });
  it("free: starts with the whole picture; arrows move the frame, Shift and the arrows change its size, 0 selects all", async () => {
    const el = await mount(`variant="free"`);
    expect(el.rect).toEqual({ x: 0, y: 0, width: 400, height: 200 });
    expect(stage(el).querySelectorAll("[part=grip]").length).toBe(8);
    // Each grip sits on the outer line of the frame: the corner grips on its corners.
    const f = stage(el).querySelector("[part=frame]")!.getBoundingClientRect();
    const g = stage(el).querySelector('[part=grip][data-hx="1"][data-hy="1"]')!.getBoundingClientRect();
    const g0 = stage(el).querySelector('[part=grip][data-hx="-1"][data-hy="-1"]')!.getBoundingClientRect();
    expect(g.left + g.width / 2).toBeCloseTo(f.right, 0);
    expect(g.top + g.height / 2).toBeCloseTo(f.bottom, 0);
    expect(g0.left + g0.width / 2).toBeCloseTo(f.left, 0);
    expect(g0.top + g0.height / 2).toBeCloseTo(f.top, 0);
    await key(el, "ArrowLeft", true);
    await key(el, "ArrowLeft", true);
    await key(el, "ArrowUp", true);
    const small = el.rect!;
    expect(small.width).toBe(384);
    expect(small.height).toBe(196);
    await key(el, "ArrowRight");
    expect(el.rect!.x).toBeGreaterThan(small.x);
    await key(el, "ArrowLeft", true);
    expect(el.rect!.width).toBeLessThan(small.width);
    expect(el.rect!.height).toBe(small.height);
    await key(el, "0");
    expect(el.rect).toEqual({ x: 0, y: 0, width: 400, height: 200 });
  });

  it("free: a key that changes nothing fires no change", async () => {
    const el = await mount(`variant="free"`);
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    // The frame covers the whole picture: Shift+ArrowRight cannot make it wider, ArrowRight cannot move it.
    await key(el, "ArrowRight", true);
    await key(el, "ArrowRight");
    expect(el.rect).toEqual({ x: 0, y: 0, width: 400, height: 200 });
    expect(changes).toEqual([]);
    await key(el, "ArrowLeft", true);
    expect(changes).toEqual([el.value]);
  });

  it("free with ratio: the frame keeps the shape; Shift and an arrow change both sides", async () => {
    const el = await mount(`variant="free" ratio="1"`);
    expect(el.rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
    await key(el, "ArrowLeft", true);
    const r = el.rect!;
    expect(r.width).toBe(r.height);
    expect(r.width).toBeLessThan(200);
  });

  it("free: a drag inside moves the frame, a grip resizes it, a drag outside draws a new frame; input, then change", async () => {
    const el = await mount(`variant="free"`);
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    el.setRect({ x: 100, y: 50, width: 100, height: 50 });
    await el.updateComplete;
    const s = stage(el);
    const img = s.querySelector<HTMLElement>(".image")!.getBoundingClientRect();
    const scale = img.width / 400;
    const at = (x: number, y: number) => ({ clientX: img.left + x * scale, clientY: img.top + y * scale });
    const pointer = (target: Element, type: string, x: number, y: number) =>
      target.dispatchEvent(new PointerEvent(type, { ...at(x, y), pointerId: 3, pointerType: "mouse", button: 0, bubbles: true, composed: true }));
    // Move: from the middle of the frame 40 source pixels to the right.
    pointer(s, "pointerdown", 150, 75);
    pointer(s, "pointermove", 190, 75);
    pointer(s, "pointerup", 190, 75);
    await el.updateComplete;
    expect(el.rect!.x).toBeCloseTo(140, -1);
    expect(el.rect!.width).toBe(100);
    expect(events).toEqual(["input", "change"]);
    // Resize: the bottom end grip to (300, 150).
    const grip = s.querySelector<HTMLElement>('[part=grip][data-hx="1"][data-hy="1"]')!;
    pointer(grip, "pointerdown", 240, 100);
    pointer(grip, "pointermove", 300, 150);
    pointer(grip, "pointerup", 300, 150);
    await el.updateComplete;
    expect(el.rect!.x).toBeCloseTo(140, -1);
    expect(el.rect!.x + el.rect!.width).toBeCloseTo(300, -1);
    expect(el.rect!.y + el.rect!.height).toBeCloseTo(150, -1);
    // New: a drag outside the frame.
    pointer(s, "pointerdown", 10, 10);
    pointer(s, "pointermove", 60, 40);
    pointer(s, "pointerup", 60, 40);
    await el.updateComplete;
    const r = el.rect!;
    expect([r.x, r.y]).toEqual([10, 10]);
    expect(r.width).toBeCloseTo(50, -1);
    expect(r.height).toBeCloseTo(30, -1);
  });

  it("free: a click without a drag changes nothing; toBlob crops the frame; the form value is the rectangle", async () => {
    const el = await mount(`variant="free"`);
    el.setRect({ x: 0, y: 0, width: 100, height: 100 });
    await el.updateComplete;
    const img = stage(el).querySelector<HTMLElement>(".image")!.getBoundingClientRect();
    const scale = img.width / 400;
    const pointer = (type: string) => stage(el).dispatchEvent(new PointerEvent(type, { clientX: img.left + 300 * scale, clientY: img.top + 100 * scale, pointerId: 6, pointerType: "mouse", button: 0, bubbles: true, composed: true }));
    let changes = 0;
    el.addEventListener("change", () => changes++);
    pointer("pointerdown");
    pointer("pointerup");
    await el.updateComplete;
    expect(el.rect).toEqual({ x: 0, y: 0, width: 100, height: 100 });
    expect(changes).toBe(0);
    expect(new FormData(el.closest("form")!).get("avatar")).toBe("0,0,100,100");
    const blob = await el.toBlob();
    const bitmap = await createImageBitmap(blob!);
    expect([bitmap.width, bitmap.height]).toEqual([100, 100]);
  });

  it("free: speaks the help and the status in German", async () => {
    const el = await mount(`variant="free" lang="de"`);
    expect(el.shadowRoot!.querySelector("#help")!.textContent).toContain("Die Pfeiltasten verschieben den Ausschnitt.");
  });
  it("free: the corner grips draw an L, the edge grips a bar, in the colour of the frame; the ends follow the radius scale", async () => {
    const el = await mount(`variant="free"`);
    const corner = stage(el).querySelector<HTMLElement>('[part=grip][data-hx="-1"][data-hy="-1"]')!;
    const edge = stage(el).querySelector<HTMLElement>('[part=grip][data-hx="0"][data-hy="-1"]')!;
    const l = getComputedStyle(corner, "::after"), bar = getComputedStyle(edge, "::after");
    expect(parseFloat(l.borderTopWidth)).toBeGreaterThan(2);
    expect(parseFloat(l.borderLeftWidth)).toBeGreaterThan(2);
    expect(l.borderRightWidth).toBe("0px");
    expect(parseFloat(bar.width)).toBeGreaterThan(parseFloat(bar.height) * 3);
    const probe = document.createElement("div");
    probe.style.color = "var(--bk-on-media)";
    document.body.append(probe);
    expect(l.borderTopColor).toBe(getComputedStyle(probe).color);
    expect(corner.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
    el.style.setProperty("--bk-radius-scale", "0");
    expect(getComputedStyle(corner, "::after").borderTopLeftRadius).toBe("0px");
  });
  it("free: the zoom enlarges the picture behind the frame; the frame stays, the crop becomes smaller around its centre", async () => {
    const el = await mount(`variant="free"`);
    el.setRect({ x: 200, y: 50, width: 100, height: 100 });
    await el.updateComplete;
    const img = () => stage(el).querySelector<HTMLElement>(".image")!.getBoundingClientRect();
    const frame = () => stage(el).querySelector<HTMLElement>("[part=frame]")!.getBoundingClientRect();
    const width = img().width;
    const before = frame();
    let changes = 0;
    el.addEventListener("change", () => changes++);
    await key(el, "+");
    expect(img().width).toBeCloseTo(width * 1.25, 0);
    const after = frame();
    for (const k of ["left", "top", "width", "height"] as const) expect(after[k]).toBeCloseTo(before[k], 0);
    expect(el.rect).toEqual({ x: 210, y: 60, width: 80, height: 80 });
    expect(changes).toBe(1);
    await key(el, "-");
    expect(el.rect).toEqual({ x: 200, y: 50, width: 100, height: 100 });
    // The keys move the frame out of the view of a zoomed picture: the view follows.
    await key(el, "+");
    await key(el, "+");
    const box = stage(el).getBoundingClientRect();
    for (let i = 0; i < 15; i++) await key(el, "ArrowRight");
    expect(frame().right).toBeLessThanOrEqual(box.right + 1);
    await key(el, "0");
    expect(img().width).toBeCloseTo(width, 0);
    expect(el.rect).toEqual({ x: 0, y: 0, width: 400, height: 200 });
  });
  it("free: a new ratio gives the largest crop of that format in the middle; no ratio gives the whole picture", async () => {
    const el = await mount(`variant="free"`);
    el.ratio = "1";
    await el.updateComplete;
    expect(el.rect).toEqual({ x: 100, y: 0, width: 200, height: 200 });
    el.ratio = "16/9";
    await el.updateComplete;
    expect(el.rect!.height).toBe(200);
    expect(el.rect!.width).toBe(356);
    el.ratio = "";
    await el.updateComplete;
    expect(el.rect).toEqual({ x: 0, y: 0, width: 400, height: 200 });
  });
});
