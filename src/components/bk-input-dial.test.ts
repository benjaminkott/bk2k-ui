import { afterEach, describe, expect, it } from "vitest";
import "./bk-input-dial.js";

const OPTIONS = ["a", "b", "c", "d", "e", "f", "g", "h"];
async function mount(attrs = `value="c"`, wrap = (s: string) => s) {
  const host = document.createElement("div");
  host.innerHTML = wrap(`<bk-input-dial label="Speed" name="speed" ${attrs} options='${JSON.stringify(OPTIONS.map((value) => ({ value, label: value.toUpperCase() })))}'></bk-input-dial>`);
  document.body.append(host);
  const el = host.querySelector("bk-input-dial")!;
  await el.updateComplete;
  const log: string[] = [];
  for (const type of ["input", "change"]) el.addEventListener(type, () => log.push(`${type}:${el.value}`));
  return { el, log, dial: el.shadowRoot!.querySelector<HTMLElement>("[role=slider]")! };
}
const key = (el: HTMLElement, name: string) => el.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
const middle = (el: Element) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
const pointer = (target: EventTarget, type: string, clientX: number) => target.dispatchEvent(new PointerEvent(type, { pointerId: 5, button: 0, clientX, clientY: 5, bubbles: true, composed: true }));
const rest = () => new Promise((r) => setTimeout(r, 450));

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-input-dial", () => {
  it("is a slider with the label of its value", async () => {
    const { el, dial } = await mount();
    expect(dial.getAttribute("aria-valuetext")).toBe("C");
    expect(dial.getAttribute("aria-valuenow")).toBe("2");
    expect(el.shadowRoot!.getElementById(dial.getAttribute("aria-labelledby")!)!.textContent).toContain("Speed");
  });

  it("puts the chosen value on the mark, also from right to left", async () => {
    for (const dir of ["ltr", "rtl"]) {
      const { el } = await mount(`value="f"`, (s) => `<div dir="${dir}">${s}</div>`);
      await rest();
      const root = el.shadowRoot!;
      expect(root.querySelector(".current")!.textContent).toBe("F");
      expect(Math.abs(middle(root.querySelector(".current")!) - middle(root.querySelector(".mark")!)), dir).toBeLessThanOrEqual(1);
    }
  });

  it("keys move the value and fire input and change; the ends hold", async () => {
    const { el, dial, log } = await mount();
    key(dial, "ArrowRight");
    key(dial, "ArrowDown");
    key(dial, "End");
    key(dial, "ArrowRight");
    key(dial, "PageDown");
    key(dial, "Home");
    expect(log).toEqual(["input:d", "change:d", "input:c", "change:c", "input:h", "change:h", "input:c", "change:c", "input:a", "change:a"]);
    expect(el.value).toBe("a");
  });

  it("the arrows follow the writing direction", async () => {
    const { el, dial } = await mount(undefined, (s) => `<div dir="rtl">${s}</div>`);
    key(dial, "ArrowLeft");
    expect(el.value).toBe("d");
  });

  it("the wheel moves the value of a dial with the focus", async () => {
    const { el, dial, log } = await mount();
    const wheel = (init: WheelEventInit) => !dial.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, ...init }));
    expect(wheel({ deltaY: -100 })).toBe(false);
    expect(log).toEqual([]);
    el.focus();
    expect(wheel({ deltaY: -100 })).toBe(true);
    wheel({ deltaY: 120 });
    wheel({ deltaY: -3, deltaMode: WheelEvent.DOM_DELTA_LINE });
    expect(log).toEqual(["input:d", "change:d", "input:c", "change:c", "input:d", "change:d"]);
    // A touchpad sends small parts.
    for (let i = 0; i < 4; i++) wheel({ deltaY: -10 });
    expect(el.value).toBe("d");
    wheel({ deltaY: -10 });
    expect(el.value).toBe("e");
    wheel({ deltaX: 100 });
    expect(el.value).toBe("f");
    // At the end the page does not scroll away. Ctrl and the wheel stays the zoom of the browser.
    wheel({ deltaY: -2000 });
    expect(wheel({ deltaY: -100 })).toBe(true);
    expect(el.value).toBe("h");
    expect(wheel({ deltaY: 100, ctrlKey: true })).toBe(false);
    expect(el.value).toBe("h");
  });

  it("the wheel needs no click: the pointer on the dial is enough, but not a page that scrolls past it", async () => {
    const { el, dial } = await mount();
    const wheel = () => !dial.dispatchEvent(new WheelEvent("wheel", { deltaY: -100, cancelable: true }));
    // The page moved the dial below the pointer: the browser enters it, but the pointer did not move.
    dial.dispatchEvent(new PointerEvent("pointerenter"));
    dial.dispatchEvent(new PointerEvent("pointermove"));
    expect([wheel(), el.value]).toEqual([false, "c"]);
    dial.dispatchEvent(new PointerEvent("pointermove", { movementX: 2 }));
    expect([wheel(), el.value]).toEqual([true, "d"]);
    dial.dispatchEvent(new PointerEvent("pointerleave"));
    expect([wheel(), el.value]).toEqual([false, "d"]);
  });

  it("a disabled dial leaves the wheel to the page; sideways follows the writing direction", async () => {
    const { el, dial } = await mount(undefined, (s) => `<div dir="rtl">${s}</div>`);
    el.focus();
    dial.dispatchEvent(new WheelEvent("wheel", { deltaX: -100, cancelable: true }));
    expect(el.value).toBe("d");
    el.disabled = true;
    await el.updateComplete;
    expect(dial.dispatchEvent(new WheelEvent("wheel", { deltaY: -100, cancelable: true }))).toBe(true);
    expect(el.value).toBe("d");
  });

  it("the strip follows the pointer and stops on a value", async () => {
    const { el, dial, log } = await mount();
    const step = el.shadowRoot!.querySelector(".option")!.getBoundingClientRect().width;
    pointer(dial, "pointerdown", 200);
    pointer(window, "pointermove", 200 - step * 0.8);
    expect(el.value).toBe("d");
    pointer(window, "pointermove", 200 - step * 2.1);
    await new Promise((r) => setTimeout(r, 90)); // no swipe: the finger stands still before it leaves
    pointer(window, "pointerup", 200 - step * 2.1);
    expect(log).toEqual(["input:d", "input:e", "change:e"]);
    await rest();
    expect(Math.abs(middle(el.shadowRoot!.querySelector(".current")!) - middle(el.shadowRoot!.querySelector(".mark")!))).toBeLessThanOrEqual(1);
  });

  it("a press on a value chooses it, and Escape takes a drag back", async () => {
    const { el, dial, log } = await mount();
    const e = el.shadowRoot!.querySelectorAll(".option")[3];
    pointer(e, "pointerdown", middle(e));
    pointer(window, "pointerup", middle(e));
    expect(log).toEqual(["input:d", "change:d"]);
    pointer(dial, "pointerdown", 200);
    pointer(window, "pointermove", 90);
    expect(el.value).not.toBe("d");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(el.value).toBe("d");
    expect(log.at(-1)).toBe("input:d");
  });

  it("submits, resets and obeys a disabled fieldset", async () => {
    const { el, dial, log } = await mount(undefined, (s) => `<form><fieldset>${s}</fieldset></form>`);
    const form = el.closest("form")!;
    expect(new FormData(form).get("speed")).toBe("c");
    el.value = "g";
    await el.updateComplete;
    expect(new FormData(form).get("speed")).toBe("g");
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("c");
    form.querySelector("fieldset")!.disabled = true;
    await el.updateComplete;
    key(dial, "ArrowRight");
    expect(log).toEqual([]);
    expect(dial.getAttribute("aria-disabled")).toBe("true");
  });

  it("an unknown value becomes the first one; stepUp fires nothing", async () => {
    const { el, log } = await mount(`value="zz"`);
    expect(el.value).toBe("a");
    el.stepUp(2);
    expect(el.value).toBe("c");
    expect(log).toEqual([]);
  });
});
