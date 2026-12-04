import { afterEach, describe, expect, it } from "vitest";
import "./bk-picture.js";
import type { BkPicture } from "./bk-picture.js";

const svg = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="100"><rect width="400" height="100" fill="#888"/></svg>`);

async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "600px";
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-picture") as BkPicture;
  await el.updateComplete;
  return el;
}
const part = (el: BkPicture, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part='${name}']`)!;

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-picture", () => {
  it("fills its column at the ratio and covers it with a lazy image", async () => {
    const el = await mount(`<bk-picture src="${svg}" alt="Grey" ratio="2/1"></bk-picture>`);
    const box = part(el, "frame").getBoundingClientRect();
    expect(Math.round(box.width)).toBe(600);
    expect(Math.round(box.height)).toBe(300);
    const img = part(el, "image") as HTMLImageElement;
    expect(img.alt).toBe("Grey");
    expect(img.loading).toBe("lazy");
    expect(getComputedStyle(img).objectFit).toBe("cover");
  });

  it("takes the width of --bk-picture-width and crops the image to the ratio", async () => {
    const el = await mount(`<bk-picture src="${svg}" alt="" ratio="4:3" loading="eager" style="--bk-picture-width: 64px"></bk-picture>`);
    await new Promise((r) => part(el, "image").addEventListener("load", r, { once: true }));
    const box = part(el, "frame").getBoundingClientRect(), img = part(el, "image");
    expect(Math.round(box.width)).toBe(64);
    expect(Math.round(box.height)).toBe(48);
    expect(Math.round(img.getBoundingClientRect().height)).toBe(48);
    expect(getComputedStyle(img).objectFit).toBe("cover");
  });

  it("keeps the image's own ratio without ratio, and contains it with fit", async () => {
    const el = await mount(`<bk-picture src="${svg}" alt="" loading="eager"></bk-picture>`);
    await new Promise((r) => part(el, "image").addEventListener("load", r, { once: true }));
    expect(Math.round(part(el, "frame").getBoundingClientRect().height)).toBe(150);
    el.ratio = "1"; el.fit = "contain";
    await el.updateComplete;
    expect(getComputedStyle(part(el, "image")).objectFit).toBe("contain");
  });

  it("becomes a figure with a caption", async () => {
    const el = await mount(`<bk-picture src="${svg}" alt=""><span slot="caption">Below</span></bk-picture>`);
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("figure figcaption")).not.toBeNull();
    expect(part(el, "caption").hidden).toBe(false);
  });
  it("fades the image in once it has loaded; an image from the cache shows at once", async () => {
    const el = await mount(`<bk-picture src="${svg}" alt="Grey" loading="eager"></bk-picture>`);
    const img = () => part(el, "image");
    for (let i = 0; i < 50 && !img().classList.contains("in"); i++) await new Promise((r) => setTimeout(r, 10));
    expect(img().classList.contains("in")).toBe(true);
    expect(getComputedStyle(img()).transitionProperty).toContain("opacity");
    const again = await mount(`<bk-picture src="${svg}" alt="Grey" loading="eager"></bk-picture>`);
    await again.updateComplete;
    await again.updateComplete;
    expect(part(again, "image").classList.contains("in")).toBe(true);
  });

  it("keeps the last image in view while the next one loads", async () => {
    const el = await mount(`<bk-picture src="${svg}" alt="Grey" ratio="4/1" loading="eager"></bk-picture>`);
    for (let i = 0; i < 50 && !part(el, "image").classList.contains("in"); i++) await new Promise((r) => setTimeout(r, 10));
    // An address that never answers: the next image stays loading.
    el.src = "http://10.255.255.1/next.png";
    await el.updateComplete;
    const previous = el.shadowRoot!.querySelector<HTMLImageElement>("img.previous");
    expect(previous?.getAttribute("src")).toBe(svg);
    expect(part(el, "frame").classList.contains("swap")).toBe(true);
    el.src = svg.replace("888", "444");
    for (let i = 0; i < 50 && !part(el, "image").classList.contains("in"); i++) await new Promise((r) => setTimeout(r, 10));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("img.previous")).toBeNull();
  });

  it("an image that cannot load shows a message and a button that loads it again", async () => {
    const el = await mount(`<bk-picture src="/does-not-exist.png" alt="Missing" ratio="2" loading="eager"></bk-picture>`);
    for (let i = 0; i < 100 && !el.shadowRoot!.querySelector("[part=error]"); i++) await new Promise((r) => setTimeout(r, 10));
    const error = part(el, "error");
    expect(error.textContent).toContain("Cannot load the image.");
    const button = error.querySelector("bk-button")!;
    expect(button.textContent!.trim()).toBe("Try again");
    const before = part(el, "image");
    button.click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=error]")).toBeNull();
    expect(part(el, "image")).not.toBe(before);
  });

  it("error-label and retry-label change the texts; German by default in a German page", async () => {
    const el = await mount(`<bk-picture src="/does-not-exist.png" alt="" error-label="No picture." retry-label="Load again" loading="eager"></bk-picture>`);
    for (let i = 0; i < 100 && !el.shadowRoot!.querySelector("[part=error]"); i++) await new Promise((r) => setTimeout(r, 10));
    expect(part(el, "error").textContent).toContain("No picture.");
    expect(part(el, "error").querySelector("bk-button")!.textContent!.trim()).toBe("Load again");
    const de = await mount(`<bk-picture lang="de" src="/does-not-exist.png" alt="" loading="eager"></bk-picture>`);
    for (let i = 0; i < 100 && !de.shadowRoot!.querySelector("[part=error]"); i++) await new Promise((r) => setTimeout(r, 10));
    expect(part(de, "error").textContent).toContain("Das Bild lässt sich nicht laden.");
  });
});
