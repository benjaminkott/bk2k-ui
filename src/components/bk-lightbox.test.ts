import { afterEach, describe, expect, it, vi } from "vitest";
import { openLightbox, type BkLightbox, type LightboxItem } from "./bk-lightbox.js";

const pixel = (fill: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="${fill}"/></svg>`)}`;
const items: LightboxItem[] = ["red", "green", "blue"].map((c) => ({ src: pixel(c), full: pixel(c), alt: `${c} square`, caption: `The ${c} one` }));

const settle = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const lb = host.querySelector("bk-lightbox")!;
  await lb.updateComplete;
  return lb;
}

const gallery = `<button id="before">before</button><bk-lightbox filmstrip>
  ${items.map((it) => `<img src="${it.src}" alt="${it.alt}" data-full="${it.full}" data-caption="${it.caption}">`).join("")}
</bk-lightbox>`;

const dialog = (lb: BkLightbox) => lb.shadowRoot!.querySelector("bk-dialog")!.shadowRoot!.querySelector("dialog")!;
const vr = (lb: BkLightbox) => lb.viewer!.shadowRoot!;
const text = (lb: BkLightbox, sel: string) => vr(lb).querySelector(sel)?.textContent?.trim() ?? "";
const key = (lb: BkLightbox, k: string) => vr(lb).querySelector(".viewer")!.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
const nextEvent = <T extends Event>(el: EventTarget, type: string) => new Promise<T>((r) => el.addEventListener(type, (e) => r(e as T), { once: true }));

afterEach(() => {
  document.querySelectorAll("dialog[open]").forEach((d) => (d as HTMLDialogElement).close());
  document.body.innerHTML = "";
});

describe("bk-lightbox", () => {
  it("makes bare gallery images keyboard-reachable buttons", async () => {
    const lb = await mount(gallery);
    await settle();
    const img = lb.querySelector("img")!;
    expect(img.tabIndex).toBe(0);
    expect(img.getAttribute("role")).toBe("button");
    expect(img.getAttribute("aria-haspopup")).toBe("dialog");
  });

  it("makes the image of a figure a button and marks links as dialog triggers", async () => {
    const lb = await mount(`<bk-lightbox><figure><img src="${items[0].src}" alt="a"><figcaption>A</figcaption></figure>
      <a href="${items[1].full}"><img src="${items[1].src}" alt="b"></a></bk-lightbox>`);
    await settle();
    const [fig, link] = [lb.querySelector("figure img")!, lb.querySelector("a")!];
    expect(fig.getAttribute("role")).toBe("button");
    expect(fig.getAttribute("aria-haspopup")).toBe("dialog");
    expect((fig as HTMLElement).tabIndex).toBe(0);
    expect(link.getAttribute("aria-haspopup")).toBe("dialog");
    expect(link.querySelector("img")!.hasAttribute("role")).toBe(false);
  });

  it("opens modally at the clicked thumbnail and fires open", async () => {
    const lb = await mount(gallery);
    const opened = nextEvent(lb, "open");
    (lb.querySelectorAll("img")[1] as HTMLElement).click();
    await opened;
    expect(lb.open).toBe(true);
    expect(lb.index).toBe(1);
    expect(dialog(lb).matches(":modal")).toBe(true);
    expect(dialog(lb).getAttribute("aria-label")).toBe("Image viewer");
    expect(text(lb, ".counter [aria-hidden]")).toBe("2 / 3");
    expect(text(lb, ".caption")).toBe("The green one");
    const img = vr(lb).querySelector<HTMLImageElement>(".image")!;
    expect(img.alt).toBe("green square");
    expect(img.getAttribute("decoding")).toBe("async");
  });

  it("opens without a Lit warning about an update in updated() (change-in-update)", async () => {
    // Lit warns once per message: forget the warnings of earlier tests.
    const issued = (globalThis as { litIssuedWarnings?: Set<string> }).litIssuedWarnings;
    for (const w of [...(issued ?? [])]) if (w.includes("change-in-update")) issued!.delete(w);
    const warn = vi.spyOn(console, "warn");
    try {
      const lb = await mount(gallery);
      await settle();
      // The thumbnails are loaded: the full images (the same files) are in the cache when the viewer opens.
      await Promise.all([...lb.querySelectorAll("img")].map((i) => i.decode().catch(() => {})));
      const opened = nextEvent(lb, "open");
      (lb.querySelectorAll("img")[1] as HTMLElement).click();
      await opened;
      await lb.viewer!.updateComplete;
      await frame();
      key(lb, "ArrowRight");
      await lb.viewer!.updateComplete;
      await frame();
      await vi.waitFor(() => expect(vr(lb).querySelector(".image")!.classList.contains("loaded")).toBe(true));
      expect(warn.mock.calls.map((c) => String(c[0])).filter((m) => m.includes("change-in-update"))).toEqual([]);
    } finally {
      warn.mockRestore();
    }
  });

  it("keeps the viewer's padding on the toolbar where no window controls overlay the page", async () => {
    const lb = await mount(gallery);
    lb.show(0);
    await lb.updateComplete;
    await settle();
    const bar = vr(lb).querySelector<HTMLElement>("[part=toolbar]")!;
    // The env(titlebar-area-*) values are unset in a browser tab: the max() falls back to the viewer padding.
    expect(getComputedStyle(bar).paddingInlineEnd).toBe(getComputedStyle(bar).paddingBlockStart);
    expect(parseFloat(getComputedStyle(bar).paddingInlineEnd)).toBeGreaterThan(0);
  });

  it("draws no title bar band in a browser tab: the band and the image's offset are as tall as the title bar area", async () => {
    const lb = await mount(gallery);
    lb.show(0);
    await lb.updateComplete;
    await settle();
    const bar = vr(lb).querySelector<HTMLElement>("[part=toolbar]")!;
    const stage = vr(lb).querySelector<HTMLElement>("[part=stage]")!;
    expect(getComputedStyle(bar).backgroundSize).toBe("100% 0px");
    expect(getComputedStyle(stage).top).toBe("0px");
  });

  it("opens with Enter on a focused thumbnail", async () => {
    const lb = await mount(gallery);
    await settle();
    const img = lb.querySelectorAll("img")[2] as HTMLElement;
    img.focus();
    img.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    await lb.updateComplete;
    expect(lb.open).toBe(true);
    expect(lb.index).toBe(2);
  });

  it("navigates with arrows, Home and End, stops at the ends, and fires change", async () => {
    const lb = await mount(gallery);
    lb.show(0);
    await lb.updateComplete;
    const seen: number[] = [];
    lb.addEventListener("change", (e) => seen.push((e as CustomEvent).detail.index));
    key(lb, "ArrowLeft"); // already the first
    key(lb, "End");
    key(lb, "ArrowRight"); // already the last
    await lb.updateComplete;
    expect(seen).toEqual([2]);
    expect(vr(lb).querySelector("bk-button.next")!.hasAttribute("disabled")).toBe(true);
    expect(vr(lb).querySelector("bk-button.prev")!.hasAttribute("disabled")).toBe(false);
  });

  it("with loop, previous and next wrap around", async () => {
    const lb = await mount(gallery.replace("<bk-lightbox filmstrip>", "<bk-lightbox filmstrip loop>"));
    lb.show(0);
    await lb.updateComplete;
    const seen: number[] = [];
    lb.addEventListener("change", (e) => seen.push((e as CustomEvent).detail.index));
    key(lb, "ArrowRight");
    await lb.updateComplete;
    expect(text(lb, ".counter [aria-hidden]")).toBe("2 / 3");
    key(lb, "End");
    key(lb, "ArrowRight"); // wraps to the first
    key(lb, "ArrowLeft"); // wraps to the last
    key(lb, "Home");
    await lb.updateComplete;
    expect(seen).toEqual([1, 2, 0, 2, 0]);
    expect(lb.index).toBe(0);
    expect(text(lb, ".counter [aria-hidden]")).toBe("1 / 3");
  });

  it("prev/next buttons and filmstrip are labelled and navigate", async () => {
    const lb = await mount(gallery);
    lb.show(0);
    await lb.updateComplete;
    const next = vr(lb).querySelector<HTMLElement>("bk-button.next")!;
    expect(next.getAttribute("label")).toBe("Next image");
    next.click();
    await lb.updateComplete;
    expect(lb.index).toBe(1);
    const thumbs = vr(lb).querySelectorAll<HTMLButtonElement>(".thumb");
    expect(thumbs).toHaveLength(3);
    expect(thumbs[1].getAttribute("aria-current")).toBe("true");
    expect(thumbs[2].getAttribute("aria-label")).toBe("blue square");
    thumbs[2].click();
    await lb.updateComplete;
    expect(lb.index).toBe(2);
  });

  it("closes with the close button, fires close and returns focus to the thumbnail", async () => {
    const lb = await mount(gallery);
    await settle();
    const thumb = lb.querySelectorAll("img")[1] as HTMLElement;
    thumb.focus();
    thumb.click();
    await lb.updateComplete;
    expect(document.activeElement).not.toBe(thumb);
    const closed = nextEvent(lb, "close");
    lb.shadowRoot!.querySelector<HTMLElement>('bk-button[part="close"]')!.click();
    await closed;
    expect(lb.open).toBe(false);
    expect(dialog(lb).open).toBe(false);
    expect(document.activeElement).toBe(thumb);
  });

  it("syncs state when the dialog closes natively (Esc)", async () => {
    const lb = await mount(gallery);
    lb.show(0);
    await lb.updateComplete;
    const closed = nextEvent(lb, "close");
    dialog(lb).requestClose?.() ?? dialog(lb).close();
    await closed;
    expect(lb.open).toBe(false);
  });

  it("zooms with + and resets with 0 and on navigation", async () => {
    const lb = await mount(gallery);
    lb.show(0);
    await lb.updateComplete;
    const stage = () => vr(lb).querySelector(".stage")!;
    key(lb, "+");
    await lb.updateComplete;
    await frame();
    expect(stage().classList.contains("zoomed")).toBe(true);
    expect(vr(lb).querySelector<HTMLElement>(".frame")!.style.transform).toContain("scale(1.5)");
    key(lb, "0");
    await lb.updateComplete;
    expect(stage().classList.contains("zoomed")).toBe(false);
    key(lb, "+");
    key(lb, "End");
    await lb.updateComplete;
    expect(stage().classList.contains("zoomed")).toBe(false);
  });

  it("does not open without images", async () => {
    const lb = await mount(`<bk-lightbox></bk-lightbox>`);
    lb.show();
    await lb.updateComplete;
    await lb.updateComplete;
    expect(lb.open).toBe(false);
  });

  it("openLightbox() shows items, then removes itself and restores focus", async () => {
    const btn = document.createElement("button");
    document.body.append(btn);
    btn.focus();
    const lb = openLightbox(items, 2);
    await lb.updateComplete;
    expect(dialog(lb).open).toBe(true);
    expect(text(lb, ".counter [aria-hidden]")).toBe("3 / 3");
    expect(vr(lb).querySelector(".filmstrip")).toBeNull();
    const closed = nextEvent(lb, "close");
    lb.close();
    await closed;
    expect(document.activeElement).toBe(btn);
    await vi.waitFor(() => expect(lb.isConnected).toBe(false));
  });

  it("open and close don't bubble; the viewer has focus while open", async () => {
    const lb = await mount(gallery);
    let bubbled = 0;
    document.body.addEventListener("open", () => bubbled++);
    document.body.addEventListener("close", () => bubbled++);
    const opened = nextEvent(lb, "open");
    lb.show(0);
    await opened;
    await lb.updateComplete;
    expect(lb.viewer!.shadowRoot!.activeElement?.classList.contains("viewer")).toBe(true);
    const closed = nextEvent(lb, "close");
    lb.close();
    await closed;
    expect(bubbled).toBe(0);
  });

  it("openLightbox() puts actions in the toolbar before close; current follows the shown image", async () => {
    const open = document.createElement("button");
    open.textContent = "Open";
    const lb = openLightbox(items, 1, { actions: [open] });
    expect(lb.current).toBe(items[1]);
    await lb.updateComplete;
    expect(open.slot).toBe("actions");
    const assigned = vr(lb).querySelector<HTMLSlotElement>('slot[name="actions"]')!.assignedElements({ flatten: true });
    expect(assigned[0]).toBe(open);
    expect(assigned.at(-1)!.classList.contains("close")).toBe(true);
    // The action is not a gallery image and keeps its own cursor.
    expect(getComputedStyle(open).cursor).not.toBe("zoom-in");
    key(lb, "ArrowRight");
    await lb.updateComplete;
    expect(lb.current).toBe(items[2]);
    expect(lb.viewer!.current).toBe(items[2]);
  });

  it("gives the image of a link, button or figure child the thumbnail size, in the grid and in the strip", async () => {
    const lb = await mount(`<bk-lightbox style="--bk-lightbox-thumb-size: 80px; inline-size: 400px">
      <a href="${items[0].full}"><img src="${items[0].src}" alt="a"></a>
      <button type="button"><img src="${items[1].src}" alt="b"></button>
      <figure><img src="${items[2].src}" alt="c"><figcaption>C</figcaption></figure>
      <button data-index="2" aria-label="View all 3 images">+1</button></bk-lightbox>`);
    await settle();
    const imgs = [...lb.querySelectorAll("img")];
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => i.addEventListener("load", r, { once: true })))));
    const tile = lb.querySelector<HTMLElement>("[data-index]")!.getBoundingClientRect();
    for (const img of imgs) {
      const r = img.getBoundingClientRect();
      // Square thumbnails as wide as their column, as the "+1" tile beside them.
      expect(Math.round(r.width)).toBe(Math.round(tile.width));
      expect(Math.round(r.height)).toBe(Math.round(r.width));
    }
    // The tile without an image keeps its own look.
    expect(getComputedStyle(lb.querySelector("[data-index]")!).borderTopStyle).toBe("solid");

    lb.setAttribute("variant", "strip");
    lb.style.setProperty("--bk-lightbox-thumb-height", "50px");
    await lb.updateComplete;
    for (const img of imgs) {
      const r = img.getBoundingClientRect();
      expect(r.height).toBe(50);
      // 40×30 images keep their aspect at 50px high.
      expect(Math.round(r.width)).toBe(67);
    }
  });

  it("strip shows thumbnails in a row at one height; a data-index child opens that image of items", async () => {
    const lb = await mount(`<bk-lightbox variant="strip" style="--bk-lightbox-thumb-height: 50px">
      <img src="${items[0].src}" alt="one"><img src="${items[1].src}" alt="two">
      <button data-index="2" aria-label="View all 3 images">+1</button></bk-lightbox>`);
    lb.items = items;
    await lb.updateComplete;
    const [a, b] = [...lb.querySelectorAll("img")];
    await new Promise((r) => (a.complete ? r(null) : a.addEventListener("load", r, { once: true })));
    expect(a.getBoundingClientRect().height).toBe(50);
    expect(Math.round(a.getBoundingClientRect().top)).toBe(Math.round(b.getBoundingClientRect().top));
    // 40×30 images keep their aspect at 50px high.
    expect(Math.round(a.getBoundingClientRect().width)).toBe(67);
    const more = lb.querySelector<HTMLButtonElement>("button")!;
    expect(more.getBoundingClientRect().height).toBe(50);
    expect(more.getBoundingClientRect().width).toBe(50);
    more.click();
    await lb.updateComplete;
    expect(lb.open).toBe(true);
    expect(lb.index).toBe(2);
  });
  it("pageable passes to the viewer: one image with previous and next, and page events from the lightbox", async () => {
    const lb = await mount(`<bk-lightbox pageable first></bk-lightbox>`);
    lb.items = items.slice(0, 1);
    lb.show(0);
    await lb.updateComplete;
    const pages: string[] = [];
    lb.addEventListener("page", (e) => {
      const ev = e as CustomEvent;
      pages.push(ev.detail.direction);
      lb.items = [items[1]];
      lb.first = false;
    });
    const prev = () => vr(lb).querySelector<HTMLElement>("bk-button.prev")!;
    const next = () => vr(lb).querySelector<HTMLElement>("bk-button.next")!;
    expect(lb.viewer!.pageable).toBe(true);
    expect(prev().hasAttribute("disabled")).toBe(true);
    next().click();
    await lb.updateComplete;
    expect(pages).toEqual(["next"]);
    expect(lb.current).toBe(items[1]);
    expect(lb.viewer!.items).toEqual([items[1]]);
    expect(prev().hasAttribute("disabled")).toBe(false);
    key(lb, "ArrowLeft");
    expect(pages).toEqual(["next", "previous"]);
  });

  it("position and total pass to the viewer and fill its counter", async () => {
    const lb = await mount(`<bk-lightbox pageable position="4" total="9"></bk-lightbox>`);
    lb.items = items.slice(0, 1);
    lb.show(0);
    await lb.updateComplete;
    await lb.viewer!.updateComplete;
    expect(lb.viewer!.position).toBe(4);
    expect(lb.viewer!.total).toBe(9);
    expect(text(lb, ".counter [aria-hidden]")).toBe("4 / 9");
    lb.position = 5;
    await lb.updateComplete;
    await lb.viewer!.updateComplete;
    expect(text(lb, ".counter [aria-hidden]")).toBe("5 / 9");
  });
});

describe("bk-lightbox: the image that shows", () => {
  const sized = [40, 50, 60].map((w) => {
    const src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="30"/>`)}`;
    return { src, alt: `${w}` };
  });
  const pause = async () => { for (let i = 0; i < 5; i++) await frame(); };

  async function watched(extra = "") {
    const lb = await mount(`<bk-lightbox>${extra}</bk-lightbox>`);
    lb.items = sized;
    const loads: [number, number][] = [];
    lb.addEventListener("load", (e) => { if (e.target === lb) { expect(e.bubbles).toBe(false); loads.push([lb.naturalWidth, lb.naturalHeight]); } });
    return { lb, loads };
  }

  it("fires load once for the first image and for each change, with its size", async () => {
    const { lb, loads } = await watched();
    expect(lb.naturalWidth).toBe(0);
    lb.show(0);
    await vi.waitFor(() => expect(loads).toEqual([[40, 30]]));
    lb.next();
    await vi.waitFor(() => expect(loads).toHaveLength(2));
    lb.previous();
    await vi.waitFor(() => expect(loads).toHaveLength(3));
    await pause();
    expect(loads).toEqual([[40, 30], [50, 30], [40, 30]]);
  });

  it("fires load again on each opening, also for the image that the viewer still has", async () => {
    const { lb, loads } = await watched();
    for (const [n, index] of [[1, 1], [2, 1], [3, 2]]) {
      lb.show(index);
      await vi.waitFor(() => expect(loads).toHaveLength(n));
      await pause();
      expect(loads).toHaveLength(n);
      lb.close();
      await lb.updateComplete;
      expect(lb.naturalWidth).toBe(0);
    }
    expect(loads).toEqual([[50, 30], [50, 30], [60, 30]]);
  });

  it("does not take the load of a picture in the details for its own", async () => {
    const { lb, loads } = await watched(`<div slot="details"><span>About</span></div>`);
    lb.show(0);
    await vi.waitFor(() => expect(loads).toHaveLength(1));
    lb.querySelector("span")!.dispatchEvent(new Event("load", { bubbles: true, composed: true }));
    await pause();
    expect(loads).toHaveLength(1);
  });
});
