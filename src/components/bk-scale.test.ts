import { afterEach, describe, expect, it } from "vitest";
import "./bk-scale.js";
import type { BkScale } from "./bk-scale.js";

async function mount(attrs: string, dir = "ltr") {
  const host = document.createElement("div");
  host.dir = dir;
  host.style.width = "300px";
  host.innerHTML = `<bk-scale ${attrs}></bk-scale>`;
  document.body.append(host);
  const el = host.querySelector<BkScale>("bk-scale")!;
  await el.updateComplete;
  return { el, track: el.shadowRoot!.querySelector<HTMLElement>("[role=meter]")! };
}
/** Where the pointer stands on the scale, from 0 to 1. */
async function place(el: BkScale) {
  await new Promise((r) => setTimeout(r, 320));
  const track = el.shadowRoot!.querySelector(".ticks")!.getBoundingClientRect(), p = el.shadowRoot!.querySelector(".pointer")!.getBoundingClientRect();
  return el.matches(":dir(rtl)") ? (track.right - p.right) / track.width : (p.left - track.left) / track.width;
}

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-scale", () => {
  it("is a meter that says the value and the goal", async () => {
    const { track } = await mount(`label="Level" value="1.5" min="-4" max="4" goal="0"`);
    expect(track.getAttribute("aria-label")).toBe("Level");
    expect(track.getAttribute("aria-valuetext")).toBe("1.5, goal 0");
    expect(track.getAttribute("aria-valuenow")).toBe("1.5");
  });

  it("the pointer stands at the value, and at the end outside the range", async () => {
    for (const dir of ["ltr", "rtl"]) {
      const { el } = await mount(`value="3" min="0" max="4"`, dir);
      expect(await place(el), dir).toBeCloseTo(0.75, 2);
      el.value = 99;
      await el.updateComplete;
      expect(await place(el), dir).toBeCloseTo(1, 2);
    }
  });

  it("the pointer makes no scroll bar in the container", async () => {
    for (const dir of ["ltr", "rtl"]) {
      const { el } = await mount(`value="3" min="0" max="4"`, dir);
      el.parentElement!.style.overflow = "auto";
      expect(el.parentElement!.scrollWidth, dir).toBe(el.parentElement!.clientWidth);
    }
  });

  it("is reached inside the tolerance", async () => {
    const { el } = await mount(`value="1" min="-4" max="4" goal="0" tolerance="0.5"`);
    expect(el.reached).toBe(false);
    el.value = -0.5;
    await el.updateComplete;
    expect(el.reached).toBe(true);
    expect(el.matches(":state(reached)")).toBe(true);
  });

  it("numbers the main steps, and only the goal with a goal", async () => {
    const texts = (el: BkScale) => [...el.shadowRoot!.querySelectorAll(".text")].map((t) => t.textContent);
    expect(texts((await mount(`value="0" min="-2" max="2" major="1"`)).el)).toEqual(["-2", "-1", "0", "1", "2"]);
    expect(texts((await mount(`value="0" min="-2" max="2" goal="1"`)).el)).toEqual(["1"]);
  });

  it("a step that is far too small does not draw thousands of ticks", async () => {
    const { el } = await mount(`value="0" min="0" max="100" major="0.001" minor="0.0001"`);
    expect(el.shadowRoot!.querySelectorAll(".tick").length).toBe(0);
  });
});
