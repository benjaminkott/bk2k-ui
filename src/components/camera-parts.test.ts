import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-button-shutter.js";
import "./bk-button-value.js";
import { imageLevels } from "./bk-chart-levels.js";
import "./bk-image-focus.js";
import "./bk-instruction.js";
import "./bk-input-dial.js";
import "../icons/set/arrow-down.js";

async function mount<K extends keyof HTMLElementTagNameMap>(tag: K, markup: string, width = "400px") {
  const host = document.createElement("div");
  host.style.cssText = `position: relative; width: ${width}; height: 200px`;
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector(tag)!;
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return { el, root: el.shadowRoot!, host };
}
const key = (el: HTMLElement, name: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }));

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-button-shutter", () => {
  it("clicks, except while it is busy or off, also from a script", async () => {
    const { el, root } = await mount("bk-button-shutter", `<bk-button-shutter></bk-button-shutter>`);
    let clicks = 0;
    el.addEventListener("click", () => clicks++);
    const button = root.querySelector("button")!;
    expect(button.getAttribute("aria-label")).toBe("Take a picture");
    button.click();
    el.click();
    expect(clicks).toBe(2);
    el.busy = true;
    await el.updateComplete;
    button.click();
    el.click();
    expect(button.disabled).toBe(false);
    expect(button.getAttribute("aria-busy")).toBe("true");
    el.busy = false;
    el.disabled = true;
    await el.updateComplete;
    el.click();
    expect(clicks).toBe(2);
  });
});

describe("bk-button-shutter: video and self-timer", () => {
  it("names what the next press does", async () => {
    const { el, root } = await mount("bk-button-shutter", `<bk-button-shutter variant="video"></bk-button-shutter>`);
    const name = () => root.querySelector("button")!.getAttribute("aria-label");
    expect(name()).toBe("Record a video");
    el.recording = true;
    await el.updateComplete;
    expect(name()).toBe("Stop the recording");
  });

  it("clicks at the end of the delay, once", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    try {
      const { el, root } = await mount("bk-button-shutter", `<bk-button-shutter delay="3"></bk-button-shutter>`);
      const log: string[] = [];
      el.addEventListener("click", () => log.push("click"));
      el.addEventListener("tick", (e) => log.push(String((e as CustomEvent).detail.remaining)));
      root.querySelector("button")!.click();
      await el.updateComplete;
      expect(root.querySelector(".count")!.textContent).toBe("3");
      expect(root.querySelector("button")!.getAttribute("aria-label")).toBe("Cancel the timer");
      vi.advanceTimersByTime(2990);
      expect(log).toEqual(["3", "2", "1"]);
      vi.advanceTimersByTime(20);
      expect(log).toEqual(["3", "2", "1", "0", "click"]);
      vi.advanceTimersByTime(5000);
      expect(log.length).toBe(5);
    } finally { vi.useRealTimers(); }
  });

  it("a click, Escape and a camera that goes away stop the countdown", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    try {
      const { el, root } = await mount("bk-button-shutter", `<bk-button-shutter delay="2"></bk-button-shutter>`);
      const button = root.querySelector("button")!;
      let clicks = 0, cancels = 0;
      el.addEventListener("click", () => clicks++);
      el.addEventListener("cancel", () => cancels++);
      button.click();
      button.click();
      expect([el.remaining, cancels]).toEqual([0, 1]);
      button.click();
      button.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      expect([el.remaining, cancels]).toEqual([0, 2]);
      button.click();
      el.disabled = true;
      await el.updateComplete;
      expect(el.remaining).toBe(0);
      vi.advanceTimersByTime(5000);
      expect(clicks).toBe(0);
    } finally { vi.useRealTimers(); }
  });

  it("stops a recording without a delay", async () => {
    const { el, root } = await mount("bk-button-shutter", `<bk-button-shutter variant="video" recording delay="5"></bk-button-shutter>`);
    let clicks = 0;
    el.addEventListener("click", () => clicks++);
    root.querySelector("button")!.click();
    expect([clicks, el.remaining]).toEqual([1, 0]);
  });
});

describe("bk-button-value", () => {
  it("is named by label, note and value, and is a toggle", async () => {
    const { el, root } = await mount("bk-button-value", `<bk-button-value label="Shutter" note="Auto" value="1/125" pressed></bk-button-value>`);
    const button = root.querySelector("button")!;
    expect(button.textContent!.replace(/\s+/g, " ").trim()).toBe("Shutter Auto 1/125");
    expect(button.getAttribute("aria-pressed")).toBe("true");
    el.pressed = false;
    await el.updateComplete;
    expect(button.getAttribute("aria-pressed")).toBe("false");
  });

  it("steppable: the wheel on the button fires step; without it, read-only or off, the page keeps the wheel", async () => {
    const { el, root } = await mount("bk-button-value", `<bk-button-value label="ISO" value="400" steppable></bk-button-value>`);
    const button = root.querySelector("button")!, steps: number[] = [];
    el.addEventListener("step", (e) => steps.push((e as CustomEvent<{ steps: number }>).detail.steps));
    const wheel = (deltaY: number) => !button.dispatchEvent(new WheelEvent("wheel", { deltaY, cancelable: true }));
    expect(wheel(-100)).toBe(false);
    button.dispatchEvent(new PointerEvent("pointermove", { movementX: 1 }));
    expect([wheel(-100), wheel(100), wheel(-300)]).toEqual([true, true, true]);
    expect(steps).toEqual([1, -1, 3]);
    for (const off of [{ steppable: false }, { steppable: true, readonly: true }, { readonly: false, disabled: true }]) {
      Object.assign(el, off);
      await el.updateComplete;
      expect(wheel(-100)).toBe(false);
    }
    expect(steps).toHaveLength(3);
  });

  it("a read-only value keeps the focus and ignores clicks", async () => {
    const { el, root } = await mount("bk-button-value", `<bk-button-value label="ISO" value="400" readonly></bk-button-value>`);
    let clicks = 0;
    el.addEventListener("click", () => clicks++);
    root.querySelector("button")!.click();
    el.click();
    el.focus();
    expect(clicks).toBe(0);
    expect(root.activeElement).toBe(root.querySelector("button"));
  });

  it("as the trigger of a popup it says so instead of pressed", async () => {
    const { el, root } = await mount("bk-button-value", `<bk-button-value label="Flash" value="Off"></bk-button-value>`);
    el.forwardAria({ haspopup: "menu", expanded: false });
    await el.updateComplete;
    const button = root.querySelector("button")!;
    expect([button.getAttribute("aria-haspopup"), button.getAttribute("aria-expanded"), button.hasAttribute("aria-pressed")]).toEqual(["menu", "false", false]);
  });
});

describe("bk-instruction", () => {
  it("keeps a short instruction on one line in a narrow container", async () => {
    for (const width of ["200px", "280px", "400px"]) {
      const { root } = await mount("bk-instruction", `<bk-instruction icon="arrow-down" value="6 cm">Move right</bk-instruction>`, width);
      const line = root.querySelector<HTMLElement>(".line")!;
      expect(line.clientHeight, width).toBeLessThanOrEqual(Math.ceil(parseFloat(getComputedStyle(line).lineHeight) * 1.2));
      expect(line.scrollWidth, width).toBeLessThanOrEqual(line.clientWidth);
    }
  });

  it("shows a check mark when it is done", async () => {
    const { root } = await mount("bk-instruction", `<bk-instruction done icon="arrow-down">Height set</bk-instruction>`);
    expect(root.querySelector("bk-icon")!.getAttribute("name")).toBe("check");
    expect(root.querySelector(".line")!.getAttribute("role")).toBe("status");
  });
});

describe("bk-image-focus", () => {
  it("covers its picture and stands at its place in percent", async () => {
    const { root, host } = await mount("bk-image-focus", `<bk-image-focus x="25" y="50" width="10" height="20"></bk-image-focus>`);
    const box = host.getBoundingClientRect(), f = root.querySelector(".frame")!.getBoundingClientRect();
    expect(f.left - box.left + f.width / 2).toBeCloseTo(100, 0);
    expect(f.top - box.top + f.height / 2).toBeCloseTo(100, 0);
    expect([f.width, f.height]).toEqual([40, 40]);
  });

  it("moves with the keys and stays inside the picture", async () => {
    const { el, root } = await mount("bk-image-focus", `<bk-image-focus x="50" y="50" movable></bk-image-focus>`);
    const log: string[] = [], frame = root.querySelector<HTMLElement>("[role=slider]")!;
    for (const type of ["input", "change"]) el.addEventListener(type, () => log.push(type));
    key(frame, "ArrowRight");
    expect(el.x).toBe(51);
    for (let i = 0; i < 9; i++) key(frame, "ArrowDown", { shiftKey: true });
    expect(el.y).toBe(94);
    expect(log.slice(0, 2)).toEqual(["input", "change"]);
    await el.updateComplete;
    expect(frame.getAttribute("aria-valuetext")).toBe("51% from the left, 94% from the top");
  });

  it("a drag moves it, Escape takes it back, and it does not move without `movable`", async () => {
    const { el, root } = await mount("bk-image-focus", `<bk-image-focus x="50" y="50" movable></bk-image-focus>`);
    const frame = root.querySelector<HTMLElement>(".frame")!;
    const at = (target: EventTarget, type: string, x: number, y: number) => target.dispatchEvent(new PointerEvent(type, { pointerId: 7, button: 0, clientX: x, clientY: y, bubbles: true, composed: true }));
    at(frame, "pointerdown", 200, 100);
    at(window, "pointermove", 240, 120);
    expect([el.x, el.y]).toEqual([60, 60]);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect([el.x, el.y]).toEqual([50, 50]);
    el.movable = false;
    await el.updateComplete;
    at(frame, "pointerdown", 200, 100);
    at(window, "pointermove", 240, 120);
    expect(el.x).toBe(50);
  });

  it("announces the status", async () => {
    const { root } = await mount("bk-image-focus", `<bk-image-focus status="locked"></bk-image-focus>`);
    expect(root.querySelector("[role=status]")!.textContent).toBe("In focus");
  });
});

describe("bk-chart-levels", () => {
  it("imageLevels counts the channels and what is lost", () => {
    // One white, one black, one red and one medium pixel.
    const data = new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255, 255, 0, 0, 255, 128, 128, 128, 255]);
    const l = imageLevels({ data }, 4);
    expect(l.red).toEqual([1, 0, 1, 2]);
    expect(l.blue).toEqual([2, 0, 1, 1]);
    expect(l.high).toEqual([0.5, 0.25, 0.25]);
    expect(l.low).toEqual([0.25, 0.5, 0.5]);
  });

  it("its name says what is too bright", async () => {
    const { el, root } = await mount("bk-chart-levels", `<bk-chart-levels></bk-chart-levels>`);
    const name = () => root.querySelector("[role=img]")!.getAttribute("aria-label");
    expect(name()).toBe("Brightness of the picture, from dark to bright");
    el.levels = { red: [1, 2, 3], green: [1, 2, 3], blue: [1, 2, 3], low: [0, 0, 0], high: [0.12, 0.02, 0] };
    await el.updateComplete;
    expect(name()).toBe("Brightness of the picture, from dark to bright. Highlights: 12% too bright");
    expect(root.querySelectorAll(".bar i").length).toBe(2);
  });
});

describe("a device that answers later", () => {
  const rest = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const line = (root: ShadowRoot) => getComputedStyle(root.querySelector(".value, .current")!).textDecorationLine;

  it("button and dial: a value on its way has a dotted line, and a short wait shows none", async () => {
    const both = [await mount("bk-button-value", `<bk-button-value label="ISO" value="400"></bk-button-value>`),
      await mount("bk-input-dial", `<bk-input-dial label="ISO" value="400" options='["200","400","800"]'></bk-input-dial>`)];
    for (const { el } of both) el.pending = true;
    await rest(80);
    for (const { root } of both) {
      expect(root.querySelector("[aria-busy=true]")).not.toBeNull();
      expect(line(root)).toBe("none");
    }
    for (const { el } of both) el.pending = false;
    await rest(300);
    for (const { root } of both) expect(line(root)).toBe("none");
    for (const { el } of both) el.pending = true;
    await rest(400);
    for (const { root } of both) expect(line(root)).toBe("underline");
  });

  it("a refused value is beside the one that stays; the button keeps its name and its size", async () => {
    for (const align of ["start", "center", "end"]) {
      const { el, root } = await mount("bk-button-value", `<bk-button-value label="Shutter" value="1/125" align="${align}"></bk-button-value>`);
      const before = el.getBoundingClientRect();
      el.refused = "1/8000";
      await el.updateComplete;
      const after = el.getBoundingClientRect(), text = root.querySelector(".refused s")!.getBoundingClientRect();
      expect([after.width, after.height]).toEqual([before.width, before.height]);
      expect(root.querySelector("button")!.textContent!.replace(/\s+/g, " ").trim()).toBe("Shutter 1/80001/8000 refused 1/125");
      // It stays over its own value, so it never covers the next one in a narrow row.
      expect(text.width).toBeLessThanOrEqual(after.width);
      const off = { start: text.left - after.left, center: (text.left + text.right - after.left - after.right) / 2, end: text.right - after.right }[align]!;
      expect(Math.abs(off), align).toBeLessThan(1.5);
    }
  });

  it("the dial strikes a refused value through, and a screen reader hears it once", async () => {
    const button = await mount("bk-button-value", `<bk-button-value label="ISO" value="400"></bk-button-value>`);
    const { el, root } = await mount("bk-input-dial", `<bk-input-dial label="ISO" value="400" options='["200","400","800"]'></bk-input-dial>`);
    button.el.refused = el.refused = "800";
    await el.updateComplete;
    expect([...root.querySelectorAll(".option")].map((o) => getComputedStyle(o).textDecorationLine)).toEqual(["none", "none", "line-through"]);
    await vi.waitFor(() => expect(document.querySelector("[data-bk-announcer]")!.textContent).toBe("ISO: 800 refused. The value is 400."));
  });
});

describe("bk-image-focus: fields", () => {
  it("draws each field at its place; the frame round them does not take the colour of a sharp field", async () => {
    const { el, root, host } = await mount("bk-image-focus", `<bk-image-focus x="50" y="50" width="40" height="40" status="locked"></bk-image-focus>`);
    const colour = () => getComputedStyle(root.querySelector(".frame")!).color, locked = colour();
    el.fields = [{ x: 40, y: 50, width: 5, height: 10 }, { x: 60, y: 50, width: 5, height: 10, status: "locked" }];
    await el.updateComplete;
    const box = host.getBoundingClientRect(), fields = [...root.querySelectorAll(".field")], r = fields[1].getBoundingClientRect();
    expect(fields).toHaveLength(2);
    expect([r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top, r.width, r.height].map(Math.round)).toEqual([240, 100, 20, 20]);
    await vi.waitFor(() => expect(colour()).not.toBe(locked));
    expect(getComputedStyle(fields[1]).borderTopColor).toBe(locked);
    expect(getComputedStyle(fields[0]).borderTopColor).not.toBe(locked);
    expect(root.querySelector("[role=status]")!.textContent).toBe("In focus");
  });
});
