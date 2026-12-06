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
    expect(names).toEqual(["Pan up", "Pan left", "Pan right", "Pan down"]);
    // A cross: up above the centre, left and right beside it, down below. Right to left keeps the physical sides.
    const [up, left, right, down] = [...group.querySelectorAll("bk-button")].map((b) => b.getBoundingClientRect());
    const cross = () => {
      expect(up.bottom).toBeLessThanOrEqual(left.top + 0.5);
      expect(left.right).toBeLessThanOrEqual(right.left + 0.5);
      expect(down.top).toBeGreaterThanOrEqual(left.bottom - 0.5);
      expect(Math.abs(up.left - down.left)).toBeLessThan(0.5);
      expect(up.left).toBeGreaterThanOrEqual(left.right - 0.5);
    };
    cross();
    el.dir = "rtl";
    await frame();
    {
      const [u, l, r] = [...group.querySelectorAll("bk-button")].map((b) => b.getBoundingClientRect());
      expect(l.right).toBeLessThanOrEqual(r.left + 0.5);
      expect(u.left).toBeGreaterThanOrEqual(l.right - 0.5);
    }
    el.dir = "";
    const start = x();
    group.querySelectorAll<HTMLElement>("bk-button")[2].click(); // Pan right: the image moves left
    await frame();
    expect(x()).toBeLessThan(start);
    group.querySelectorAll<HTMLElement>("bk-button")[1].click();
    await frame();
    expect(x()).toBeCloseTo(start, 0);
    key(el, "0");
    await frame();
    await el.updateComplete;
    expect(group.hidden).toBe(true);
  });

  it("the wheel zooms at the pointer (immersive); a drag pans and stops at the edges of the image", async () => {
    const el = await mount({ immersive: true });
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

  it("stops at the ends without loop: the button at the end is off and the region keeps the focus; loop wraps", async () => {
    const el = await mount();
    const seen: number[] = [];
    el.addEventListener("change", (e) => seen.push((e as CustomEvent).detail.index));
    const prev = sr(el).querySelector<HTMLElement>("bk-button.prev")!;
    const next = sr(el).querySelector<HTMLElement>("bk-button.next")!;
    expect(prev.hasAttribute("disabled")).toBe(true);
    key(el, "ArrowLeft");
    el.previous();
    expect(seen).toEqual([]);
    next.focus();
    next.click();
    await el.updateComplete;
    next.click();
    await el.updateComplete;
    expect(el.index).toBe(2);
    expect(next.hasAttribute("disabled")).toBe(true);
    expect(sr(el).activeElement).toBe(sr(el).querySelector(".viewer"));
    key(el, "ArrowRight");
    expect(seen).toEqual([1, 2]);
    el.loop = true;
    await el.updateComplete;
    expect(next.hasAttribute("disabled")).toBe(false);
    key(el, "ArrowRight");
    await el.updateComplete;
    expect(el.index).toBe(0);
    expect(seen).toEqual([1, 2, 0]);
  });

  it("in a page the plain wheel scrolls until the image is zoomed; Ctrl + wheel zooms; immersive zooms with the plain wheel", async () => {
    const el = await mount();
    await loaded(el);
    const stage = sr(el).querySelector<HTMLElement>(".stage")!;
    const wheel = (init: WheelEventInit = {}) => {
      const r = stage.getBoundingClientRect();
      const e = new WheelEvent("wheel", { deltaY: -100, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, cancelable: true, ...init });
      stage.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(wheel()).toBe(false);
    expect(el.view.zoom).toBe(1);
    expect(wheel({ ctrlKey: true })).toBe(true);
    expect(el.view.zoom).toBeGreaterThan(1);
    // Zoomed: the plain wheel zooms on.
    const z = el.view.zoom;
    expect(wheel()).toBe(true);
    expect(el.view.zoom).toBeGreaterThan(z);
    el.resetZoom();
    el.immersive = true;
    await el.updateComplete;
    expect(wheel()).toBe(true);
    expect(el.view.zoom).toBeGreaterThan(1);
  });

  it("immersive: a click steps the zoom 2×, 4×, back to fit; a click beside the fitted image dismisses", async () => {
    const el = await mount({ immersive: true });
    await loaded(el);
    const stage = sr(el).querySelector<HTMLElement>(".stage")!;
    const img = sr(el).querySelector<HTMLElement>(".image")!.getBoundingClientRect();
    const click = (x: number, y: number, pointerType = "mouse") => {
      for (const type of ["pointerdown", "pointerup"]) {
        stage.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 7, pointerType, button: 0, bubbles: true, composed: true }));
      }
    };
    const cx = img.left + img.width / 2, cy = img.top + img.height / 2;
    expect(getComputedStyle(stage).cursor).toBe("zoom-in");
    click(cx, cy);
    expect(el.view.zoom).toBeCloseTo(2);
    click(cx, cy);
    expect(el.view.zoom).toBeCloseTo(4);
    click(cx, cy);
    expect(el.view.zoom).toBe(1);
    // Touch keeps the double tap: one tap does not zoom.
    click(cx, cy, "touch");
    expect(el.view.zoom).toBe(1);
    let dismissed = 0;
    el.addEventListener("dismiss", () => dismissed++);
    const r = stage.getBoundingClientRect();
    click(r.left + 2, r.top + 2);
    expect(dismissed).toBe(1);
    expect(el.view.zoom).toBe(1);
  });

  it("immersive: the keys work from anywhere in the surrounding dialog, but not from a field", async () => {
    const dialog = document.createElement("dialog");
    dialog.innerHTML = `<button>Info</button><input aria-label="Note"><bk-image-viewer immersive></bk-image-viewer>`;
    document.body.append(dialog);
    dialog.showModal();
    const el = dialog.querySelector("bk-image-viewer")!;
    el.style.height = "300px";
    el.items = items;
    await el.updateComplete;
    await loaded(el);
    const press = (target: Element, k: string) => target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
    const [button, input] = [dialog.querySelector("button")!, dialog.querySelector("input")!];
    press(button, "ArrowRight");
    await el.updateComplete;
    expect(el.index).toBe(1);
    press(button, "+");
    expect(el.view.zoom).toBeGreaterThan(1);
    press(button, "0");
    expect(el.view.zoom).toBe(1);
    press(input, "ArrowRight");
    press(input, "+");
    await el.updateComplete;
    expect(el.index).toBe(1);
    expect(el.view.zoom).toBe(1);
    // A key that a handler used already stays with it.
    button.addEventListener("keydown", (e) => e.preventDefault(), { once: true });
    press(button, "End");
    expect(el.index).toBe(1);
    // Without immersive the dialog keeps its keys.
    el.immersive = false;
    await el.updateComplete;
    press(button, "End");
    expect(el.index).toBe(1);
    dialog.close();
  });

  it("view is in fractions of the image: two viewers at different resolutions mirror each other with viewchange", async () => {
    const svg = (w: number, h: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="teal"/></svg>`)}`;
    const a = await mount({ items: [{ src: svg(40, 30), alt: "Small" }] });
    const b = await mount({ items: [{ src: svg(400, 300), alt: "Large" }] });
    // Frames of different shapes: the image fills the width of one and the height of the other.
    a.style.width = "400px";
    b.style.width = "560px";
    await Promise.all([loaded(a), loaded(b)]);
    const fromA: number[] = [], fromB: number[] = [];
    a.addEventListener("viewchange", (e) => { fromA.push((e as CustomEvent).detail.zoom); b.view = a.view; });
    b.addEventListener("viewchange", () => { fromB.push(1); a.view = b.view; });
    key(a, "+");
    key(a, "+");
    key(a, "+");
    key(a, "ArrowRight");
    await nextFrame();
    expect(fromA.length).toBeGreaterThan(0);
    expect(fromB).toEqual([]);
    const va = a.view, vb = b.view;
    expect(vb.zoom).toBeCloseTo(va.zoom, 5);
    expect(vb.x).toBeCloseTo(va.x, 3);
    expect(vb.y).toBeCloseTo(va.y, 3);
    expect(va.x).toBeGreaterThan(0.5);
    // The same part of the picture: the centre of the frame shows the same fraction of each image.
    const centreFraction = (el: BkImageViewer) => {
      const f = sr(el).querySelector(".stage")!.getBoundingClientRect();
      const i = sr(el).querySelector(".image")!.getBoundingClientRect();
      const s = Math.min(i.width / 4, i.height / 3); // the 4 : 3 image, contained in the frame
      const w = 4 * s, left = i.left + (i.width - w) / 2;
      return ((f.left + f.right) / 2 - left) / w;
    };
    await nextFrame();
    await Promise.all([a, b].flatMap((el) => sr(el).querySelector(".frame")!.getAnimations().map((t) => t.finished)));
    expect(centreFraction(b)).toBeCloseTo(centreFraction(a), 2);
    // Setting the view and resetZoom() fire no event.
    const count = fromA.length;
    a.view = { zoom: 3, x: 0.3, y: 0.6 };
    a.resetZoom();
    await nextFrame();
    expect(fromA.length).toBe(count);
  });

  it("fires load once for the shown image and gives its natural size", async () => {
    const el = document.createElement("bk-image-viewer");
    el.style.height = "300px";
    const loads: number[] = [];
    el.addEventListener("load", () => loads.push(el.naturalWidth));
    el.items = items;
    document.body.append(el);
    await vi.waitFor(() => expect(loads).toEqual([40]));
    expect(el.naturalHeight).toBe(30);
    el.index = 1;
    await vi.waitFor(() => expect(loads).toEqual([40, 40]));
    await nextFrame();
    expect(loads).toHaveLength(2);
  });

  it("without a height it takes the shape of the image, from the thumbnail until the full image is known, capped by max-height", async () => {
    const svg = (w: number, h: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="olive"/></svg>`)}`;
    const box = document.createElement("div");
    box.style.width = "600px";
    document.body.append(box);
    const el = document.createElement("bk-image-viewer");
    box.append(el);
    const shape = () => { const r = sr(el).querySelector(".frame")!.getBoundingClientRect(); return r.width / r.height; };
    // Known size: the shape at once.
    el.items = [{ src: svg(200, 100), alt: "Wide", width: 200, height: 100 }];
    await el.updateComplete;
    expect(shape()).toBeCloseTo(2, 1);
    // The full image does not load: the thumbnail gives the shape.
    el.items = [{ src: svg(300, 100), full: "data:image/png;base64,broken", alt: "Wider" }];
    await vi.waitFor(() => expect(shape()).toBeCloseTo(3, 1));
    // A cap: the viewer is not higher than the token.
    el.items = [{ src: svg(100, 200), alt: "Tall", width: 100, height: 200 }];
    el.style.setProperty("--bk-image-viewer-max-height", "240px");
    await el.updateComplete;
    expect(el.getBoundingClientRect().height).toBe(240);
    expect(sr(el).querySelector(".viewer")!.getBoundingClientRect().height).toBe(240);
  });

  it("shaped: the box takes the shape of the image under the cap, never wider than the container or the natural image", async () => {
    const svg = (w: number, h: number) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="teal"/></svg>`)}`;
    const box = document.createElement("div");
    box.style.width = "1200px";
    document.body.append(box);
    const el = document.createElement("bk-image-viewer");
    el.shaped = true;
    el.style.setProperty("--bk-image-viewer-max-height", "600px");
    box.append(el);
    const size = () => { const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; };
    // A tall image: the cap gives the height, the ratio the width.
    el.items = [{ src: svg(400, 1200), alt: "Tall", width: 400, height: 1200 }];
    await el.updateComplete;
    expect(el.hasAttribute("shaped")).toBe(true);
    expect(size()).toEqual([200, 600]);
    // The image fills the box: no backdrop at the sides. The toolbar lies over its top.
    const main = sr(el).querySelector(".main")!.getBoundingClientRect();
    const host = el.getBoundingClientRect();
    expect([Math.round(main.width), Math.round(main.height), Math.round(main.top - host.top)]).toEqual([200, 600, 0]);
    const frame = sr(el).querySelector(".frame")!.getBoundingClientRect();
    expect(Math.round(frame.width)).toBe(200);
    expect(Math.round(sr(el).querySelector("[part=toolbar]")!.getBoundingClientRect().top - host.top)).toBe(0);
    // A wide image: the container gives the width.
    el.items = [{ src: svg(2400, 600), alt: "Wide", width: 2400, height: 600 }];
    await el.updateComplete;
    expect(size()).toEqual([1200, 300]);
    // A small image: never larger than its natural size, also when the viewer reads it from the loaded image.
    el.items = [{ src: svg(300, 150), alt: "Small" }];
    await vi.waitFor(() => expect(size()).toEqual([300, 150]));
    // Without shaped, the viewer keeps the width of the container.
    el.shaped = false;
    await el.updateComplete;
    expect(size()[0]).toBe(1200);
  });

  it("keeps the last image in view while the next one loads; the spinner shows over it after --bk-loading-delay", async () => {
    const slow = "/bk-image-viewer-test-slow.png";
    const el = await mount({ items: [items[0], { src: slow, alt: "Slow", width: 40, height: 30 }, items[2]] });
    el.style.setProperty("--bk-loading-delay", "80ms");
    el.style.setProperty("--bk-loading-min", "0ms");
    await loaded(el);
    // The slow image never reports a load or an error: it stays in its loading state.
    const hold = (e: Event) => { if ((e.target as HTMLImageElement).src?.endsWith(slow)) e.stopImmediatePropagation(); };
    sr(el).addEventListener("load", hold, true);
    sr(el).addEventListener("error", hold, true);
    const previous = () => sr(el).querySelector<HTMLImageElement>(".previous");
    const visible = (img: Element | null) => !!img && getComputedStyle(img).visibility === "visible" && getComputedStyle(img).opacity === "1";
    key(el, "ArrowRight");
    await el.updateComplete;
    expect(previous()?.getAttribute("src")).toBe(items[0].src);
    expect(previous()!.getAttribute("aria-hidden")).toBe("true");
    expect(visible(previous())).toBe(true);
    expect(sr(el).querySelector(".image")!.classList.contains("loaded")).toBe(false);
    expect(sr(el).querySelector(".spinner")).toBeNull();
    await new Promise((r) => setTimeout(r, 160));
    await el.updateComplete;
    expect(sr(el).querySelector(".spinner")).not.toBeNull();
    expect(visible(previous())).toBe(true);
    // The next image before the slow one has loaded: the image in view stays.
    key(el, "ArrowRight");
    await el.updateComplete;
    expect(previous()?.getAttribute("src")).toBe(items[0].src);
    await loaded(el);
    expect(sr(el).querySelector(".image")!.getAttribute("src")).toBe(items[2].src);
    await vi.waitFor(() => expect(getComputedStyle(previous()!).visibility).toBe("hidden"));
    await vi.waitFor(() => expect(sr(el).querySelector(".spinner")).toBeNull());
  });

  it("pageable: previous and next show for one item and fire a cancelable page event (buttons and arrow keys)", async () => {
    const el = await mount({ items: items.slice(0, 1), pageable: true });
    const pages: string[] = [];
    document.body.addEventListener("page", (e) => {
      const ev = e as CustomEvent;
      expect(ev.cancelable && ev.bubbles && ev.composed).toBe(true);
      pages.push(ev.detail.direction);
    });
    const prev = sr(el).querySelector<HTMLElement>("bk-button.prev")!;
    const next = sr(el).querySelector<HTMLElement>("bk-button.next")!;
    expect(prev.hasAttribute("disabled")).toBe(false);
    expect(next.hasAttribute("disabled")).toBe(false);
    next.click();
    prev.click();
    key(el, "ArrowRight");
    key(el, "ArrowLeft");
    expect(pages).toEqual(["next", "previous", "next", "previous"]);
    expect(el.index).toBe(0);
    // At the ends of the list of the app, the button is off and the key does nothing.
    el.first = true;
    await el.updateComplete;
    expect(prev.hasAttribute("disabled")).toBe(true);
    key(el, "ArrowLeft");
    expect(pages).toHaveLength(4);
    el.first = false;
    el.last = true;
    await el.updateComplete;
    expect(next.hasAttribute("disabled")).toBe(true);
    key(el, "ArrowRight");
    expect(pages).toHaveLength(4);
    // With several items, the viewer pages its own items and fires page at their ends.
    const changes: number[] = [];
    el.addEventListener("change", (e) => changes.push((e as CustomEvent).detail.index));
    Object.assign(el, { items, last: false });
    await el.updateComplete;
    key(el, "ArrowLeft");
    key(el, "ArrowRight");
    key(el, "ArrowRight");
    await el.updateComplete;
    key(el, "ArrowRight");
    expect(changes).toEqual([1, 2]);
    expect(pages).toEqual(["next", "previous", "next", "previous", "previous", "next"]);
    // Without pageable, one item has no previous and next buttons.
    Object.assign(el, { items: items.slice(0, 1), pageable: false });
    await el.updateComplete;
    expect(sr(el).querySelector(".nav")).toBeNull();
  });

  it("position and total fill the counter for the list of the app; the own items win", async () => {
    const el = await mount({ items: items.slice(0, 1), pageable: true });
    const counter = () => sr(el).querySelector(".counter")!;
    expect(counter().textContent).toBe("");
    Object.assign(el, { position: 3, total: 12 });
    await el.updateComplete;
    expect(el.getAttribute("position")).toBe("3");
    expect(el.getAttribute("total")).toBe("12");
    expect(counter().querySelector("[aria-hidden]")!.textContent).toBe("3 / 12");
    expect(counter().querySelector(".sr-only")!.textContent).toBe("3 of 12");
    // A position outside the list shows no counter.
    el.position = 13;
    await el.updateComplete;
    expect(counter().textContent).toBe("");
    // Several own items: the own index wins.
    Object.assign(el, { items, index: 1, position: 3 });
    await el.updateComplete;
    expect(counter().querySelector("[aria-hidden]")!.textContent).toBe("2 / 3");
  });

  it("a zoom key that changes nothing stays with the page", async () => {
    const el = await mount();
    await loaded(el);
    const region = sr(el).querySelector(".viewer")!;
    const press = (k: string) => {
      const e = new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true });
      region.dispatchEvent(e);
      return e.defaultPrevented;
    };
    // At the fitted size, 0 changes nothing.
    expect(press("0")).toBe(false);
    // At the minimum (the actual size of this small image), Minus changes nothing.
    for (let i = 0; i < 40; i++) press("-");
    expect(press("-")).toBe(false);
    expect(press("0")).toBe(true);
    expect(press("+")).toBe(true);
    expect(press("0")).toBe(true);
    // At the maximum, Plus changes nothing.
    for (let i = 0; i < 40; i++) press("+");
    expect(press("+")).toBe(false);
    expect(press("=")).toBe(false);
    expect(press("-")).toBe(true);
  });
});

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
async function loaded(el: BkImageViewer) {
  const img = () => sr(el).querySelector<HTMLImageElement>(".image")!;
  for (let i = 0; i < 50 && !img().classList.contains("loaded"); i++) await nextFrame();
  await nextFrame();
}
