import { afterEach, describe, expect, it } from "vitest";
import "./bk-preview.js";
import type { BkPreview } from "./bk-preview.js";

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const page = `<!doctype html><html lang="en"><title>Page</title><body style="margin:0"><div id="w" style="height:4000px">page</div></body></html>`;

async function mount(markup: string, style = "width:320px"): Promise<BkPreview> {
  const host = document.createElement("div");
  host.style.cssText = style;
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-preview")!;
  await el.updateComplete;
  await frame();
  return el;
}
const iframe = (el: BkPreview) => el.shadowRoot!.querySelector("iframe")!;
const loaded = (el: BkPreview) => new Promise<void>((resolve) => el.addEventListener("load", () => resolve(), { once: true }));

afterEach(() => (document.body.innerHTML = ""));

describe("bk-preview", () => {
  it("lays the page out at the viewport width and scales it to fill the box", async () => {
    const el = await mount(`<bk-preview label="The page"></bk-preview>`);
    const done = loaded(el);
    el.srcdoc = page;
    await done;
    await frame();
    // The box has the default ratio 16 / 10; the frame is 1280px wide inside and 320px wide on screen.
    expect(Math.round(el.getBoundingClientRect().height)).toBe(200);
    expect(iframe(el).contentWindow!.innerWidth).toBe(1280);
    const shown = iframe(el).getBoundingClientRect();
    expect(Math.round(shown.width)).toBe(320);
    expect(Math.round(shown.height)).toBe(200);
  });

  it("is a picture of the page by default: no pointer, no focus, named as an image", async () => {
    const el = await mount(`<bk-preview label="The page"></bk-preview>`);
    el.srcdoc = page;
    await el.updateComplete;
    const f = iframe(el);
    expect(f.inert).toBe(true);
    expect(f.getAttribute("tabindex")).toBe("-1");
    expect(f.getAttribute("aria-hidden")).toBe("true");
    expect(f.getAttribute("loading")).toBe("lazy");
    expect(getComputedStyle(f).pointerEvents).toBe("none");
    const internals = (el as unknown as { internals: ElementInternals }).internals;
    expect(internals.role).toBe("img");
    expect(internals.ariaLabel).toBe("The page");
  });

  it("interactive: a stage that can be used, as wide as the viewport and smaller only in a narrower box", async () => {
    const wide = await mount(`<bk-preview viewport="phone" interactive label="On a phone"></bk-preview>`, "width:800px");
    wide.srcdoc = page;
    await wide.updateComplete;
    await frame();
    const f = iframe(wide);
    expect(f.inert).toBe(false);
    expect(f.title).toBe("On a phone");
    expect(f.hasAttribute("tabindex")).toBe(false);
    const shown = f.getBoundingClientRect();
    const box = wide.getBoundingClientRect();
    expect(Math.round(shown.width)).toBe(390);
    // In the middle of the wider box.
    expect(Math.round(shown.left - box.left)).toBe(Math.round(box.right - shown.right));
    document.body.innerHTML = "";
    const narrow = await mount(`<bk-preview viewport="phone" interactive label="On a phone"></bk-preview>`, "width:195px");
    narrow.srcdoc = page;
    await narrow.updateComplete;
    await frame();
    expect(Math.round(iframe(narrow).getBoundingClientRect().width)).toBe(195);
  });

  it("poster shows until the page is there; alone it is the whole preview", async () => {
    const shot = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="10"></svg>`);
    const still = await mount(`<bk-preview poster="${shot}" label="A screenshot"></bk-preview>`);
    expect(still.shadowRoot!.querySelector("iframe")).toBeNull();
    expect(still.shadowRoot!.querySelector("img.poster")).not.toBeNull();
    const live = await mount(`<bk-preview poster="${shot}"></bk-preview>`);
    const done = loaded(live);
    live.srcdoc = page;
    await live.updateComplete;
    expect(live.shadowRoot!.querySelector("img.poster")).not.toBeNull();
    await done;
    await live.updateComplete;
    expect(live.shadowRoot!.querySelector("img.poster")).toBeNull();
  });

  it("follows the size of its box and the element's own height with the ratio off", async () => {
    const el = await mount(`<bk-preview style="--bk-preview-viewport-desktop: 1000px; --bk-preview-ratio: auto; block-size: 300px"></bk-preview>`, "width:500px");
    el.srcdoc = page;
    await el.updateComplete;
    await frame();
    expect(Math.round(el.getBoundingClientRect().height)).toBe(300);
    expect(getComputedStyle(iframe(el)).height).toBe("600px");
    el.parentElement!.style.width = "250px";
    await frame();
    expect(getComputedStyle(iframe(el)).height).toBe("1200px");
    expect(Math.round(iframe(el).getBoundingClientRect().width)).toBe(250);
  });
});

describe("bk-preview facade", () => {
  it("shows a real play button and no page until it is activated; then the page gets the focus", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-preview facade poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E" srcdoc="<p>player</p>" viewport="tablet" label="Intro video"></bk-preview>`;
    document.body.append(host);
    const el = host.querySelector("bk-preview")!;
    await el.updateComplete;
    const button = el.shadowRoot!.querySelector<HTMLButtonElement>("button.facade")!;
    expect(button.getAttribute("aria-label")).toBe("Play: Intro video");
    expect(el.shadowRoot!.querySelector("iframe")).toBeNull();
    button.click();
    await el.updateComplete;
    const frame = el.shadowRoot!.querySelector("iframe")!;
    expect(frame).not.toBeNull();
    expect(frame.getAttribute("title")).toBe("Intro video");
    expect(frame.hasAttribute("inert")).toBe(false);
    expect(el.shadowRoot!.querySelector("button.facade")).toBeNull();
    expect(el.shadowRoot!.activeElement).toBe(frame);
    host.remove();
  });
});
