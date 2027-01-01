import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-image-compare.js";
import type { BkImageCompare } from "./bk-image-compare.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const png = (w: number, h: number) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#888"/></svg>`)}`;

async function mount(attrs = ""): Promise<BkImageCompare> {
  const host = document.createElement("div");
  host.style.width = "400px";
  host.innerHTML = `<bk-image-compare before-src="${png(400, 200)}" after-src="${png(400, 200)}" before-label="Original" after-label="Edited" ${attrs}></bk-image-compare>`;
  document.body.append(host);
  const el = host.firstElementChild as BkImageCompare;
  await el.updateComplete;
  await settle();
  return el;
}
const key = (target: Element, k: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true, ...init }));
const imagesLoaded = (el: BkImageCompare) => Promise.all([...el.shadowRoot!.querySelectorAll("img")].map((i) => i.decode().catch(() => undefined)));

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-image-compare", () => {
  it("slider: a divider that is a named slider; the keys move it and fire input and change", async () => {
    const el = await mount();
    const divider = el.shadowRoot!.querySelector<HTMLElement>(".divider")!;
    expect(divider.getAttribute("role")).toBe("slider");
    expect(divider.getAttribute("aria-label")).toBe("Divider between Original and Edited");
    expect(divider.getAttribute("aria-valuenow")).toBe("50");
    expect(divider.getAttribute("aria-valuetext")).toBe("Original: 50%");
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    key(divider, "ArrowRight");
    await el.updateComplete;
    expect(el.position).toBe(52);
    expect(events).toEqual(["input", "change"]);
    key(divider, "ArrowLeft", { shiftKey: true });
    key(divider, "Home");
    await el.updateComplete;
    expect(el.position).toBe(0);
    key(divider, "End");
    expect(el.position).toBe(100);
  });

  it("slider: the grip stands in the middle of the line, also at the ends; the corners cut the line", async () => {
    const el = await mount(`position="30"`);
    const root = el.shadowRoot!;
    const rect = (q: string) => root.querySelector(q)!.getBoundingClientRect();
    const over = rect(".over");
    const centre = (r: DOMRect) => r.left + r.width / 2;
    expect(centre(rect(".line"))).toBeCloseTo(over.left + over.width * 0.3, 0);
    expect(centre(rect(".handle"))).toBeCloseTo(centre(rect(".line")), 0);
    expect(centre(rect(".divider"))).toBeCloseTo(centre(rect(".line")), 0);
    el.position = 0;
    await el.updateComplete;
    expect(centre(rect(".handle"))).toBeCloseTo(over.left, 0);
    el.position = 100;
    await el.updateComplete;
    expect(centre(rect(".handle"))).toBeCloseTo(over.right, 0);
    expect(getComputedStyle(root.querySelector(".line")!).visibility).toBe("hidden");
    const rail = root.querySelector<HTMLElement>(".rail")!;
    expect(getComputedStyle(rail).overflow).toBe("hidden");
    expect(getComputedStyle(rail).borderRadius).toBe(getComputedStyle(root.querySelector(".stage")!).borderRadius);
  });

  it("slider: the line grows with keyboard focus and stays centred", async () => {
    const el = await mount(`position="40"`);
    const root = el.shadowRoot!;
    const line = root.querySelector<HTMLElement>(".line")!;
    line.style.transition = "none";
    const before = line.getBoundingClientRect();
    expect(before.width).toBe(2);
    // A real key press first: the browser then treats the focus as keyboard focus, whatever input came before.
    await userEvent.keyboard("{Shift}");
    root.querySelector<HTMLElement>(".divider")!.focus({ focusVisible: true } as FocusOptions);
    const after = line.getBoundingClientRect();
    expect(root.querySelector(".divider")!.matches(":focus-visible")).toBe(true);
    expect(after.width).toBe(4);
    expect(after.left + after.width / 2).toBeCloseTo(before.left + before.width / 2, 1);
  });

  it("slider: the grip has the look of a slider thumb in the colours of the page; its corners follow the radius scale", async () => {
    const el = await mount();
    const handle = el.shadowRoot!.querySelector<HTMLElement>(".handle")!;
    const probe = document.createElement("div");
    probe.style.background = "var(--bk-thumb)";
    document.body.append(probe);
    expect(getComputedStyle(handle).backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
    expect(getComputedStyle(handle).colorScheme).not.toBe("dark");
    expect(getComputedStyle(handle).borderTopLeftRadius).toBe(`${handle.offsetWidth / 2}px`);
    el.style.setProperty("--bk-radius-scale", "0");
    expect(getComputedStyle(handle).borderTopLeftRadius).toBe("0px");
    el.style.setProperty("--bk-radius-scale", "0.5");
    expect(getComputedStyle(handle).borderTopLeftRadius).toBe(`${handle.offsetWidth / 4}px`);
  });

  it("slider: right to left, the arrows follow the writing direction", async () => {
    document.documentElement.dir = "rtl";
    try {
      const el = await mount();
      key(el.shadowRoot!.querySelector(".divider")!, "ArrowRight");
      expect(el.position).toBe(48);
    } finally {
      document.documentElement.dir = "";
    }
  });

  it("slider: a drag of the divider sets the position", async () => {
    const el = await mount();
    const divider = el.shadowRoot!.querySelector<HTMLElement>(".divider")!;
    const r = el.shadowRoot!.querySelector(".over")!.getBoundingClientRect();
    let changes = 0;
    el.addEventListener("change", () => changes++);
    const pointer = (type: string, x: number) => divider.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: r.top + 10, pointerId: 2, pointerType: "mouse", button: 0, bubbles: true, composed: true }));
    pointer("pointerdown", r.left + r.width * 0.5);
    pointer("pointermove", r.left + r.width * 0.25);
    pointer("pointerup", r.left + r.width * 0.25);
    expect(el.position).toBeCloseTo(25, 0);
    expect(changes).toBe(1);
  });

  it("slider: one rounded box holds both pictures; the backdrop stays a hairline inside its edge", async () => {
    const el = await mount();
    const root = el.shadowRoot!;
    expect(root.querySelectorAll(".stage").length).toBe(1);
    expect(root.querySelectorAll(".stage .layer").length).toBe(2);
    const stage = root.querySelector(".stage")!;
    const backdrop = getComputedStyle(stage, "::before");
    expect(getComputedStyle(stage).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(backdrop.top).toBe("1px");
    expect(backdrop.left).toBe("1px");
  });

  it("the group has a name; each picture has its label as its text alternative", async () => {
    const el = await mount();
    const internals = (el as unknown as { internals: ElementInternals }).internals;
    expect(internals.role).toBe("group");
    expect(internals.ariaLabel).toBe("Image comparison");
    expect([...el.shadowRoot!.querySelectorAll("img")].map((i) => i.alt)).toEqual(["Original", "Edited"]);
  });

  it("the box takes the shape of the after picture", async () => {
    const el = await mount();
    await imagesLoaded(el);
    await settle();
    await el.updateComplete;
    const stage = el.shadowRoot!.querySelector<HTMLElement>(".stage")!;
    const r = stage.getBoundingClientRect();
    expect(r.width / r.height).toBeCloseTo(2, 1);
  });

  it("stacked: one above the other at the full width, each with its name on it, and one zoom for both", async () => {
    const el = await mount(`variant="stacked" zoomable`);
    const [a, b] = [...el.shadowRoot!.querySelectorAll<HTMLElement>("[part=stage]")].map((s) => s.getBoundingClientRect());
    expect([b.left, b.width]).toEqual([a.left, a.width]);
    expect(a.width).toBe(el.getBoundingClientRect().width);
    expect(b.top).toBeGreaterThan(a.bottom);
    expect(el.shadowRoot!.querySelectorAll("[part~=tag]")).toHaveLength(2);
    expect(el.shadowRoot!.querySelector("[part~=caption], [part=divider]")).toBeNull();
    const zoom = el.shadowRoot!.querySelector("[part=zoom]")!.getBoundingClientRect();
    expect(zoom.top).toBeGreaterThan(b.top);
    expect(zoom.bottom).toBeLessThanOrEqual(b.bottom);
    el.view = { ...el.view, zoom: 2 };
    await el.updateComplete;
    const [one, two] = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".frame")].map((f) => f.style.transform);
    expect(one).toContain("scale(2)");
    expect(two).toBe(one);
  });

  it("side: two stages next to each other with captions; no divider", async () => {
    const el = await mount(`variant="side"`);
    const [a, b] = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".stage")].map((s) => s.getBoundingClientRect());
    expect(b.left).toBeGreaterThan(a.right - 1);
    expect(el.shadowRoot!.querySelector(".divider")).toBeNull();
    expect([...el.shadowRoot!.querySelectorAll(".caption")].map((c) => c.textContent)).toEqual(["Original", "Edited"]);
  });

  it("toggle: a segmented control chooses the picture and fires change", async () => {
    const el = await mount(`variant="toggle"`);
    const hidden = () => [...el.shadowRoot!.querySelectorAll(".layer")].map((s) => s.classList.contains("hidden"));
    expect(hidden()).toEqual([true, false]);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    const seg = el.shadowRoot!.querySelector("bk-segmented")!;
    await seg.updateComplete;
    seg.querySelector<HTMLElement>("bk-segmented-item[value=before]")!.click();
    await el.updateComplete;
    expect(el.show).toBe("before");
    expect(hidden()).toEqual([false, true]);
    expect(changes).toBe(1);
  });

  it("without before-src it shows the after picture alone", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-image-compare after-src="${png(10, 10)}"></bk-image-compare>`;
    document.body.append(host);
    const el = host.firstElementChild as BkImageCompare;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".stage").length).toBe(1);
    expect(el.shadowRoot!.querySelectorAll(".layer").length).toBe(1);
    expect(el.shadowRoot!.querySelector(".divider")).toBeNull();
  });

  it("zoomable: the keys zoom and pan both pictures the same; 0 shows the whole picture", async () => {
    const el = await mount(`zoomable`);
    const view = el.shadowRoot!.querySelector<HTMLElement>(".view")!;
    expect(view.tabIndex).toBe(0);
    expect(view.getAttribute("aria-describedby")).toBe("zoom-help");
    key(view, "+");
    await el.updateComplete;
    expect(el.view.zoom).toBe(1.5);
    key(view, "ArrowRight");
    await el.updateComplete;
    expect(el.view.x).toBeGreaterThan(0.5);
    const frames = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".frame")].map((f) => f.style.transform);
    expect(frames[0]).toBe(frames[1]);
    expect(frames[0]).toContain("scale(1.5)");
    key(view, "0");
    await el.updateComplete;
    expect(el.view).toEqual({ zoom: 1, x: 0.5, y: 0.5 });
  });

  it("zoomable: the zoom control zooms; a plain wheel at rest leaves the page scroll alone", async () => {
    const el = await mount(`zoomable`);
    const zoom = el.shadowRoot!.querySelector("bk-zoom")!;
    let leaked = 0;
    el.addEventListener("input", () => leaked++);
    zoom.value = 2;
    zoom.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    await el.updateComplete;
    expect(el.view.zoom).toBe(2);
    expect(leaked).toBe(0);
    el.resetZoom();
    const wheel = new WheelEvent("wheel", { deltaY: -100, bubbles: true, cancelable: true });
    el.shadowRoot!.querySelector(".stage")!.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(false);
    expect(el.view.zoom).toBe(1);
  });

  it("without zoomable the pictures take no zoom keys and no focus", async () => {
    const el = await mount();
    const view = el.shadowRoot!.querySelector<HTMLElement>(".view")!;
    expect(view.hasAttribute("tabindex")).toBe(false);
    key(view, "+");
    expect(el.view.zoom).toBe(1);
    expect(el.shadowRoot!.querySelector("bk-zoom")).toBeNull();
  });

  it("speaks German", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-image-compare lang="de" variant="toggle" before-src="${png(10, 10)}" after-src="${png(10, 10)}"></bk-image-compare>`;
    document.body.append(host);
    const el = host.firstElementChild as BkImageCompare;
    await el.updateComplete;
    expect([...el.shadowRoot!.querySelectorAll("bk-segmented-item")].map((i) => i.textContent!.trim())).toEqual(["Vorher", "Nachher"]);
  });

  it("a cap keeps the full width; shaped: the box takes the shape of the pictures under the cap, also side by side", async () => {
    const host = document.createElement("div");
    host.style.width = "1200px";
    host.innerHTML = `<bk-image-compare before-src="${png(400, 1200)}" after-src="${png(400, 1200)}"></bk-image-compare>`;
    document.body.append(host);
    const el = host.firstElementChild as BkImageCompare;
    el.style.setProperty("--bk-image-compare-max-height", "600px");
    await el.updateComplete;
    await imagesLoaded(el);
    await settle();
    await el.updateComplete;
    const sizes = () => [...el.shadowRoot!.querySelectorAll(".stage")].map((s) => { const r = s.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
    expect(sizes()).toEqual([[1200, 600]]);
    el.shaped = true;
    await el.updateComplete;
    expect(el.hasAttribute("shaped")).toBe(true);
    expect(sizes()).toEqual([[200, 600]]);
    expect(Math.round(el.getBoundingClientRect().width)).toBe(200);
    el.variant = "side";
    await el.updateComplete;
    expect(sizes()).toEqual([[200, 600], [200, 600]]);
    const gap = parseFloat(getComputedStyle(el.shadowRoot!.querySelector(".view")!).columnGap);
    expect(Math.round(el.getBoundingClientRect().width)).toBe(Math.round(400 + gap));
    // Never larger than the natural size of the pictures.
    el.variant = "slider";
    el.beforeSrc = png(300, 150);
    el.afterSrc = png(300, 150);
    await el.updateComplete;
    await imagesLoaded(el);
    await settle();
    await el.updateComplete;
    expect(sizes()).toEqual([[300, 150]]);
  });

  it("fires load for each picture with its side and natural size; the event bubbles and is composed", async () => {
    const host = document.createElement("div");
    const seen: { side: string; naturalWidth: number; naturalHeight: number }[] = [];
    host.addEventListener("load", (e) => {
      const ev = e as CustomEvent;
      expect(ev.bubbles && ev.composed && !ev.cancelable).toBe(true);
      seen.push(ev.detail);
    });
    host.innerHTML = `<bk-image-compare before-src="${png(30, 20)}" after-src="${png(60, 40)}"></bk-image-compare>`;
    document.body.append(host);
    await (host.firstElementChild as BkImageCompare).updateComplete;
    await vi.waitFor(() => expect(seen).toHaveLength(2));
    expect([...seen].sort((a, b) => a.side.localeCompare(b.side))).toEqual([
      { side: "after", naturalWidth: 60, naturalHeight: 40 },
      { side: "before", naturalWidth: 30, naturalHeight: 20 },
    ]);
  });

  it("::part(label) reaches the names of the sides in every variant", async () => {
    const style = document.createElement("style");
    style.textContent = "bk-image-compare::part(label) { text-transform: uppercase; letter-spacing: 3px; }";
    document.head.append(style);
    try {
      const transform = (el: Element) => [getComputedStyle(el).textTransform, getComputedStyle(el).letterSpacing];
      const slider = await mount();
      const tags = [...slider.shadowRoot!.querySelectorAll("[part~=tag]")];
      expect(tags.map((t) => t.getAttribute("part"))).toEqual(["tag label", "tag label"]);
      for (const t of tags) expect(transform(t)).toEqual(["uppercase", "3px"]);
      const side = await mount(`variant="side"`);
      const captions = [...side.shadowRoot!.querySelectorAll("[part~=caption]")];
      expect(captions).toHaveLength(2);
      for (const c of captions) expect(transform(c)).toEqual(["uppercase", "3px"]);
      const toggle = await mount(`variant="toggle"`);
      const items = [...toggle.shadowRoot!.querySelectorAll("bk-segmented-item")];
      await Promise.all(items.map((i) => (i as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete));
      expect(items.map((i) => i.getAttribute("part"))).toEqual(["label", "label"]);
      // The style reaches the text inside the item.
      for (const i of items) expect(transform(i.shadowRoot!.querySelector("[part=base]")!)).toEqual(["uppercase", "3px"]);
    } finally {
      style.remove();
    }
  });
});

describe("bk-image-compare with content", () => {
  async function mountContent(extra = "", after = `<p slot="after" style="margin:0;height:120px">After</p>`) {
    const host = document.createElement("div");
    host.style.width = "400px";
    host.innerHTML = `<bk-image-compare before-label="Then" after-label="Today" ${extra}><p slot="before" style="margin:0;height:80px">Before <button>Act</button></p>${after}</bk-image-compare>`;
    document.body.append(host);
    const el = host.firstElementChild as BkImageCompare;
    await el.updateComplete;
    await settle();
    await el.updateComplete;
    return el;
  }

  it("both sides lie in one cell, and the box takes the size of the larger side", async () => {
    const el = await mountContent();
    const root = el.shadowRoot!;
    const stage = root.querySelector<HTMLElement>(".stage")!;
    expect(stage.classList.contains("content")).toBe(true);
    expect(stage.getBoundingClientRect().height).toBeCloseTo(120, 0);
    const layers = [...root.querySelectorAll<HTMLElement>(".layer")];
    expect(layers[1].getBoundingClientRect().height).toBeCloseTo(120, 0);
    expect(layers[0].getBoundingClientRect().top).toBeCloseTo(layers[1].getBoundingClientRect().top, 0);
  });

  it("the divider clips the before side; the sides are named groups", async () => {
    const el = await mountContent(`position="25"`);
    const root = el.shadowRoot!;
    const before = root.querySelector<HTMLElement>(".layer.before")!;
    expect(before.getAttribute("role")).toBe("group");
    expect(before.getAttribute("aria-label")).toBe("Then");
    expect(root.querySelector(".layer.after")!.getAttribute("aria-label")).toBe("Today");
    expect(getComputedStyle(before).clipPath).not.toBe("none");
    expect(root.querySelector(".divider")!.getAttribute("role")).toBe("slider");
    expect(root.querySelector(".zoom")).toBeNull();
  });

  it("a side that the divider hides completely is inert", async () => {
    const el = await mountContent(`position="0"`);
    const root = el.shadowRoot!;
    expect(root.querySelector<HTMLElement>(".layer.before")!.inert).toBe(true);
    expect(root.querySelector<HTMLElement>(".layer.after")!.inert).toBe(false);
    el.position = 100;
    await el.updateComplete;
    expect(root.querySelector<HTMLElement>(".layer.before")!.inert).toBe(false);
    expect(root.querySelector<HTMLElement>(".layer.after")!.inert).toBe(true);
  });

  it("a click in the content does not move the divider; the keys still do", async () => {
    const el = await mountContent();
    const button = el.querySelector("button")!;
    let clicks = 0;
    button.addEventListener("click", () => clicks++);
    button.click();
    button.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0, clientX: 10, clientY: 10 }));
    expect(clicks).toBe(1);
    expect(el.position).toBe(50);
    key(el.shadowRoot!.querySelector(".divider")!, "ArrowRight");
    expect(el.position).toBe(52);
  });

  it("a slot replaces the picture of its side; the src of the other side still works", async () => {
    const el = await mountContent("", "");
    el.afterSrc = png(400, 200);
    await el.updateComplete;
    const root = el.shadowRoot!;
    expect(root.querySelector(".layer.before img")).toBeNull();
    expect(root.querySelector(".layer.after img")).not.toBeNull();
    expect(root.querySelector(".layer.before")!.getAttribute("role")).toBe("group");
    expect(root.querySelector(".layer.after")!.getAttribute("role")).toBeNull();
  });

  it("each side is a part with the corners of the pictures, for a ring", async () => {
    const el = await mount(`variant="side"`);
    const root = el.shadowRoot!;
    const before = root.querySelector<HTMLElement>("[part~=before]")!;
    const after = root.querySelector<HTMLElement>("[part~=after]")!;
    expect(before.classList.contains("before")).toBe(true);
    expect(after.classList.contains("after")).toBe(true);
    const stage = root.querySelector(".stage.after")!;
    expect(getComputedStyle(after).borderTopLeftRadius).toBe(getComputedStyle(stage).borderTopLeftRadius);
    expect(after.getBoundingClientRect().width).toBe(stage.getBoundingClientRect().width);
  });

  it("zoomable: viewchange fires for a gesture of the user, not for view or resetZoom(); side by side both pictures show the same part", async () => {
    const el = await mount(`zoomable variant="side"`);
    await imagesLoaded(el);
    const views: { zoom: number; x: number }[] = [];
    el.addEventListener("viewchange", (e) => views.push((e as CustomEvent).detail));
    const view = el.shadowRoot!.querySelector<HTMLElement>(".view")!;
    key(view, "+");
    await el.updateComplete;
    expect(views).toEqual([{ zoom: 1.5, x: 0.5, y: 0.5 }]);
    el.view = { zoom: 3, x: 0.4 };
    el.resetZoom();
    await el.updateComplete;
    expect(views).toHaveLength(1);
    el.view = { zoom: 2, x: 0.3, y: 0.5 };
    await el.updateComplete;
    const [a, b] = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".frame")];
    expect(a.style.transform).toBe(b.style.transform);
    expect(a.style.transform).toContain("scale(2)");
  });

  it("immersive: the plain wheel zooms at rest; a click steps the zoom 2×, 4×, back to the whole picture", async () => {
    const el = await mount(`zoomable immersive`);
    await imagesLoaded(el);
    expect(el.hasAttribute("immersive")).toBe(true);
    const root = el.shadowRoot!;
    const stage = root.querySelector<HTMLElement>(".stage")!;
    expect(getComputedStyle(stage).cursor).toBe("zoom-in");
    const wheel = new WheelEvent("wheel", { deltaY: -100, bubbles: true, cancelable: true });
    stage.querySelector("img")!.dispatchEvent(wheel);
    expect(wheel.defaultPrevented).toBe(true);
    expect(el.view.zoom).toBeGreaterThan(1);
    el.resetZoom();
    const img = root.querySelector<HTMLElement>(".layer.after img")!;
    const r = stage.getBoundingClientRect();
    const click = (target: Element, pointerType = "mouse") => {
      for (const type of ["pointerdown", "pointerup"]) {
        target.dispatchEvent(new PointerEvent(type, { clientX: r.left + r.width / 4, clientY: r.top + r.height / 2, pointerId: 7, pointerType, button: 0, bubbles: true, composed: true }));
      }
    };
    click(img);
    expect(el.view.zoom).toBe(2);
    // The point under the pointer stays in place: the view moves towards it.
    expect(el.view.x).toBeLessThan(0.5);
    click(img);
    expect(el.view.zoom).toBe(4);
    click(img);
    expect(el.view.zoom).toBe(1);
    // Touch keeps the double tap; a press on the divider or the zoom control does not step.
    click(img, "touch");
    click(root.querySelector(".divider")!);
    click(root.querySelector("bk-zoom")!);
    expect(el.view.zoom).toBe(1);
    // A double click of the mouse does not zoom: the clicks step.
    click(img);
    img.dispatchEvent(new MouseEvent("dblclick", { bubbles: true, composed: true }));
    expect(el.view.zoom).toBe(2);
    // A drag pans and does not step.
    img.dispatchEvent(new PointerEvent("pointerdown", { clientX: r.left + 100, clientY: r.top + 50, pointerId: 8, pointerType: "mouse", button: 0, bubbles: true, composed: true }));
    img.dispatchEvent(new PointerEvent("pointermove", { clientX: r.left + 140, clientY: r.top + 50, pointerId: 8, pointerType: "mouse", bubbles: true, composed: true }));
    img.dispatchEvent(new PointerEvent("pointerup", { clientX: r.left + 140, clientY: r.top + 50, pointerId: 8, pointerType: "mouse", bubbles: true, composed: true }));
    expect(el.view.zoom).toBe(2);
  });

  it("immersive: the zoom keys work from anywhere in the surrounding dialog, but not from a field or the divider", async () => {
    const dialog = document.createElement("dialog");
    dialog.innerHTML = `<button>Info</button><input aria-label="Note"><bk-image-compare zoomable immersive before-src="${png(400, 200)}" after-src="${png(400, 200)}"></bk-image-compare>`;
    document.body.append(dialog);
    dialog.showModal();
    const el = dialog.querySelector("bk-image-compare")!;
    await el.updateComplete;
    const [button, input] = [dialog.querySelector("button")!, dialog.querySelector("input")!];
    key(button, "+");
    expect(el.view.zoom).toBe(1.5);
    key(button, "ArrowRight");
    expect(el.view.x).toBeGreaterThan(0.5);
    key(button, "0");
    expect(el.view.zoom).toBe(1);
    key(input, "+");
    key(el.shadowRoot!.querySelector(".divider")!, "+");
    expect(el.view.zoom).toBe(1);
    // A key on a button in the box zooms too.
    await el.updateComplete;
    key(el.shadowRoot!.querySelector("bk-button")!, "+");
    expect(el.view.zoom).toBe(1.5);
    el.resetZoom();
    // A key that a handler used already stays with it.
    button.addEventListener("keydown", (e) => e.preventDefault(), { once: true });
    key(button, "+");
    expect(el.view.zoom).toBe(1);
    // Without immersive the dialog keeps its keys.
    el.immersive = false;
    await el.updateComplete;
    key(button, "+");
    expect(el.view.zoom).toBe(1);
    dialog.close();
  });

  it("a zoom key that changes nothing stays with the page", async () => {
    const el = await mount(`zoomable`);
    const view = el.shadowRoot!.querySelector<HTMLElement>(".view")!;
    const press = (k: string) => {
      const e = new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true });
      view.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(press("0")).toBe(false);
    expect(press("-")).toBe(false);
    expect(press("+")).toBe(true);
    expect(press("0")).toBe(true);
    el.view = { zoom: 8 };
    expect(press("+")).toBe(false);
    expect(press("=")).toBe(false);
    expect(press("-")).toBe(true);
  });

  it("shaped: the box keeps the last shape while the next pair loads", async () => {
    const el = await mount(`shaped`);
    await imagesLoaded(el);
    await settle();
    await el.updateComplete;
    const stage = el.shadowRoot!.querySelector<HTMLElement>(".stage")!;
    const before = stage.getBoundingClientRect();
    expect(before.width / before.height).toBeCloseTo(2, 1);
    el.beforeSrc = png(300, 300);
    el.afterSrc = png(300, 300);
    await el.updateComplete;
    // The new pictures have not loaded yet: the box keeps its size (not the 4 / 3 of the start).
    const loading = stage.getBoundingClientRect();
    expect(loading.width).toBeCloseTo(before.width, 0);
    expect(loading.height).toBeCloseTo(before.height, 0);
    await imagesLoaded(el);
    await settle();
    await el.updateComplete;
    const after = stage.getBoundingClientRect();
    expect(after.width / after.height).toBeCloseTo(1, 1);
  });

  it("the grip is one target: no arrow in it takes the pointer", async () => {
    const el = await mount();
    const root = el.shadowRoot!, r = root.querySelector(".handle")!.getBoundingClientRect();
    await Promise.all([...root.querySelectorAll(".handle bk-icon")].map((icon) => (icon as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete));
    const hit = [0.25, 0.4, 0.5, 0.6, 0.75].map((x) => root.elementFromPoint(r.left + r.width * x, r.top + r.height / 2)!.className.trim());
    expect(hit).toEqual(Array(5).fill("handle"));
  });
});
