import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { openLightbox, type BkLightbox, type LightboxItem } from "./bk-lightbox.js";
import "./bk-image-viewer.js";
import type { BkImageViewer } from "./bk-image-viewer.js";
import "./bk-dialog.js";
import "./bk-select.js";
import "./bk-button.js";
import "./bk-chip.js";
import "../icons/set/download.js";
import "./bk-input-text.js";
import { contrast, over, parseColor, type Rgba } from "../internal/color/oklch.js";

const pixel = (fill: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="${fill}"/></svg>`)}`;
const items: LightboxItem[] = ["red", "green", "blue"].map((c) => ({ src: pixel(c), alt: `${c} square`, width: 400, height: 300 }));
const long = `<p>Long text.</p>`.repeat(60);
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

async function viewer(content = `<p>Harbour</p>`, style = "width: 900px; height: 500px", attributes = "") {
  const host = document.createElement("div");
  host.innerHTML = `<bk-image-viewer style="${style}" ${attributes}><div slot="details">${content}</div></bk-image-viewer>`;
  const el = host.querySelector("bk-image-viewer")!;
  el.items = items;
  document.body.append(host);
  await settledViewer(el);
  return el;
}
async function settledViewer(el: BkImageViewer) {
  await el.updateComplete;
  await frame();
  await el.updateComplete;
}
const part = (el: BkImageViewer, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`)!;
const rect = (el: BkImageViewer, name: string) => part(el, name).getBoundingClientRect();
/** The whole surface of the details: the scrolling region and the room for the actions of the toolbar over it. */
const panelOf = (el: BkImageViewer) => part(el, "details").parentElement!;
const panel = (el: BkImageViewer) => panelOf(el).getBoundingClientRect();
const colour = (el: Element, name: "color" | "backgroundColor") => parseColor(getComputedStyle(el)[name]) as Rgba;

async function lightbox(content: string) {
  const details = document.createElement("div");
  details.innerHTML = content;
  const box = openLightbox(items, 0, { details });
  await box.updateComplete;
  await settledViewer(box.viewer!);
  await grown(box);
  return { box, details };
}
/** The dialog grows in when it opens: sizes count after that. */
const grown = (box: BkLightbox) => Promise.all(box.shadowRoot!.querySelector("bk-dialog")!.shadowRoot!.querySelector("dialog")!.getAnimations().map((a) => a.finished));

afterEach(async () => {
  document.querySelectorAll("bk-lightbox").forEach((b) => b.remove());
  document.body.innerHTML = "";
  await page.viewport(1280, 720);
});

describe("details of bk-image-viewer", () => {
  it("has no details region without content, and gets it and loses it with the content", async () => {
    const el = document.createElement("bk-image-viewer");
    el.style.cssText = "width: 900px; height: 500px";
    el.items = items;
    document.body.append(el);
    await settledViewer(el);
    expect(part(el, "details").getBoundingClientRect().width).toBe(0);
    expect(rect(el, "base").width).toBe(900);
    const p = Object.assign(document.createElement("p"), { slot: "details", textContent: "Harbour" });
    el.append(p);
    await settledViewer(el);
    expect(panel(el).width).toBe(320);
    p.remove();
    await settledViewer(el);
    expect(rect(el, "stage").width).toBe(900);
    expect(part(el, "details").getClientRects().length).toBe(0);
  });

  it("stands beside the picture in a wide viewer, and the picture uses the room that is left", async () => {
    const el = await viewer();
    const [base, picture, details] = [rect(el, "base"), rect(el, "stage"), panel(el)];
    // One box: the picture and the details fill it without a gap.
    expect([base.width, base.height]).toEqual([900, 500]);
    expect(picture.width).toBe(580);
    expect([details.left, details.right]).toEqual([picture.right, base.right]);
    expect([details.top, details.bottom]).toEqual([base.top, base.bottom]);
    expect(rect(el, "image").right).toBeLessThanOrEqual(details.left);
  });

  it("keeps the content away from the edges, and the padding token changes it", async () => {
    const el = await viewer();
    expect(getComputedStyle(part(el, "details")).paddingLeft).toBe("16px");
    el.style.setProperty("--bk-image-viewer-details-padding", "8px");
    expect(getComputedStyle(part(el, "details")).paddingLeft).toBe("8px");
  });

  it("stands at the other side right to left", async () => {
    const el = await viewer(undefined, undefined, `dir="rtl"`);
    expect(panel(el).left).toBe(rect(el, "base").left);
    expect(panel(el).right).toBe(rect(el, "stage").left);
  });

  it("stands under the picture in a narrow viewer and scrolls long content on its own", async () => {
    const el = await viewer(long, "width: 390px; height: 600px");
    const [base, details] = [rect(el, "base"), panel(el)];
    expect([details.left, details.right, details.bottom]).toEqual([base.left, base.right, base.bottom]);
    expect(details.height).toBe(240); // 40% of the viewer
    expect(rect(el, "stage").bottom).toBeLessThanOrEqual(details.top);
    expect(part(el, "details").scrollHeight).toBeGreaterThan(details.height);
    // The end fades: it shows that there is more.
    expect(parseFloat(getComputedStyle(part(el, "details")).getPropertyValue("--_bk-scroll-edges-be"))).toBeGreaterThan(0);
  });

  it("shows all details under the picture in a narrow viewer without a height", async () => {
    const el = await viewer(long, "width: 390px");
    const area = part(el, "details");
    expect(area.scrollHeight).toBe(area.clientHeight);
    expect(area.querySelector("slot")!.assignedElements()[0].getBoundingClientRect().top).toBeGreaterThan(rect(el, "stage").bottom);
    expect(panel(el).bottom).toBe(rect(el, "base").bottom);
  });

  it("takes only the height that short content needs under the picture", async () => {
    const el = await viewer(`<p style="margin:0">Harbour</p>`, "width: 390px; height: 600px");
    expect(panel(el).height).toBeLessThan(80);
    expect(panel(el).top).toBeGreaterThan(520);
  });

  it("scrolls long content beside the picture and does not grow a viewer without a height", async () => {
    const short = await viewer(`<p>Harbour</p>`, "width: 900px");
    const height = rect(short, "base").height;
    short.remove();
    const el = await viewer(long, "width: 900px");
    expect(rect(el, "base").height).toBe(height);
    expect(panel(el).height).toBe(height);
    expect(part(el, "details").scrollHeight).toBeGreaterThan(height);
  });

  it("stands under a shaped picture, at its width", async () => {
    const el = await viewer(long, "--bk-image-viewer-max-height: 225px", "shaped");
    const [base, details] = [rect(el, "base"), panel(el)];
    expect(Math.round(base.width)).toBe(300);
    expect(details.width).toBe(base.width);
    expect(rect(el, "stage").bottom).toBeLessThanOrEqual(details.top);
    expect(details.height).toBe(320);
  });

  it("names the region, and details-label overrides the name", async () => {
    const el = await viewer();
    expect(part(el, "details").getAttribute("aria-label")).toBe("Details");
    expect(part(el, "details").tabIndex).toBe(0);
    el.detailsLabel = "About the picture";
    await el.updateComplete;
    expect(part(el, "details").getAttribute("aria-label")).toBe("About the picture");
  });

  it("starts at the top again for another picture", async () => {
    const el = await viewer(long);
    part(el, "details").scrollTop = 200;
    el.next();
    await settledViewer(el);
    expect(part(el, "details").scrollTop).toBe(0);
  });
});

describe("the dark surface of the details", () => {
  afterEach(() => document.documentElement.removeAttribute("data-theme"));

  for (const theme of ["light", "dark"]) {
    it(`is a shade of the viewer in the ${theme} theme, and the content reads on it`, async () => {
      document.documentElement.dataset.theme = theme;
      const el = await viewer(`<h2>Harbour</h2><p>Text <a href="#a">link</a></p><dl><dt>Size</dt><dd>2 MB</dd></dl>
        <button>Native</button><bk-button>Save</bk-button><bk-input-text label="Title" value="Harbour"></bk-input-text>`);
      const [box, area] = [colour(part(el, "base"), "backgroundColor"), colour(panelOf(el), "backgroundColor")];
      // Opaque, so the page does not show through, and near the colour of the viewer: a shade, not another surface.
      expect([box[3], area[3]]).toEqual([1, 1]);
      expect(contrast(box, [1, 1, 1, 1])).toBeGreaterThan(15);
      expect(contrast(area, [1, 1, 1, 1])).toBeGreaterThan(14);
      expect(contrast(area, box)).toBeGreaterThan(1.03);
      const field = el.querySelector("bk-input-text")!.shadowRoot!;
      const button = el.querySelector("bk-button")!.shadowRoot!.querySelector("[part~=base], button")!;
      for (const text of [...el.querySelectorAll("h2, p, dt, dd"), field.querySelector("label, .label")!, field.querySelector("input")!, button]) {
        expect(contrast(colour(text, "color"), area), text.outerHTML).toBeGreaterThanOrEqual(4.5);
      }
      // A field steps up from the shade: its text reads on its own background too.
      const surface = [...field.querySelectorAll("*")].map((e) => colour(e, "backgroundColor")).find((c) => c[3] > 0) ?? area;
      expect(contrast(colour(field.querySelector("input")!, "color"), over(surface, area))).toBeGreaterThanOrEqual(4.5);
      expect(getComputedStyle(el.querySelector("button")!).colorScheme).toBe("dark");
    });
  }

  it("follows --bk-media-backdrop, and the tokens of the details change it", async () => {
    const el = await viewer(undefined, "width: 900px; height: 500px; --bk-media-backdrop: oklch(0.2 0.05 260 / 0.9)");
    const [l, , h] = getComputedStyle(panelOf(el)).backgroundColor.match(/[\d.]+/g)!.map(Number);
    expect(l).toBeGreaterThan(0.2);
    expect(l).toBeLessThan(0.3);
    expect(h === 260 || getComputedStyle(panelOf(el)).backgroundColor.includes("260")).toBe(true);
    el.style.setProperty("--bk-image-viewer-details-bg", "rgb(1, 2, 3)");
    expect(getComputedStyle(panelOf(el)).backgroundColor).toBe("rgb(1, 2, 3)");
  });
});

describe("the close button of bk-lightbox with details", () => {
  const close = (box: BkLightbox) => box.shadowRoot!.querySelector("[part=close]")!.getBoundingClientRect();
  afterEach(() => { document.documentElement.dir = ""; });

  for (const [dir, width] of [["ltr", 1280], ["rtl", 1280], ["ltr", 390], ["rtl", 390]] as const) {
    it(`is in the top end corner of the whole viewer at ${width}px (${dir})`, async () => {
      document.documentElement.dir = dir;
      await page.viewport(width, 800);
      const { box } = await lightbox(long);
      const [button, base] = [close(box), rect(box.viewer!, "base")];
      const end = dir === "ltr" ? base.right - button.right : button.left - base.left;
      expect([base.left, base.right]).toEqual([0, width]);
      expect(end).toBe(12);
      expect(button.top - base.top).toBe(12);
      // One line with the counter and the zoom tools.
      const middle = (r: DOMRect) => r.top + r.height / 2;
      for (const other of [rect(box.viewer!, "counter"), box.viewer!.shadowRoot!.querySelector(".tools")!.getBoundingClientRect()]) {
        expect(Math.abs(middle(other) - middle(button))).toBeLessThanOrEqual(0.5);
      }
    });
  }

  it("is never over the content of the details, also after a scroll", async () => {
    const { box } = await lightbox(long);
    const area = part(box.viewer!, "details");
    for (const top of [0, 300, area.scrollHeight]) {
      area.scrollTop = top;
      await frame();
      // The region clips its content: it starts under the button.
      expect(area.getBoundingClientRect().top).toBeGreaterThanOrEqual(close(box).bottom);
    }
    expect(area.getBoundingClientRect().bottom).toBe(innerHeight);
  });
});

describe("details of bk-lightbox", () => {
  it("shows the slotted content beside the picture with the label of the lightbox", async () => {
    await page.viewport(1280, 720);
    const { box, details } = await lightbox("<p>Harbour</p>");
    const viewerEl = box.viewer!;
    expect([panel(viewerEl).width, panel(viewerEl).height]).toEqual([320, 720]);
    expect(details.getBoundingClientRect().width).toBeGreaterThan(0);
    expect(part(viewerEl, "details").getAttribute("aria-label")).toBe("Details");
    expect(getComputedStyle(part(viewerEl, "details")).paddingLeft).toBe("16px");
    box.detailsLabel = "About";
    await box.updateComplete;
    expect(part(viewerEl, "details").getAttribute("aria-label")).toBe("About");
  });

  it("has no details region without content", async () => {
    const box = openLightbox(items, 0);
    await box.updateComplete;
    await settledViewer(box.viewer!);
    await grown(box);
    expect(part(box.viewer!, "details").getClientRects().length).toBe(0);
    expect(rect(box.viewer!, "stage").width).toBe(innerWidth);
  });

  it("keeps the picture in view on a phone", async () => {
    await page.viewport(390, 800);
    const { box } = await lightbox(long);
    expect(rect(box.viewer!, "stage").height).toBeGreaterThanOrEqual(470);
    expect(rect(box.viewer!, "details").bottom).toBe(800);
  });

  it("fires open and change with the shown picture in current", async () => {
    const box = document.createElement("bk-lightbox");
    box.items = items;
    document.body.append(box);
    const seen: string[] = [];
    box.addEventListener("open", () => seen.push(`open ${box.current!.alt}`));
    box.addEventListener("change", () => seen.push(`change ${box.current!.alt}`));
    box.show(1);
    await box.updateComplete;
    await settledViewer(box.viewer!);
    box.next();
    expect(seen).toEqual(["open green square", "change blue square"]);
  });

  it("keeps the change of a field in the details apart from the change of the picture", async () => {
    const { box, details } = await lightbox(`<input aria-label="Title">`);
    const targets: EventTarget[] = [];
    box.addEventListener("change", (e) => targets.push(e.target!));
    const input = details.querySelector("input")!;
    await userEvent.fill(input, "Harbour");
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await box.updateComplete;
    expect(box.index).toBe(0);
    expect(targets.every((t) => t === input)).toBe(true);
    expect(targets.length).toBeGreaterThan(0);
  });

  it("leaves the keys to a field, a select and a scrolling area of the details", async () => {
    const { box, details } = await lightbox(`<input aria-label="Title" value="abc">
      <select aria-label="Size"><option>Small</option><option>Large</option></select>
      <bk-select label="Kind"><option value="a">A</option><option value="b">B</option></bk-select><button>Save</button>${long}`);
    for (const target of [details.querySelector("input")!, details.querySelector("select")!, details.querySelector("bk-select")!, details.querySelector("button")!]) {
      target.focus();
      await userEvent.keyboard("{ArrowRight}{ArrowDown}{End}");
      // Escape closes an open popup of the control, not the lightbox.
      if (target.localName === "bk-select") await userEvent.keyboard("{Escape}");
      expect(box.index).toBe(0);
      expect(box.open).toBe(true);
    }
    const area = part(box.viewer!, "details");
    area.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowDown}");
    expect(box.index).toBe(0);
    await expect.poll(() => area.scrollTop).toBeGreaterThan(0);
    // The keys of the viewer still work from the viewer.
    box.viewer!.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(box.index).toBe(1);
  });

  it("leaves gestures and a dismiss in the details to the details", async () => {
    const { box, details } = await lightbox(long);
    const swipe = (target: Element) => {
      const at = { bubbles: true, composed: true, pointerId: 7, pointerType: "touch", button: 0, clientY: 100 };
      target.dispatchEvent(new PointerEvent("pointerdown", { ...at, clientX: 400 }));
      target.dispatchEvent(new PointerEvent("pointermove", { ...at, clientX: 200 }));
      target.dispatchEvent(new PointerEvent("pointerup", { ...at, clientX: 200 }));
    };
    const text = details.querySelector("p")!;
    swipe(text);
    const wheel = new WheelEvent("wheel", { bubbles: true, composed: true, cancelable: true, deltaY: 100 });
    text.dispatchEvent(wheel);
    text.dispatchEvent(new Event("dismiss", { bubbles: true, composed: true }));
    await box.updateComplete;
    expect(wheel.defaultPrevented).toBe(false);
    expect([box.index, box.open]).toEqual([0, true]);
    swipe(part(box.viewer!, "stage"));
    expect(box.index).toBe(1);
  });

  it("takes the focus to the details after the viewer, closes with Escape from there and returns the focus", async () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    opener.focus();
    const { box, details } = await lightbox(`<input aria-label="Title">`);
    const input = details.querySelector("input")!;
    const stops: string[] = [];
    for (let i = 0; i < 14 && document.activeElement !== input; i++) {
      await userEvent.tab();
      let a: Element | null = document.activeElement;
      while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
      stops.push(a === input ? "field" : a?.getAttribute("part") ?? "control");
    }
    expect(stops.slice(-2)).toEqual(["details", "field"]);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => box.open).toBe(false);
    await expect.poll(() => document.activeElement).toBe(opener);
  });

  it("gives a dialog in the details its normal size", async () => {
    const { details } = await lightbox(`<bk-dialog heading="Rename">Name</bk-dialog>`);
    const inner = details.querySelector("bk-dialog")!;
    inner.show();
    await inner.updateComplete;
    await frame();
    expect(inner.shadowRoot!.querySelector("dialog")!.offsetWidth).toBeLessThan(innerWidth);
  });

  it("does not style a figure or an image of the details as a thumbnail", async () => {
    const box = document.createElement("bk-lightbox");
    box.innerHTML = `<figure slot="details"><img src="${items[0].src}" alt="Map"></figure><img slot="details" src="${items[1].src}" alt="Logo">`;
    box.items = items;
    document.body.append(box);
    box.show(0);
    await box.updateComplete;
    await settledViewer(box.viewer!);
    const [fig, logo] = [box.querySelector("figure img")!, box.querySelector(":scope > img")!];
    for (const img of [fig, logo]) expect(getComputedStyle(img).aspectRatio).not.toBe("1 / 1");
    expect(getComputedStyle(logo).cursor).not.toBe("zoom-in");
    expect(logo.hasAttribute("role")).toBe(false);
  });
});

describe("the toolbar on a phone", () => {
  it("keeps the counter on one line beside a chip and a button, and nothing overlaps or leaves the viewer", async () => {
    await page.viewport(390, 844);
    const el = await viewer("<p>Harbour</p>", "width: 390px; height: 700px");
    el.items = Array.from({ length: 48 }, () => items[0]);
    el.index = 11;
    el.insertAdjacentHTML("beforeend", `<bk-chip slot="actions" variant="media">1536 × 1024 px</bk-chip>
      <bk-button slot="actions" variant="ghost" size="lg" icon="download" label="Download"></bk-button>
      <bk-button slot="actions" variant="ghost" size="lg" icon="close" label="Close"></bk-button>`);
    await settledViewer(el);
    await frame();
    const counter = part(el, "counter");
    const text = counter.querySelector("[aria-hidden]")!;
    expect(new Set([...text.getClientRects()].map((r) => Math.round(r.top))).size).toBe(1);
    const tools = el.shadowRoot!.querySelector(".tools")!.getBoundingClientRect();
    const actions = [...el.querySelectorAll('[slot="actions"]')].map((n) => n.getBoundingClientRect());
    const box = el.getBoundingClientRect();
    const report = JSON.stringify([counter.getBoundingClientRect(), tools, ...actions].map((r) => [r.left, r.right, r.top, r.bottom].map(Math.round)));
    expect(counter.getBoundingClientRect().right, report).toBeLessThanOrEqual(tools.left);
    expect(tools.right, report).toBeLessThanOrEqual(actions[0].left);
    expect(actions.at(-1)!.right, report).toBeLessThanOrEqual(box.right);
  });
});
