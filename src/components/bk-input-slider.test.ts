import { afterEach, describe, expect, it, vi } from "vitest";
import { cdp, userEvent } from "vitest/browser";
import "./bk-input-slider.js";
import type { BkInputSlider } from "./bk-input-slider.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkInputSlider> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-input-slider")!;
  await el.updateComplete;
  return el;
}
const thumb = (el: BkInputSlider) => el.shadowRoot!.querySelector<HTMLElement>("[role=slider]")!;
const track = (el: BkInputSlider) => el.shadowRoot!.querySelector<HTMLElement>(".track")!;
function record(el: BkInputSlider) {
  const log: string[] = [];
  el.addEventListener("input", () => log.push(`input:${el.value}`));
  el.addEventListener("change", () => log.push(`change:${el.value}`));
  return log;
}
/** A pointer event at a fraction of the track's usable width (between the thumb centres). */
function pointer(el: BkInputSlider, type: string, fraction: number) {
  const box = track(el).getBoundingClientRect();
  const knob = el.shadowRoot!.querySelector<HTMLElement>(".knob")!.offsetWidth;
  const clientX = box.left + knob / 2 + fraction * (box.width - knob);
  const target = type === "pointerdown" ? track(el) : window;
  target.dispatchEvent(new PointerEvent(type, { pointerId: 9, button: 0, clientX, clientY: box.top + box.height / 2, bubbles: true, composed: true }));
}

/** A finger at a fraction of the track, `dy` px below its middle. */
function finger(el: BkInputSlider, type: string, fraction: number, dy = 0) {
  const box = track(el).getBoundingClientRect();
  const knob = el.shadowRoot!.querySelector<HTMLElement>(".knob")!.offsetWidth;
  const target = type === "pointerdown" ? track(el) : window;
  target.dispatchEvent(new PointerEvent(type, {
    pointerId: 9, pointerType: "touch", button: 0, bubbles: true, composed: true,
    clientX: box.left + knob / 2 + fraction * (box.width - knob), clientY: box.top + box.height / 2 + dy,
  }));
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-input-slider", () => {
  it("takes a number as text, as restored from saved state", async () => {
    const el = await mount(`<bk-input-slider aria-label="n" min="0" max="100" step="10"></bk-input-slider>`);
    for (const text of ["70", "0", "100"]) {
      (el as unknown as { value: unknown }).value = text;
      await el.updateComplete;
      expect(el.value).toBe(Number(text));
    }
  });

  it("is an APG slider named by its label", async () => {
    const el = await mount(`<bk-input-slider label="Volume" value="30" min="10" max="50"></bk-input-slider>`);
    const t = thumb(el);
    expect(t.getAttribute("aria-valuenow")).toBe("30");
    expect(t.getAttribute("aria-valuemin")).toBe("10");
    expect(t.getAttribute("aria-valuemax")).toBe("50");
    expect(t.getAttribute("aria-valuetext")).toBe("30");
    expect(el.shadowRoot!.getElementById(t.getAttribute("aria-labelledby")!)!.textContent).toBe("Volume");
    expect(t.tabIndex).toBe(0);
  });

  it("starts in the middle without a value, clamps and snaps like a native range", async () => {
    const el = await mount(`<bk-input-slider min="0" max="10" step="2"></bk-input-slider>`);
    expect(el.value).toBe(6); // middle 5 snaps to the nearest step from min (ties round up)
    el.value = 99;
    await el.updateComplete;
    expect(el.value).toBe(10);
    el.value = -4;
    await el.updateComplete;
    expect(el.value).toBe(0);
    el.value = 3.1;
    await el.updateComplete;
    expect(el.value).toBe(4);
    const decimals = await mount(`<bk-input-slider min="0.6" max="1.4" step="0.05" value="0.93"></bk-input-slider>`);
    expect(decimals.value).toBe(0.95);
  });

  it("keyboard: arrows by step, PageUp/PageDown by 10%, Home/End; each key fires input and change", async () => {
    const el = await mount(`<bk-input-slider label="Volume" value="50"></bk-input-slider>`);
    const log = record(el);
    thumb(el).focus();
    await userEvent.keyboard("{ArrowRight}{ArrowUp}");
    expect(el.value).toBe(52);
    await userEvent.keyboard("{ArrowLeft}{ArrowDown}");
    expect(el.value).toBe(50);
    await userEvent.keyboard("{PageUp}");
    expect(el.value).toBe(60);
    await userEvent.keyboard("{PageDown}{PageDown}");
    expect(el.value).toBe(40);
    await userEvent.keyboard("{End}");
    expect(el.value).toBe(100);
    await userEvent.keyboard("{ArrowRight}"); // already at the end: nothing happens
    await userEvent.keyboard("{Home}");
    expect(el.value).toBe(0);
    expect(log).toEqual(["input:51", "change:51", "input:52", "change:52", "input:51", "change:51", "input:50", "change:50",
      "input:60", "change:60", "input:50", "change:50", "input:40", "change:40", "input:100", "change:100", "input:0", "change:0"]);
    await el.updateComplete;
    expect(thumb(el).getAttribute("aria-valuenow")).toBe("0");
  });

  it("Left and Right follow the writing direction", async () => {
    const el = await mount(`<bk-input-slider dir="rtl" aria-label="Level" value="50"></bk-input-slider>`);
    thumb(el).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(el.value).toBe(51);
  });

  it("pointer: press on the track jumps there, drag fires input, release fires one change", async () => {
    const el = await mount(`<bk-input-slider aria-label="Level" value="0" class="w"></bk-input-slider>`);
    el.style.width = "300px";
    await el.updateComplete;
    const log = record(el);
    pointer(el, "pointerdown", 0.25);
    expect(el.value).toBe(25);
    expect(el.shadowRoot!.activeElement).toBe(thumb(el));
    pointer(el, "pointermove", 0.5);
    pointer(el, "pointermove", 2); // beyond the end: clamps
    expect(el.value).toBe(100);
    pointer(el, "pointerup", 1);
    expect(log).toEqual(["input:25", "input:50", "input:100", "change:100"]);
  });

  it("vertical: min at the bottom, the pointer reads the height, the writing direction does not flip the arrows", async () => {
    const el = await mount(`<bk-input-slider orientation="vertical" dir="rtl" aria-label="Level" value="50"></bk-input-slider>`);
    const t = thumb(el);
    expect(t.getAttribute("aria-orientation")).toBe("vertical");
    const box = track(el).getBoundingClientRect();
    expect(box.height).toBeGreaterThan(box.width);
    t.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(el.value).toBe(51);
    const knob = el.shadowRoot!.querySelector<HTMLElement>(".knob")!.offsetHeight;
    const at = (f: number) => box.bottom - knob / 2 - f * (box.height - knob);
    track(el).dispatchEvent(new PointerEvent("pointerdown", { pointerId: 9, button: 0, clientX: box.left + box.width / 2, clientY: at(0.75), bubbles: true, composed: true }));
    expect(el.value).toBe(75);
    window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 9, bubbles: true }));
    await el.updateComplete;
    expect(t.getBoundingClientRect().top).toBeLessThan(box.top + box.height / 2);
  });

  it("Escape during a drag restores the value from before it, without change", async () => {
    const el = await mount(`<bk-input-slider aria-label="Level" value="10"></bk-input-slider>`);
    el.style.width = "300px";
    const log = record(el);
    pointer(el, "pointerdown", 0.8);
    expect(el.value).toBe(80);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(el.value).toBe(10);
    pointer(el, "pointermove", 0.3);
    expect(el.value).toBe(10);
    expect(log).toEqual(["input:80", "input:10"]);
  });

  it("touch: a finger that scrolls the page changes no value", async () => {
    const el = await mount(`<bk-input-slider aria-label="n" min="0" max="100" value="50"></bk-input-slider>`);
    const log = record(el);
    expect(getComputedStyle(track(el)).touchAction).toBe("pan-y");
    finger(el, "pointerdown", 0.1);
    finger(el, "pointermove", 0.1, -8);
    finger(el, "pointercancel", 0.1, -8);
    // Where nothing scrolls, the browser sends no pointercancel.
    finger(el, "pointerdown", 0.1);
    finger(el, "pointermove", 0.1, -60);
    finger(el, "pointerup", 0.1, -60);
    expect(el.value).toBe(50);
    expect(log).toEqual([]);
  });

  it("touch: a tap sets the value, a move along the track drags it", async () => {
    const el = await mount(`<bk-input-slider aria-label="n" min="0" max="100" step="25" value="50"></bk-input-slider>`);
    const log = record(el);
    finger(el, "pointerdown", 0.25);
    expect(log).toEqual([]);
    finger(el, "pointerup", 0.25);
    expect(log).toEqual(["input:25", "change:25"]);
    expect(el.shadowRoot!.activeElement).toBe(thumb(el));
    log.length = 0;
    finger(el, "pointerdown", 0.25);
    finger(el, "pointermove", 0.75);
    finger(el, "pointerup", 0.75);
    expect(log).toEqual(["input:75", "change:75"]);
  });

  it("pointercancel during a drag restores the value from before it, without change", async () => {
    const el = await mount(`<bk-input-slider aria-label="n" min="0" max="100" step="25" value="50"></bk-input-slider>`);
    const log = record(el);
    finger(el, "pointerdown", 0.5);
    finger(el, "pointermove", 1);
    finger(el, "pointercancel", 1);
    expect(el.value).toBe(50);
    expect(log).toEqual(["input:100", "input:50"]);
  });

  it("vertical: a finger drags up and down, and scrolls sideways", async () => {
    const el = await mount(`<bk-input-slider aria-label="n" orientation="vertical" min="0" max="100" value="50"></bk-input-slider>`);
    expect(getComputedStyle(track(el)).touchAction).toBe("pan-x");
    const box = track(el).getBoundingClientRect();
    const at = (type: string, dx: number, dy: number) => (type === "pointerdown" ? track(el) : window).dispatchEvent(new PointerEvent(type, {
      pointerId: 9, pointerType: "touch", button: 0, bubbles: true, composed: true, clientX: box.left + box.width / 2 + dx, clientY: box.top + box.height * 0.6 + dy,
    }));
    at("pointerdown", 0, 0); at("pointermove", 40, 0); at("pointerup", 40, 0);
    expect(el.value).toBe(50);
    at("pointerdown", 0, 0); at("pointermove", 0, -30); at("pointerup", 0, -30);
    expect(el.value).toBeGreaterThan(50);
  });

  it("a real swipe up over the track scrolls the page and keeps the value", async () => {
    const el = await mount(`<div style="block-size: 200px"></div><bk-input-slider aria-label="n" min="0" max="100" value="50"></bk-input-slider><div style="block-size: 3000px"></div>`);
    const log = record(el);
    const session = cdp() as unknown as { send(method: string, params: object): Promise<unknown> };
    // The test page is a frame in the page of the runner, which can be scaled.
    const frame = window.frameElement!.getBoundingClientRect();
    const scale = frame.width / window.innerWidth;
    const box = track(el).getBoundingClientRect();
    const x = frame.left + (box.left + box.width * 0.2) * scale;
    const y = frame.top + (box.top + box.height / 2) * scale;
    const send = (type: string, dy = 0) => session.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: y + dy * scale }] });
    let pressed = 0;
    track(el).addEventListener("pointerdown", () => pressed++);
    await send("touchStart");
    for (const dy of [-10, -30, -60, -100, -140]) await send("touchMove", dy);
    await send("touchEnd");
    await expect.poll(() => window.scrollY).toBeGreaterThan(50);
    expect(pressed).toBe(1);
    expect(el.value).toBe(50);
    expect(log).toEqual([]);
    window.scrollTo(0, 0);
  });

  it("disabled: no keyboard or pointer changes, out of the tab order", async () => {
    const el = await mount(`<bk-input-slider aria-label="Level" value="10" disabled></bk-input-slider>`);
    expect(thumb(el).getAttribute("aria-disabled")).toBe("true");
    expect(thumb(el).tabIndex).toBe(-1);
    pointer(el, "pointerdown", 0.9);
    thumb(el).dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    expect(el.value).toBe(10);
  });

  it("takes part in forms: submits, resets to the value attribute", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<form><bk-input-slider name="vol" value="20"></bk-input-slider></form>`;
    document.body.append(host);
    await settle();
    const form = host.querySelector("form")!;
    const el = host.querySelector("bk-input-slider")!;
    await el.updateComplete;
    expect(new FormData(form).get("vol")).toBe("20");
    el.value = 70;
    await el.updateComplete;
    expect(new FormData(form).get("vol")).toBe("70");
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe(20);
    expect(new FormData(form).get("vol")).toBe("20");
  });

  it("show-value prints the value with Intl in the locale; it is the aria-valuetext", async () => {
    const el = await mount(`<bk-input-slider lang="de" show-value min="0" max="2" step="0.05" value="0.95"></bk-input-slider>`);
    // The first child is the value; the second is an invisible copy of the widest value, which keeps the width.
    const out = el.shadowRoot!.querySelector("[part=value] > span")!;
    expect(out.textContent).toBe("0,95");
    expect(thumb(el).getAttribute("aria-valuetext")).toBe("0,95");
    el.formatOptions = { style: "percent" };
    await el.updateComplete;
    expect(out.textContent).toMatch(/^95\s%$/);
  });

  it("empty start/end slots take no space", async () => {
    const el = await mount(`<bk-input-slider aria-label="x"><span slot="end">max</span></bk-input-slider>`);
    await settle();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=start]")!.hidden).toBe(true);
    expect(el.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=end]")!.hidden).toBe(false);
  });

  describe("editable", () => {
    const field = (el: BkInputSlider) => el.shadowRoot!.querySelector<HTMLElement & { value: string; updateComplete: Promise<boolean> }>("bk-input-number")!;
    const input = (el: BkInputSlider) => field(el).shadowRoot!.querySelector("input")!;
    async function type(el: BkInputSlider, text: string) {
      input(el).focus();
      input(el).select();
      await userEvent.keyboard(text);
    }

    it("puts a number field after the track that takes min, max, step, size and the label as name", async () => {
      const el = await mount(`<bk-input-slider editable show-value label="Wall" size="sm" min="0.4" max="4" step="0.2" value="1.2"></bk-input-slider>`);
      const f = field(el) as ReturnType<typeof field> & { min: number; max: number; step: string };
      await f.updateComplete;
      expect(f.min).toBe(0.4);
      expect(f.max).toBe(4);
      expect(f.step).toBe("0.2");
      expect(f.getAttribute("size")).toBe("sm");
      expect(input(el).getAttribute("aria-label")).toBe("Wall");
      expect(input(el).value).toBe("1.2");
      expect(el.shadowRoot!.querySelector("[part=value]")).toBeNull(); // the field replaces the printed value
      expect(el.shadowRoot!.querySelector(".track")!.nextElementSibling!.nextElementSibling).toBe(f); // track, end slot, field
      el.inputPosition = "start";
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector(".row")!.firstElementChild).toBe(field(el));
    });

    it("the hint describes the field (aria-description: describedby cannot cross the shadow root)", async () => {
      const el = await mount(`<bk-input-slider editable label="Wall" hint="In metres" value="2"></bk-input-slider>`);
      await field(el).updateComplete;
      expect(input(el).getAttribute("aria-description")).toBe("In metres");
      el.hint = "";
      await el.updateComplete;
      await field(el).updateComplete;
      expect(input(el).hasAttribute("aria-description")).toBe(false);
    });

    it("dragging and keys update the field", async () => {
      const el = await mount(`<bk-input-slider editable aria-label="Level" value="10"></bk-input-slider>`);
      thumb(el).focus();
      await userEvent.keyboard("{ArrowRight}");
      await el.updateComplete;
      await field(el).updateComplete;
      expect(field(el).value).toBe("11");
      expect(input(el).value).toBe("11");
    });

    it("typing moves the thumb; the commit clamps and snaps; one input/change per step, none from the field", async () => {
      const el = await mount(`<bk-input-slider editable label="Wall" min="0" max="10" step="0.5" value="2"></bk-input-slider>`);
      const log = record(el);
      const outer: string[] = [];
      const listen = (e: Event) => outer.push(`${e.type}:${(e.target as Element).localName}`);
      document.addEventListener("input", listen);
      document.addEventListener("change", listen);
      await type(el, "3");
      expect(el.value).toBe(3);
      await el.updateComplete;
      expect(thumb(el).getAttribute("aria-valuenow")).toBe("3");
      await userEvent.keyboard("{Enter}");
      expect(log).toEqual(["input:3", "change:3"]);
      await type(el, "12.3");
      expect(el.value).toBe(10); // the thumb stays on the track while typing
      await userEvent.keyboard("{Enter}");
      await field(el).updateComplete;
      expect(input(el).value).toBe("10.0"); // committed: clamped, printed with the precision of step
      await type(el, "4.3");
      input(el).blur();
      await field(el).updateComplete;
      expect(el.value).toBe(4.5);
      expect(input(el).value).toBe("4.5"); // committed: snapped
      await type(el, "x");
      input(el).blur();
      expect(el.value).toBe(4.5); // no number: nothing changes
      // Every event outside comes from the slider, each once.
      expect(outer.every((e) => e.endsWith(":bk-input-slider"))).toBe(true);
      expect(outer.filter((e) => e.startsWith("change"))).toHaveLength(log.filter((e) => e.startsWith("change")).length);
      expect(log.filter((e) => e.startsWith("change"))).toEqual(["change:3", "change:10", "change:4.5"]);
      document.removeEventListener("input", listen);
      document.removeEventListener("change", listen);
    });

    it("stepping in the field fires one input and one change on the slider", async () => {
      const el = await mount(`<bk-input-slider editable aria-label="Level" value="10"></bk-input-slider>`);
      const log = record(el);
      input(el).focus();
      await userEvent.keyboard("{ArrowUp}");
      expect(log).toEqual(["input:11", "change:11"]);
    });

    it("stays one form value; disabled disables the field", async () => {
      const host = document.createElement("div");
      host.innerHTML = `<form><bk-input-slider editable name="vol" value="20"></bk-input-slider></form>`;
      document.body.append(host);
      await settle();
      const form = host.querySelector("form")!;
      const el = host.querySelector("bk-input-slider")!;
      await el.updateComplete;
      expect([...new FormData(form).keys()]).toEqual(["vol"]);
      el.disabled = true;
      await el.updateComplete;
      await field(el).updateComplete;
      expect(input(el).disabled).toBe(true);
    });
  });
});

describe("marks", () => {
  afterEach(() => { document.body.innerHTML = ""; });

  it("`marks` ticks every step and labels the values", async () => {
    const el = await mount(`<bk-input-slider min="0" max="4" step="1" value="2" marks></bk-input-slider>`);
    expect(el.marks).toBe(true);
    expect(el.shadowRoot!.querySelectorAll(".tick")).toHaveLength(5);
    expect([...el.shadowRoot!.querySelectorAll(".mark-label")].map((m) => m.textContent)).toEqual(["0", "1", "2", "3", "4"]);
    expect(el.shadowRoot!.querySelector(".marks")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("takes an array with labels, and puts the labels under the track", async () => {
    const el = await mount(`<bk-input-slider value="50"></bk-input-slider>`);
    el.marks = [{ value: 0, label: "Low" }, { value: 100, label: "High" }, { value: 500 }];
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".tick")).toHaveLength(2);
    const labels = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".mark-label")];
    expect(labels.map((m) => m.textContent)).toEqual(["Low", "High"]);
    expect(labels[0].getBoundingClientRect().top).toBeGreaterThan(thumb(el).getBoundingClientRect().bottom - 8);
    expect(labels[0].getBoundingClientRect().left).toBeLessThan(labels[1].getBoundingClientRect().left);
  });

  it("reads JSON from the attribute", async () => {
    const el = await mount(`<bk-input-slider marks='[{"value":0,"label":"A"},{"value":100,"label":"B"}]'></bk-input-slider>`);
    expect([...el.shadowRoot!.querySelectorAll(".mark-label")].map((m) => m.textContent)).toEqual(["A", "B"]);
  });
  it("origin: the fill runs from the origin to the value, to either side", async () => {
    const host = document.createElement("div");
    host.style.width = "300px";
    host.innerHTML = `<bk-input-slider label="Warmth" min="-100" max="100" value="50" origin="0"></bk-input-slider>`;
    document.body.append(host);
    const el = host.querySelector("bk-input-slider")!;
    await el.updateComplete;
    const fill = () => el.shadowRoot!.querySelector<HTMLElement>("[part=fill]")!.getBoundingClientRect();
    const rail = el.shadowRoot!.querySelector<HTMLElement>(".rail")!.getBoundingClientRect();
    const mid = rail.left + rail.width / 2;
    expect(fill().left).toBeCloseTo(mid, 0);
    expect(fill().right).toBeGreaterThan(mid + 10);
    el.value = -50;
    await el.updateComplete;
    expect(fill().right).toBeCloseTo(mid, 0);
    expect(fill().left).toBeLessThan(mid - 10);
  });
});

describe("units", () => {
  it("formatOptions gives the unit to the value, to aria-valuetext and to the number field of editable; minimumFractionDigits 0 drops the zeros", async () => {
    const el = await mount(`<bk-input-slider label="Rotation" editable min="0" max="360" step="0.1" value="90"></bk-input-slider>`);
    el.formatOptions = { style: "unit", unit: "degree", unitDisplay: "narrow", minimumFractionDigits: 0 };
    await el.updateComplete;
    const field = el.shadowRoot!.querySelector<HTMLElement & { valueText: string; updateComplete: Promise<unknown> }>("bk-input-number")!;
    await field.updateComplete;
    expect(field.valueText).toBe("90°");
    expect(el.shadowRoot!.querySelector("[role=slider]")!.getAttribute("aria-valuetext")).toBe("90°");
  });

  it("the value bubble is in the top layer, above the knob: no container cuts it; it ends with the focus", async () => {
    document.body.insertAdjacentHTML("beforeend", `<div id="cut" style="margin:80px;block-size:32px;overflow:hidden;contain:paint"><bk-input-slider aria-label="Size" value="50"></bk-input-slider></div>`);
    const el = document.querySelector<BkInputSlider>("#cut > bk-input-slider")!;
    await el.updateComplete;
    const bubble = el.shadowRoot!.querySelector<HTMLElement>("[part=bubble]")!, knob = el.shadowRoot!.querySelector(".knob")!;
    expect(bubble.matches(":popover-open")).toBe(false);
    await userEvent.keyboard("{Tab}");
    expect(bubble.matches(":popover-open")).toBe(true);
    const b = bubble.getBoundingClientRect(), k = knob.getBoundingClientRect();
    expect(b.bottom).toBeLessThanOrEqual(k.top);
    expect(Math.abs(b.left + b.width / 2 - k.left - k.width / 2)).toBeLessThan(1.5);
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await vi.waitFor(() => expect(bubble.matches(":popover-open")).toBe(false));
    el.parentElement!.remove();
  });

  it("`reference` marks the start value, and the button or a double click goes back to it", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-input-slider aria-label="Exposure" min="-3" max="3" step="0.5" reference="0" value="0"></bk-input-slider>`;
    document.body.append(host);
    const el = host.querySelector("bk-input-slider") as BkInputSlider, log: string[] = [];
    await el.updateComplete;
    for (const type of ["input", "change"]) el.addEventListener(type, () => log.push(type));
    const reset = () => el.shadowRoot!.querySelector<HTMLButtonElement>("[part=reset]")!, track = el.shadowRoot!.querySelector("[part=track]")!;
    expect(getComputedStyle(reset()).visibility).toBe("hidden");
    expect(el.matches(":state(differs)")).toBe(false);
    const width = track.getBoundingClientRect().width;
    const mark = el.shadowRoot!.querySelector("[part=reference]")!.getBoundingClientRect(), knob = el.shadowRoot!.querySelector(".knob")!.getBoundingClientRect();
    expect(Math.abs(mark.left + mark.width / 2 - knob.left - knob.width / 2)).toBeLessThanOrEqual(1);
    el.value = 1.5;
    await el.updateComplete;
    expect(el.matches(":state(differs)")).toBe(true);
    expect(track.getBoundingClientRect().width).toBe(width);
    expect(reset().getAttribute("aria-label")).toBe("Reset to 0.0");
    await userEvent.click(reset());
    await el.updateComplete;
    expect(el.value).toBe(0);
    expect(log).toEqual(["input", "change"]);
    expect(el.shadowRoot!.activeElement?.id).toBe("thumb");
    el.value = 2;
    await el.updateComplete;
    await userEvent.dblClick(el.shadowRoot!.querySelector(".thumb")!);
    expect(el.value).toBe(0);
    host.remove();
  });
});

describe("the button of `reference`", () => {
  const rect = (el: BkInputSlider, sel: string) => el.shadowRoot!.querySelector(sel)!.getBoundingClientRect();

  it("is at the end of the label, and the track keeps the full length; the label row does not get higher", async () => {
    const plain = await mount(`<bk-input-slider label="Exposure" value="40"></bk-input-slider>`);
    const size = rect(plain, ".track").width, high = plain.getBoundingClientRect().height;
    const el = await mount(`<bk-input-slider label="Exposure" value="40" reference="10"></bk-input-slider>`);
    expect(rect(el, ".track").width).toBe(size);
    expect(el.getBoundingClientRect().height).toBe(high);
    expect(rect(el, "[part=reset]").right).toBe(rect(el, ".label-row").right);
    expect(rect(el, "[part=reset]").bottom).toBeLessThanOrEqual(rect(el, ".thumb").top + 2);
  });

  it("with label-position=\"start\" the label, the button and the track are on one line in every size", async () => {
    for (const size of ["sm", "md", "lg"]) {
      const el = await mount(`<bk-input-slider label="Exposure" label-position="start" size="${size}" value="40" reference="10"></bk-input-slider>`);
      const middle = (r: DOMRect) => r.top + r.height / 2, line = middle(rect(el, ".track"));
      const range = document.createRange();
      range.selectNodeContents(el.shadowRoot!.querySelector(".label")!);
      expect(rect(el, "[part=reset]").right).toBeLessThanOrEqual(rect(el, ".track").left);
      expect(Math.abs(middle(rect(el, "[part=reset]")) - line)).toBeLessThanOrEqual(1);
      expect(Math.abs(middle(range.getBoundingClientRect()) - line)).toBeLessThanOrEqual(1);
      expect(el.getBoundingClientRect().height).toBe(rect(el, ".row").height);
    }
  });

  it("without a visible label it is at the end of the track", async () => {
    const el = await mount(`<bk-input-slider aria-label="Exposure" value="40" reference="10"></bk-input-slider>`);
    expect(rect(el, "[part=reset]").left).toBeGreaterThanOrEqual(rect(el, ".track").right);
  });
});
