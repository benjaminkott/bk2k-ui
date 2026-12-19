import { afterEach, describe, expect, it } from "vitest";
import { logoInitials, type BkLogo } from "./bk-logo.js";
import "./bk-icon-tile.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

const settle = () => new Promise((r) => setTimeout(r, 0));
const square = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="red"/></svg>`);
const wide = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><rect width="120" height="40" fill="blue"/></svg>`);

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.firstElementChild as BkLogo;
  await el.updateComplete;
  return el;
}
async function loaded(el: BkLogo) {
  const img = el.shadowRoot!.querySelector("img");
  if (img && !img.complete) await new Promise((r) => img.addEventListener("load", r, { once: true }));
  if (img) await new Promise((r) => img.decode().then(r, r));
  await settle();
  await el.updateComplete;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-logo", () => {
  it("counts word parts for the initials", () => {
    expect(logoInitials("example-hosting")).toBe("EH");
    expect(logoInitials("backoffice")).toBe("B");
    expect(logoInitials("HTML5Kit-Reference-Docs")).toBe("HR");
    expect(logoInitials("myApp")).toBe("MA");
    expect(logoInitials("")).toBe("");
  });

  it("is an image named by name, decorative on request", async () => {
    const el = await mount(`<bk-logo name="backoffice"></bk-logo>`);
    expect(internals(el).role).toBe("img");
    expect(internals(el).ariaLabel).toBe("backoffice");
    el.decorative = true;
    await el.updateComplete;
    expect(internals(el).ariaHidden).toBe("true");
    expect(internals(el).role).toBeNull();
  });

  it("shows the initials without src", async () => {
    const el = await mount(`<bk-logo name="HTML5Kit-Reference-Docs"></bk-logo>`);
    expect(el.shadowRoot!.querySelector("[part=initials]")!.textContent).toBe("HR");
    expect(el.shadowRoot!.querySelector("img")).toBeNull();
  });

  it("variant=tile has the size and the corners of an icon tile, with an image and with initials", async () => {
    for (const size of ["sm", "md", "lg"]) for (const src of ["", square]) {
      const el = await mount(`<bk-logo name="Acme" variant="tile" size="${size}" src="${src}"></bk-logo>`);
      await loaded(el);
      const tile = document.createElement("bk-icon-tile");
      tile.setAttribute("size", size);
      el.after(tile);
      await tile.updateComplete;
      const [logo, icon] = [el.getBoundingClientRect(), tile.getBoundingClientRect()];
      expect([logo.width, logo.height]).toEqual([icon.width, icon.height]);
      const content = el.shadowRoot!.querySelector("[part]")!;
      expect(getComputedStyle(content).borderRadius).toBe(getComputedStyle(tile).borderRadius);
    }
    // The size without the variant stays the size of an icon.
    const plain = await mount(`<bk-logo name="Acme" size="lg"></bk-logo>`);
    const tile = await mount(`<bk-logo name="Acme" size="lg" variant="tile"></bk-logo>`);
    expect(plain.getBoundingClientRect().width).toBeLessThan(tile.getBoundingClientRect().width);
  });

  it("shows the image whole and never crops it", async () => {
    const el = await mount(`<bk-logo name="Acme" src="${wide}" size="lg"></bk-logo>`);
    await loaded(el);
    const img = el.shadowRoot!.querySelector("img")!;
    expect(getComputedStyle(img).objectFit).toBe("contain");
    expect(getComputedStyle(img).visibility).toBe("visible");
    expect(el.shadowRoot!.querySelector("[part=initials]")).toBeNull();
  });

  it("falls back to the initials when the image fails, and remembers it", async () => {
    const el = await mount(`<bk-logo name="example-hosting" src="/does-not-exist-logo.png"></bk-logo>`);
    const img = el.shadowRoot!.querySelector("img")!;
    expect(getComputedStyle(img).visibility).toBe("hidden");
    await new Promise((r) => img.addEventListener("error", r, { once: true }));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=initials]")!.textContent).toBe("EH");
    const again = await mount(`<bk-logo name="example-hosting" src="/does-not-exist-logo.png"></bk-logo>`);
    expect(again.shadowRoot!.querySelector("img")).toBeNull();
    expect(again.shadowRoot!.querySelector("[part=initials]")).not.toBeNull();
  });

  it("shows a known image at once", async () => {
    const first = await mount(`<bk-logo name="a" src="${square}"></bk-logo>`);
    await loaded(first);
    const second = await mount(`<bk-logo name="a" src="${square}"></bk-logo>`);
    expect(getComputedStyle(second.shadowRoot!.querySelector("img")!).visibility).toBe("visible");
  });

  it("takes its size from size", async () => {
    const el = await mount(`<bk-logo name="a" size="sm"></bk-logo>`);
    expect(el.getBoundingClientRect().width).toBe(16);
    el.size = "lg";
    await el.updateComplete;
    expect(el.getBoundingClientRect().width).toBe(24);
  });

  it("gives the same name the same colour", async () => {
    const a = await mount(`<bk-logo name="gallery"></bk-logo>`);
    const b = await mount(`<bk-logo name="gallery"></bk-logo>`);
    const bg = (el: BkLogo) => getComputedStyle(el.shadowRoot!.querySelector("[part=initials]")!).backgroundColor;
    expect(bg(a)).toBe(bg(b));
  });
});
