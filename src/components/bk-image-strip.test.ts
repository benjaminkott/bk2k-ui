import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { settled } from "../testing.js";
import "../icons/core.js";
import "./bk-image-strip.js";
import type { BkImageStrip, ImageStripItem } from "./bk-image-strip.js";

const dot = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const items = (count: number): ImageStripItem[] => Array.from({ length: count }, (_, i) => ({ value: `p${i}`, src: dot, alt: `Picture ${i}` }));
const frames = async () => { for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame); };

async function strip(set: Partial<BkImageStrip> = {}, dir = "ltr") {
  const box = document.createElement("div"), el = Object.assign(document.createElement("bk-image-strip"), { items: items(20), value: "p2" }, set);
  box.style.width = "400px";
  box.dir = dir;
  box.append(el);
  document.body.append(box);
  await settled(el);
  await frames();
  const list = el.shadowRoot!.querySelector<HTMLElement>("[role=listbox]")!, changes: string[] = [];
  el.addEventListener("change", () => changes.push(el.value));
  const option = (i: number) => el.shadowRoot!.querySelector<HTMLElement>(`#item-${i}`);
  /** The picture is completely in the visible part. */
  const shows = (i: number) => { const a = option(i)!.getBoundingClientRect(), b = list.getBoundingClientRect(); return a.left >= b.left - 1 && a.right <= b.right + 1; };
  return { el, list, changes, option, shows };
}
afterEach(() => document.body.replaceChildren());

describe("bk-image-strip", () => {
  it("is a listbox with the current picture, the marks in the names and the pinned picture", async () => {
    const list = items(4);
    list[1].marks = [{ icon: "star", label: "Pick" }, { text: "0:24" }];
    const { list: box, option } = await strip({ items: list, value: "p1", pinned: "p3" });
    expect(box.getAttribute("aria-activedescendant")).toBe("item-1");
    expect(option(1)!.getAttribute("aria-selected")).toBe("true");
    expect(option(0)!.getAttribute("aria-selected")).toBe("false");
    expect(option(1)!.getAttribute("aria-label")).toBe("Picture 1, Pick, 0:24");
    expect(option(3)!.getAttribute("aria-label")).toBe("Picture 3, Compared");
  });

  it("a click and the keys change the picture; it stays at the ends and in view", async () => {
    const { el, list, changes, option, shows } = await strip();
    await userEvent.click(option(1)!);
    list.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{End}{ArrowRight}");
    await frames();
    expect(changes).toEqual(["p1", "p2", "p3", "p19"]);
    expect(shows(19)).toBe(true);
    await userEvent.keyboard("{PageUp}");
    await frames();
    expect(el.value).toBe("p9");
    expect(shows(8) && shows(9) && shows(10)).toBe(true);
    await userEvent.keyboard("{Home}{ArrowLeft}");
    expect(el.value).toBe("p0");
  });

  it("the arrow keys follow the writing direction", async () => {
    const { el, list, shows } = await strip({}, "rtl");
    list.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(el.value).toBe("p3");
    await userEvent.keyboard("{End}");
    await frames();
    expect(shows(19)).toBe(true);
  });

  it("step() moves without an event and tells whether it moved", async () => {
    const { el, changes } = await strip({ value: "p18" });
    expect(el.step(1)).toBe(true);
    expect(el.step(1)).toBe(false);
    expect(el.value).toBe("p19");
    expect(el.step(-2)).toBe(true);
    expect(el.value).toBe("p17");
    expect(changes).toEqual([]);
  });

  it.each(["ltr", "rtl"])("a long strip renders only the pictures in view (%s)", async (dir) => {
    const { el, option, shows } = await strip({ items: items(1000), value: "p500" }, dir);
    const count = () => el.shadowRoot!.querySelectorAll("[role=option]").length;
    expect(count()).toBeLessThan(40);
    expect(shows(500)).toBe(true);
    el.value = "p990";
    await settled(el);
    await frames();
    expect(shows(990)).toBe(true);
    expect(option(500)).toBeNull();
    expect(count()).toBeLessThan(40);
  });

  it("the wheel moves the strip sideways, and at its end the page scrolls on", async () => {
    const { list } = await strip({ value: "p0" });
    const wheel = (deltaY: number) => { const e = new WheelEvent("wheel", { deltaY, cancelable: true, bubbles: true }); list.dispatchEvent(e); return e.defaultPrevented; };
    expect(wheel(-100)).toBe(false);
    expect(wheel(200)).toBe(true);
    expect(list.scrollLeft).toBe(200);
  });
});
