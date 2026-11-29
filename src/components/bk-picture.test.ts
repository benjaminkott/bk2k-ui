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
});
