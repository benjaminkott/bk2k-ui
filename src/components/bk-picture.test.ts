import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-picture.js";
import "./bk-item.js";
import type { BkPicture } from "./bk-picture.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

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

  it("a picture without src shows an empty frame with the ground, the ratio and an image icon", async () => {
    const el = await mount(`<bk-picture alt="" ratio="2/1"></bk-picture>`);
    const frame = part(el, "frame");
    expect(frame.classList.contains("empty")).toBe(true);
    expect(getComputedStyle(frame).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    const box = frame.getBoundingClientRect();
    expect(Math.round(box.width)).toBe(600);
    expect(Math.round(box.height)).toBe(300);
    expect(getComputedStyle(frame).borderTopLeftRadius).not.toBe("0px");
    const icon = part(el, "placeholder").querySelector("bk-icon")!;
    expect(icon.getAttribute("name")).toBe("image");
    expect(internals(icon).ariaHidden).toBe("true");
    const r = icon.getBoundingClientRect();
    expect(Math.abs(r.left + r.width / 2 - (box.left + box.width / 2))).toBeLessThan(1);
    expect(Math.abs(r.top + r.height / 2 - (box.top + box.height / 2))).toBeLessThan(1);
    // Without a ratio the empty frame takes 4/3.
    el.removeAttribute("ratio");
    await el.updateComplete;
    expect(Math.round(part(el, "frame").getBoundingClientRect().height)).toBe(450);
  });

  it("the empty slot replaces the icon; content in the default slot shows no placeholder", async () => {
    const el = await mount(`<bk-picture alt="" ratio="1"><span slot="empty">No photo</span></bk-picture>`);
    const slot = part(el, "placeholder").querySelector<HTMLSlotElement>("slot[name=empty]")!;
    expect(slot.assignedElements()[0].textContent).toBe("No photo");
    const own = await mount(`<bk-picture alt="" ratio="1"><img src="${svg}" alt="Grey" /></bk-picture>`);
    await new Promise((r) => setTimeout(r, 0));
    await own.updateComplete;
    expect(own.shadowRoot!.querySelector("[part=placeholder]")).toBeNull();
    expect(part(own, "frame").classList.contains("loaded")).toBe(true);
  });

  it("--bk-picture-loaded-bg keeps a ground behind a loaded image; the default is none", async () => {
    const el = await mount(`<bk-picture src="${svg}" alt="" loading="eager"></bk-picture>`);
    for (let i = 0; i < 50 && !part(el, "frame").classList.contains("loaded"); i++) await new Promise((r) => setTimeout(r, 10));
    expect(getComputedStyle(part(el, "frame")).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    el.style.setProperty("--bk-picture-loaded-bg", "rgb(10, 20, 30)");
    expect(getComputedStyle(part(el, "frame")).backgroundColor).toBe("rgb(10, 20, 30)");
  });

  it("a small picture that cannot load shows the error icon, named by the message, and an icon-only retry button", async () => {
    const el = await mount(`<bk-picture src="/does-not-exist.png" alt="Missing" ratio="4/3" loading="eager" style="--bk-picture-width: 64px"></bk-picture>`);
    for (let i = 0; i < 100 && !el.shadowRoot!.querySelector("[part=error].compact"); i++) await new Promise((r) => setTimeout(r, 10));
    const error = part(el, "error");
    expect(error.classList.contains("compact")).toBe(true);
    const retry = error.querySelector("bk-button")!;
    expect(retry.getAttribute("label")).toBe("Try again");
    expect(retry.getAttribute("icon")).toBe("refresh");
    expect(retry.textContent!.trim()).toBe("");
    const icon = error.querySelector("bk-icon")!;
    expect(internals(icon).role).toBe("img");
    expect(internals(icon).ariaLabel).toBe("Cannot load the image.");
    expect(icon.getAttribute("title")).toBe("Cannot load the image.");
    const box = part(el, "frame").getBoundingClientRect();
    expect(Math.round(box.height)).toBe(48);
    // The token sets the width below which the picture is small: a lower width brings back the message and the button.
    el.style.setProperty("--bk-picture-error-min-width", "32px");
    for (let i = 0; i < 50 && el.shadowRoot!.querySelector("[part=error].compact"); i++) await new Promise((r) => setTimeout(r, 10));
    expect(part(el, "error").querySelector("bk-button")!.textContent!.trim()).toBe("Try again");
  });

  it("fires load once for an image that is complete before its own load event", async () => {
    const el = await mount(`<bk-picture src="${svg}" alt="" loading="eager"></bk-picture>`);
    let fired = 0;
    el.addEventListener("load", () => fired++);
    const other = svg.replace("888", "777");
    await new Promise((r) => { const img = new Image(); img.onload = r; img.src = other; });
    el.setAttribute("src", other);
    await el.updateComplete;
    part(el, "image").dispatchEvent(new Event("load"));
    part(el, "image").dispatchEvent(new Event("load"));
    expect(fired).toBe(1);
  });

  it("the retry button of a small picture loads the image again and its click stays in the picture", async () => {
    const el = await mount(`<bk-picture src="/does-not-exist.png" alt="Missing" ratio="4/3" loading="eager" style="--bk-picture-width: 64px"></bk-picture>`);
    for (let i = 0; i < 100 && !el.shadowRoot!.querySelector("[part=error].compact"); i++) await new Promise((r) => setTimeout(r, 10));
    let reached = 0;
    el.parentElement!.addEventListener("click", () => reached++);
    const before = part(el, "image");
    el.shadowRoot!.querySelector<HTMLElement>("[part=error] bk-button")!.click();
    await el.updateComplete;
    expect(reached).toBe(0);
    expect(part(el, "image")).not.toBe(before);
  });

  it("fires load with the size and error with the address; both bubble out of the shadow root", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const seen: Array<[string, unknown]> = [];
    for (const type of ["load", "error"]) host.addEventListener(type, (e) => seen.push([type, (e as CustomEvent).detail]));
    host.innerHTML = `<bk-picture src="${svg}" alt="" loading="eager"></bk-picture><bk-picture src="/does-not-exist.png" alt="" loading="eager"></bk-picture>`;
    for (let i = 0; i < 100 && seen.length < 2; i++) await new Promise((r) => setTimeout(r, 10));
    expect(seen).toContainEqual(["load", { src: svg, naturalWidth: 400, naturalHeight: 100 }]);
    expect(seen).toContainEqual(["error", { src: "/does-not-exist.png" }]);
  });

  it("href makes the picture a link named by alt, over the whole frame, with target, rel and download", async () => {
    const el = await mount(`<bk-picture href="/gallery" target="_blank" download="hills.jpg" src="${svg}" alt="Open the gallery" ratio="2/1"></bk-picture>`);
    const link = part(el, "link") as HTMLAnchorElement;
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/gallery");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link.getAttribute("download")).toBe("hills.jpg");
    expect(link.getAttribute("aria-label")).toBe("Open the gallery");
    // The link names the picture; the image is decoration, so a screen reader does not read the text twice.
    expect((part(el, "image") as HTMLImageElement).alt).toBe("");
    const frame = part(el, "frame").getBoundingClientRect(), box = link.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([frame.width, frame.height]);
    el.rel = "nofollow";
    await el.updateComplete;
    expect(link.getAttribute("rel")).toBe("nofollow");
    el.removeAttribute("href");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=link]")).toBeNull();
    expect((part(el, "image") as HTMLImageElement).alt).toBe("Open the gallery");
  });

  it("a linked picture shows the hover tint and a focus ring from the keyboard", async () => {
    const el = await mount(`<bk-picture href="/gallery" src="${svg}" alt="Open the gallery" ratio="2/1"></bk-picture>`);
    const link = part(el, "link");
    expect(getComputedStyle(link).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await userEvent.hover(link);
    await new Promise((r) => setTimeout(r, 300));
    expect(getComputedStyle(link).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    await userEvent.unhover(link);
    await userEvent.tab();
    expect(el.shadowRoot!.activeElement).toBe(link);
    expect(getComputedStyle(link).outlineStyle).not.toBe("none");
  });

  it("fit applies to an image of the app in the slot too", async () => {
    const el = await mount(`<bk-picture fit="contain" ratio="1"><img src="${svg}" alt="Grey" /></bk-picture>`);
    expect(getComputedStyle(el.querySelector("img")!).objectFit).toBe("contain");
    el.fit = "cover";
    await el.updateComplete;
    expect(getComputedStyle(el.querySelector("img")!).objectFit).toBe("cover");
  });

  it("covers its box with the ratio of --bk-picture-ratio, also in the start of a bk-item", async () => {
    const tall = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="400"><rect width="100" height="400" fill="#888"/></svg>`);
    const el = await mount(`<bk-picture src="${tall}" alt="" loading="eager" style="--bk-picture-ratio: 2/1"></bk-picture>`);
    await new Promise((r) => part(el, "image").addEventListener("load", r, { once: true }));
    const frame = part(el, "frame").getBoundingClientRect(), img = part(el, "image").getBoundingClientRect();
    expect(Math.round(frame.height)).toBe(300);
    expect([Math.round(img.width), Math.round(img.height)]).toEqual([600, 300]);
    expect(getComputedStyle(part(el, "image")).objectFit).toBe("cover");

    const host = document.createElement("div");
    host.innerHTML = `<bk-item style="--bk-item-media-size: 40px; --bk-item-media-ratio: 4 / 3">Plate<bk-picture slot="start" src="${tall}" alt="" loading="eager"></bk-picture></bk-item>`;
    document.body.append(host);
    const pic = host.querySelector("bk-picture") as BkPicture;
    await pic.updateComplete;
    await new Promise((r) => part(pic, "image").addEventListener("load", r, { once: true }));
    const box = part(pic, "frame").getBoundingClientRect(), image = part(pic, "image").getBoundingClientRect();
    expect([Math.round(box.width), Math.round(box.height)]).toEqual([53, 40]);
    expect([Math.round(image.width), Math.round(image.height)]).toEqual([Math.round(box.width), Math.round(box.height)]);
  });
});
