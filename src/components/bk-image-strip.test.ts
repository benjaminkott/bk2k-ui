import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { onShortcut, registerShortcuts } from "../shortcuts.js";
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

  it("selectable: Ctrl and Shift with a click select several pictures, a click ends the selection", async () => {
    const { el, list, option, changes } = await strip({ selectable: true });
    const click = async (i: number, keys: MouseEventInit = {}) => { option(i)!.dispatchEvent(new PointerEvent("click", { bubbles: true, composed: true, ...keys })); await el.updateComplete; };
    expect(list.getAttribute("aria-multiselectable")).toBe("true");
    await click(4, { ctrlKey: true });
    expect([el.value, el.selected]).toEqual(["p2", ["p2", "p4"]]);
    expect([2, 3, 4].map((i) => option(i)!.getAttribute("aria-selected"))).toEqual(["true", "false", "true"]);
    expect(option(2)!.getAttribute("aria-current")).toBe("true");
    await click(6, { shiftKey: true });
    expect(el.selected).toEqual(["p4", "p5", "p6"]);
    await click(1, { metaKey: true });
    await click(5, { ctrlKey: true });
    expect(el.selected).toEqual(["p1", "p4", "p6"]);
    await click(2);
    expect([el.value, el.selected]).toEqual(["p2", []]);
    await click(0, { shiftKey: true });
    expect(el.selected).toEqual(["p0", "p1", "p2"]);
    expect(changes.length).toBe(6);
    // A picture that the app removed is not selected any more.
    el.items = el.items.slice(1);
    await el.updateComplete;
    expect(el.selected).toEqual(["p1", "p2"]);
  });

  it("selectable: a click on the circle selects without a key; the circles show while pictures are selected", async () => {
    const { el, option } = await strip({ selectable: true });
    const circle = (i: number) => option(i)!.querySelector<HTMLElement>(".check")!;
    expect(getComputedStyle(circle(5)).opacity).toBe("0");
    await userEvent.hover(option(3)!);
    expect(getComputedStyle(circle(3)).opacity).toBe("1");
    await userEvent.click(circle(3));
    expect([el.value, el.selected]).toEqual(["p2", ["p2", "p3"]]);
    expect(getComputedStyle(circle(5)).opacity).toBe("1");
    // The other pictures step back.
    const image = (i: number) => { const img = option(i)!.querySelector("img")!; img.getAnimations().forEach((a) => a.finish()); return Number(getComputedStyle(img).opacity); };
    expect([image(3), image(5) < 0.6]).toEqual([1, true]);
    expect(circle(3).querySelector("bk-icon")).not.toBeNull();
    expect(circle(5).querySelector("bk-icon")).toBeNull();
  });

  it("selectable: the keys select; Escape ends the selection", async () => {
    const { el, list } = await strip({ selectable: true });
    list.focus();
    await userEvent.keyboard("{Shift>}{ArrowRight}{ArrowRight}{/Shift}");
    expect([el.value, el.selected]).toEqual(["p4", ["p2", "p3", "p4"]]);
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    expect(el.selected).toEqual(["p2", "p3"]);
    await userEvent.keyboard(" ");
    expect(el.selected).toEqual(["p2"]);
    await userEvent.keyboard("{Control>}a{/Control}");
    expect(el.selected.length).toBe(20);
    await userEvent.keyboard("{Escape}");
    expect([el.value, el.selected]).toEqual(["p3", []]);
  });

  it("selectable: a right-click keeps the selection, and outside of it goes to the picture", async () => {
    const { el, option } = await strip({ selectable: true, selected: ["p2", "p3"] });
    await userEvent.click(option(3)!, { button: "right" });
    expect([el.value, el.selected]).toEqual(["p2", ["p2", "p3"]]);
    await userEvent.click(option(1)!, { button: "right" });
    expect([el.value, el.selected]).toEqual(["p1", []]);
  });

  it("selectable: a tap adds a picture while some are selected, and a long press goes to a picture", async () => {
    const { el, option } = await strip({ selectable: true, selected: ["p2"] });
    const touch = (type: string, i: number) => option(i)!.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerType: "touch", isPrimary: true }));
    touch("click", 3);
    expect(el.selected).toEqual(["p2", "p3"]);
    el.selected = [];
    await el.updateComplete;
    touch("pointerdown", 1);
    touch("pointerup", 1);
    await new Promise((r) => setTimeout(r, 600));
    expect(el.value).toBe("p2");
    touch("pointerdown", 1);
    await new Promise((r) => setTimeout(r, 600));
    expect(el.value).toBe("p1");
  });

  it("the letters and Escape go to the shortcuts of the page; Escape first ends the selection", async () => {
    const { el, list } = await strip({ selectable: true, selected: ["p1"] }), got: string[] = [];
    const keys = ["X", "Escape", "Space"], ends = [registerShortcuts(keys.map((id) => ({ id, keys: id, label: id }))), ...keys.map((id) => onShortcut(id, () => { got.push(id); }))];
    const press = (key: string) => list.dispatchEvent(new KeyboardEvent("keydown", { key, code: key === " " ? "Space" : "", bubbles: true, composed: true, cancelable: true }));
    press("x");
    press("Escape");
    expect([got, el.selected]).toEqual([["X"], []]);
    await el.updateComplete;
    press("Escape");
    press(" ");
    expect([got, el.selected]).toEqual([["X", "Escape"], ["p2"]]);
    el.selectable = false;
    await el.updateComplete;
    press(" ");
    expect(got).toEqual(["X", "Escape", "Space"]);
    ends.forEach((end) => end());
  });

  it("without selectable, the keys with a click change nothing, and no text is marked", async () => {
    const { el, option } = await strip();
    option(4)!.dispatchEvent(new PointerEvent("click", { bubbles: true, ctrlKey: true }));
    expect([el.value, el.selected]).toEqual(["p4", []]);
    expect(getComputedStyle(option(4)!).userSelect).toBe("none");
  });

  it("a picture that is not ready has a quiet icon in its place, and no broken image", async () => {
    const list = items(3);
    list[1].src = "";
    const { option } = await strip({ items: list, value: "p0" });
    expect([0, 1].map((i) => [!!option(i)!.querySelector("img"), !!option(i)!.querySelector("bk-icon")])).toEqual([[true, false], [false, true]]);
    expect(option(1)!.offsetWidth).toBe(option(0)!.offsetWidth);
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
