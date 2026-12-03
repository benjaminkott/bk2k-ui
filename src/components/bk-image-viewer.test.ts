import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-image-viewer.js";
import type { BkImageViewer, ImageViewerItem } from "./bk-image-viewer.js";

const pixel = (fill: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="${fill}"/></svg>`)}`;
const items: ImageViewerItem[] = ["red", "green", "blue"].map((c) => ({ src: pixel(c), alt: `${c} square`, caption: `The ${c} one` }));

async function mount(props: Partial<BkImageViewer> = {}) {
  const el = document.createElement("bk-image-viewer");
  el.style.height = "300px";
  Object.assign(el, { items }, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const sr = (el: BkImageViewer) => el.shadowRoot!;
const key = (el: BkImageViewer, k: string) => sr(el).querySelector(".viewer")!.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-image-viewer", () => {
  it("renders inline as a named, focusable region with counter and caption", async () => {
    const el = await mount({ index: 1 });
    const region = sr(el).querySelector<HTMLElement>(".viewer")!;
    expect(region.getAttribute("role")).toBe("region");
    expect(region.getAttribute("aria-label")).toBe("Image viewer");
    expect(region.tabIndex).toBe(0);
    expect(sr(el).querySelector(".counter [aria-hidden]")!.textContent).toBe("2 / 3");
    expect(sr(el).querySelector(".caption")!.textContent).toBe("The green one");
    expect(region.getBoundingClientRect().height).toBe(300);
    el.focus();
    expect(sr(el).activeElement).toBe(region);
  });

  it("navigates with keys and fires a bubbling change", async () => {
    const el = await mount();
    const seen: number[] = [];
    document.body.addEventListener("change", (e) => seen.push((e as CustomEvent).detail.index));
    key(el, "ArrowRight");
    key(el, "End");
    await el.updateComplete;
    expect(seen).toEqual([1, 2]);
    expect(el.index).toBe(2);
  });

  it("puts the zoom tools in the middle of the toolbar and the actions at its end", async () => {
    const el = await mount();
    const b = document.createElement("button");
    b.textContent = "Close";
    b.slot = "actions";
    el.append(b);
    await el.updateComplete;
    const bar = sr(el).querySelector("[part=toolbar]")!.getBoundingClientRect();
    const tools = sr(el).querySelector(".tools")!.getBoundingClientRect();
    expect(Math.abs((tools.left + tools.right) / 2 - (bar.left + bar.right) / 2)).toBeLessThan(1);
    // The tools are one bar with one background, as tall as a single control.
    const toolsEl = sr(el).querySelector(".tools")!;
    expect(getComputedStyle(toolsEl).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    const single = sr(el).querySelector<HTMLElement>(".nav")!;
    expect(Math.abs(tools.height - single.getBoundingClientRect().height)).toBeLessThan(1);
    const pad = parseFloat(getComputedStyle(sr(el).querySelector("[part=toolbar]")!).paddingInlineEnd);
    expect(Math.abs(b.getBoundingClientRect().right - (bar.right - pad))).toBeLessThan(1);
  });

  it("offers an actions slot in the toolbar", async () => {
    const el = await mount();
    const b = document.createElement("button");
    b.slot = "actions";
    el.append(b);
    await el.updateComplete;
    expect((sr(el).querySelector<HTMLSlotElement>('slot[name="actions"]')!).assignedElements()).toEqual([b]);
  });

  it("shows the zoom level in real pixels, zooms to the actual size with 1 and draws large pixels sharp", async () => {
    const el = await mount();
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const img = () => sr(el).querySelector<HTMLImageElement>(".image")!;
    for (let i = 0; i < 50 && !img().classList.contains("loaded"); i++) await frame();
    await frame();
    const level = () => sr(el).querySelector(".level")!.textContent;
    // The 40 × 30 image is fitted larger than its real size.
    const fitScale = () => { const r = img().getBoundingClientRect(); return Math.min(r.width / 40, r.height / 30); };
    await vi.waitFor(() => expect(level()).toBe(`${Math.round(fitScale() * 100)}%`));
    const k = fitScale();
    expect(img().classList.contains("pixelated")).toBe(true);
    key(el, "1");
    await frame();
    expect(level()).toBe("100%");
    expect(img().classList.contains("pixelated")).toBe(false);
    key(el, "+");
    key(el, "+");
    key(el, "+");
    await frame();
    expect(level()).toBe("338%");
    expect(img().classList.contains("pixelated")).toBe(true);
    key(el, "0");
    await frame();
    expect(level()).toBe(`${Math.round(k * 100)}%`);
    const names = [...sr(el).querySelectorAll(".tools bk-button")].map((b) => b.getAttribute("label"));
    expect(names).toEqual(["Zoom out", "Zoom in", "Fit to view", "Actual size"]);
    expect(sr(el).querySelector(".level")!.getAttribute("aria-label")).toBe("Zoom level");
    expect(el.current).toBe(items[0]);
  });

  it("pans a zoomed image with buttons, no dragging needed; they show only while zoomed", async () => {
    const el = await mount();
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const img = () => sr(el).querySelector<HTMLImageElement>(".image")!;
    for (let i = 0; i < 50 && !img().classList.contains("loaded"); i++) await frame();
    const group = sr(el).querySelector<HTMLElement>("[part=pan]")!;
    expect(group.getAttribute("role")).toBe("group");
    expect(group.getAttribute("aria-label")).toBe("Pan the image");
    expect(group.hidden).toBe(true);
    key(el, "+");
    key(el, "+");
    key(el, "+");
    await frame();
    await el.updateComplete;
    expect(group.hidden).toBe(false);
    const x = () => new DOMMatrix(sr(el).querySelector<HTMLElement>(".frame")!.style.transform).m41;
    const names = [...group.querySelectorAll("bk-button")].map((b) => b.getAttribute("label"));
    expect(names).toEqual(["Pan left", "Pan up", "Pan down", "Pan right"]);
    const start = x();
    group.querySelectorAll<HTMLElement>("bk-button")[3].click(); // Pan right: the image moves left
    await frame();
    expect(x()).toBeLessThan(start);
    group.querySelectorAll<HTMLElement>("bk-button")[0].click();
    await frame();
    expect(x()).toBeCloseTo(start, 0);
    key(el, "0");
    await frame();
    await el.updateComplete;
    expect(group.hidden).toBe(true);
  });

  it("the wheel zooms at the pointer; a drag pans and stops at the edges of the image", async () => {
    const el = await mount();
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const img = () => sr(el).querySelector<HTMLImageElement>(".image")!;
    for (let i = 0; i < 50 && !img().classList.contains("loaded"); i++) await frame();
    await frame();
    const stage = sr(el).querySelector<HTMLElement>(".stage")!;
    const r0 = img().getBoundingClientRect();
    // The image fills the height of the wide frame: a point at a quarter of its height stays under the pointer while the wheel zooms.
    const px = r0.left + r0.width / 2, py = r0.top + r0.height / 4;
    const fy = (py - r0.top) / r0.height;
    stage.dispatchEvent(new WheelEvent("wheel", { deltaY: -300, clientX: px, clientY: py, bubbles: true, cancelable: true }));
    await frame();
    const r1 = img().getBoundingClientRect();
    expect(r1.width).toBeGreaterThan(r0.width * 1.5);
    expect(Math.abs(r1.top + fy * r1.height - py)).toBeLessThan(1.5);
    // A long drag stops where the edge of the image meets the edge of the frame, on both sides.
    const pointer = (type: string, x: number, y: number) => stage.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 5, pointerType: "mouse", button: 0, bubbles: true, composed: true }));
    const drag = async (dx: number) => {
      pointer("pointerdown", px, py);
      pointer("pointermove", px + Math.sign(dx) * 20, py);
      pointer("pointermove", px + dx, py);
      pointer("pointerup", px + dx, py);
      await frame();
    };
    const box = sr(el).querySelector<HTMLElement>(".frame")!;
    const shift = () => new DOMMatrix(box.style.transform).m41;
    const zoom = () => new DOMMatrix(box.style.transform).a;
    // The 40 × 30 image fills the width of the frame or its height, whichever comes first.
    const fitW = Math.min(box.offsetWidth / 40, box.offsetHeight / 30) * 40;
    const limit = Math.max(0, (fitW * zoom() - box.offsetWidth) / 2);
    await drag(5000);
    expect(shift()).toBeCloseTo(limit, 0);
    await drag(5000);
    expect(shift()).toBeCloseTo(limit, 0);
    await drag(-10000);
    expect(shift()).toBeCloseTo(-limit, 0);
  });

  it("cuts the placeholder to the shape of the full image, so nothing jumps when it arrives", async () => {
    const wide = (fill: string) =>
      `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="50"><rect width="200" height="50" fill="${fill}"/></svg>`)}`;
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    const shape = (img: HTMLImageElement) => { const r = img.getBoundingClientRect(); return r.width / r.height; };
    // Known size: the shape is right from the first frame.
    const el = await mount({ items: [{ src: pixel("red"), full: wide("red"), alt: "Wide", width: 200, height: 50 }] });
    const ph = () => sr(el).querySelector<HTMLImageElement>(".placeholder")!;
    expect(ph().classList.contains("shaped")).toBe(true);
    expect(shape(ph())).toBeCloseTo(4, 1);
    el.remove();
    // Unknown size: the placeholder stays hidden until the full image tells its size.
    const el2 = await mount({ items: [{ src: pixel("blue"), full: wide("blue"), alt: "Wide" }] });
    const ph2 = () => sr(el2).querySelector<HTMLImageElement>(".placeholder");
    for (let i = 0; i < 30; i++) {
      const p = ph2();
      if (p && getComputedStyle(p).visibility === "visible") expect(shape(p)).toBeCloseTo(4, 1);
      await frame();
    }
    const img = sr(el2).querySelector<HTMLImageElement>(".image")!;
    expect(shape(img)).toBeGreaterThan(0);
    expect(img.naturalWidth / img.naturalHeight).toBe(4);
  });
});

