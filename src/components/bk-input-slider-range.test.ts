import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-input-slider-range.js";
import type { BkInputSliderRange } from "./bk-input-slider-range.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkInputSliderRange> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-input-slider-range")!;
  await el.updateComplete;
  return el;
}
const thumbs = (el: BkInputSliderRange) => [...el.shadowRoot!.querySelectorAll<HTMLElement>("[role=slider]")];
const track = (el: BkInputSliderRange) => el.shadowRoot!.querySelector<HTMLElement>(".track")!;
type Field = HTMLElement & { value: string; updateComplete: Promise<boolean> };
const fields = (el: BkInputSliderRange) => [...el.shadowRoot!.querySelectorAll<Field>("bk-input-number")];
const inputOf = (f: Field) => f.shadowRoot!.querySelector("input")!;
function record(el: BkInputSliderRange) {
  const log: string[] = [];
  el.addEventListener("input", () => log.push(`input:${el.startValue}-${el.endValue}`));
  el.addEventListener("change", () => log.push(`change:${el.startValue}-${el.endValue}`));
  return log;
}
/** A pointer event at a fraction of the track's usable width (between the thumb centres). */
function pointer(el: BkInputSliderRange, type: string, fraction: number) {
  const box = track(el).getBoundingClientRect();
  const knob = el.shadowRoot!.querySelector<HTMLElement>(".knob")!.offsetWidth;
  const clientX = box.left + knob / 2 + fraction * (box.width - knob);
  const target = type === "pointerdown" ? track(el) : window;
  target.dispatchEvent(new PointerEvent(type, { pointerId: 9, button: 0, clientX, clientY: box.top + box.height / 2, bubbles: true, composed: true }));
}

/** A finger at a fraction of the track, `dy` px below its middle. */
function finger(el: BkInputSliderRange, type: string, fraction: number, dy = 0) {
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

describe("bk-input-slider-range", () => {
  it("is an APG multi-thumb slider: each thumb named, its limits at the other thumb", async () => {
    const el = await mount(`<bk-input-slider-range label="Price" start-value="20" end-value="70" min-gap="5"></bk-input-slider-range>`);
    const [a, b] = thumbs(el);
    expect(a.getAttribute("aria-valuenow")).toBe("20");
    expect(a.getAttribute("aria-valuemin")).toBe("0");
    expect(a.getAttribute("aria-valuemax")).toBe("65");
    expect(b.getAttribute("aria-valuenow")).toBe("70");
    expect(b.getAttribute("aria-valuemin")).toBe("25");
    expect(b.getAttribute("aria-valuemax")).toBe("100");
    const name = (t: HTMLElement) => t.getAttribute("aria-labelledby")!.split(" ").map((id) => el.shadowRoot!.getElementById(id)!.textContent).join(" ");
    expect(name(a)).toBe("Price Minimum");
    expect(name(b)).toBe("Price Maximum");
    const unlabelled = await mount(`<bk-input-slider-range aria-label="Year" lang="de" start-label="Von"></bk-input-slider-range>`);
    expect(thumbs(unlabelled).map((t) => t.getAttribute("aria-label"))).toEqual(["Year Von", "Year Maximum"]);
  });

  it("defaults to the full range; clamps, snaps and keeps min-gap for set values", async () => {
    const el = await mount(`<bk-input-slider-range min="0" max="10" step="2" min-gap="2"></bk-input-slider-range>`);
    expect([el.startValue, el.endValue]).toEqual([0, 10]);
    el.startValue = 9.5; // beyond end - gap: the set value gives way
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual([8, 10]);
    el.endValue = 3; // below start + gap: the start gives way
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual([2, 4]);
    el.endValue = 99;
    el.startValue = -5;
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual([0, 10]);
  });

  it("keyboard per thumb: steps, pages, Home/End stop at the other thumb; thumbs never cross", async () => {
    const el = await mount(`<bk-input-slider-range aria-label="R" start-value="40" end-value="60" min-gap="10"></bk-input-slider-range>`);
    const log = record(el);
    const [a, b] = thumbs(el);
    a.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowUp}");
    expect(el.startValue).toBe(42);
    await userEvent.keyboard("{End}");
    expect(el.startValue).toBe(50);
    await userEvent.keyboard("{ArrowRight}"); // at the end thumb minus the gap: nothing happens
    expect(el.startValue).toBe(50);
    await userEvent.keyboard("{PageDown}{Home}");
    expect(el.startValue).toBe(0);
    b.focus();
    await userEvent.keyboard("{Home}");
    expect(el.endValue).toBe(10);
    await userEvent.keyboard("{End}");
    expect(el.endValue).toBe(100);
    expect(log).toEqual(["input:41-60", "change:41-60", "input:42-60", "change:42-60", "input:50-60", "change:50-60",
      "input:40-60", "change:40-60", "input:0-60", "change:0-60", "input:0-10", "change:0-10", "input:0-100", "change:0-100"]);
  });

  it("pointer: the nearest thumb jumps and drags, clamped at the other thumb; one change on release", async () => {
    const el = await mount(`<bk-input-slider-range aria-label="R" start-value="20" end-value="80"></bk-input-slider-range>`);
    el.style.width = "400px";
    await el.updateComplete;
    const log = record(el);
    pointer(el, "pointerdown", 0.7);
    expect([el.startValue, el.endValue]).toEqual([20, 70]);
    expect(el.shadowRoot!.activeElement).toBe(thumbs(el)[1]);
    pointer(el, "pointermove", 0.1); // past the start thumb: stops there
    expect([el.startValue, el.endValue]).toEqual([20, 20]);
    pointer(el, "pointerup", 0.1);
    expect(log).toEqual(["input:20-70", "input:20-20", "change:20-20"]);
    // Both thumbs on one point: the first move picks the thumb in its direction.
    pointer(el, "pointerdown", 0.2);
    expect([el.startValue, el.endValue]).toEqual([20, 20]);
    pointer(el, "pointermove", 0.05);
    expect([el.startValue, el.endValue]).toEqual([5, 20]);
    expect(el.shadowRoot!.activeElement).toBe(thumbs(el)[0]);
    pointer(el, "pointerup", 0.05);
    pointer(el, "pointerdown", 0.9); // nearer to the end thumb
    expect([el.startValue, el.endValue]).toEqual([5, 90]);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); // restores
    expect([el.startValue, el.endValue]).toEqual([5, 20]);
  });

  it("touch: a scroll changes no value, a tap moves the nearest thumb, pointercancel restores both", async () => {
    const el = await mount(`<bk-input-slider-range min="0" max="100" step="10" start-value="20" end-value="80"></bk-input-slider-range>`);
    const log: string[] = [];
    for (const type of ["input", "change"]) el.addEventListener(type, () => log.push(`${type}:${el.startValue}-${el.endValue}`));
    finger(el, "pointerdown", 0.6);
    finger(el, "pointermove", 0.6, -8);
    finger(el, "pointercancel", 0.6, -8);
    expect(log).toEqual([]);
    finger(el, "pointerdown", 0.7);
    finger(el, "pointerup", 0.7);
    expect(log).toEqual(["input:20-70", "change:20-70"]);
    log.length = 0;
    finger(el, "pointerdown", 0.7);
    finger(el, "pointermove", 0.9);
    finger(el, "pointercancel", 0.9);
    expect(log).toEqual(["input:20-90", "input:20-70"]);
  });

  it("submits two entries under its name, resets to the attributes, restores state", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<form><bk-input-slider-range name="price" start-value="10" end-value="90"></bk-input-slider-range></form>`;
    document.body.append(host);
    await settle();
    const form = host.querySelector("form")!;
    const el = host.querySelector("bk-input-slider-range")!;
    await el.updateComplete;
    expect(new FormData(form).getAll("price")).toEqual(["10", "90"]);
    el.startValue = 30;
    el.endValue = 40;
    await el.updateComplete;
    expect(new FormData(form).getAll("price")).toEqual(["30", "40"]);
    form.reset();
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual([10, 90]);
    el.formStateRestoreCallback("25 75");
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual([25, 75]);
  });

  it("a disabled fieldset disables it", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<form><fieldset disabled><bk-input-slider-range aria-label="R" editable start-value="10" end-value="90"></bk-input-slider-range></fieldset></form>`;
    document.body.append(host);
    await settle();
    const el = host.querySelector("bk-input-slider-range")!;
    await el.updateComplete;
    expect(thumbs(el).map((t) => t.getAttribute("aria-disabled"))).toEqual(["true", "true"]);
    pointer(el, "pointerdown", 0.5);
    expect([el.startValue, el.endValue]).toEqual([10, 90]);
    await fields(el)[0].updateComplete;
    expect(inputOf(fields(el)[0]).disabled).toBe(true);
  });

  it("show-value prints the range with Intl in the locale", async () => {
    const el = await mount(`<bk-input-slider-range lang="de" show-value min="0" max="1000" step="50" start-value="100" end-value="1500"></bk-input-slider-range>`);
    const out = el.shadowRoot!.querySelector("[part=value] > span")!;
    expect(out.textContent).toMatch(/^100\s?–\s?1\.000$/);
    el.formatOptions = { style: "currency", currency: "EUR", maximumFractionDigits: 0 };
    await el.updateComplete;
    expect(out.textContent).toMatch(/^100\s?–\s?1\.000\s€$/);
    expect(thumbs(el)[1].getAttribute("aria-valuetext")).toMatch(/^1\.000\s€$/);
  });

  it("show-value keeps its width, so the track does not jump when the value gets longer", async () => {
    const el = await mount(`<bk-input-slider-range aria-label="Price" show-value min="0" max="100" step="10" start-value="20" end-value="90"></bk-input-slider-range>`);
    const rail = () => el.shadowRoot!.querySelector(".rail")!.getBoundingClientRect().width;
    const before = rail();
    el.endValue = 100;
    await el.updateComplete;
    expect(rail()).toBe(before);
  });

  describe("editable", () => {
    it("a field for the start before the track and one for the end after it, named and limited like the thumbs", async () => {
      const el = await mount(`<bk-input-slider-range editable show-value label="Price" start-value="20" end-value="80" min-gap="5"></bk-input-slider-range>`);
      const [a, b] = fields(el) as (Field & { min: number; max: number })[];
      await a.updateComplete;
      const row = el.shadowRoot!.querySelector(".row")!;
      expect(row.firstElementChild).toBe(a);
      expect(el.shadowRoot!.querySelector(".track")!.nextElementSibling!.nextElementSibling).toBe(b);
      expect(inputOf(a).getAttribute("aria-label")).toBe("Price Minimum");
      expect(inputOf(b).getAttribute("aria-label")).toBe("Price Maximum");
      expect([a.min, a.max, b.min, b.max]).toEqual([0, 75, 25, 100]);
      expect(el.shadowRoot!.querySelector("[part=value]")).toBeNull();
    });

    it("the hint describes both fields (aria-description: describedby cannot cross the shadow root)", async () => {
      const el = await mount(`<bk-input-slider-range editable label="Price" hint="Per night" start-value="20" end-value="80"></bk-input-slider-range>`);
      for (const f of fields(el)) await f.updateComplete;
      expect(fields(el).map((f) => inputOf(f).getAttribute("aria-description"))).toEqual(["Per night", "Per night"]);
      el.hint = "Per week";
      await el.updateComplete;
      for (const f of fields(el)) await f.updateComplete;
      expect(fields(el).map((f) => inputOf(f).getAttribute("aria-description"))).toEqual(["Per week", "Per week"]);
    });

    it("syncs both ways; commits clamp at the other thumb; events come once, from the range slider", async () => {
      const el = await mount(`<bk-input-slider-range editable aria-label="R" start-value="20" end-value="80" min-gap="10"></bk-input-slider-range>`);
      const log = record(el);
      const outer: string[] = [];
      const listen = (e: Event) => outer.push(`${e.type}:${(e.target as Element).localName}`);
      document.addEventListener("input", listen);
      document.addEventListener("change", listen);
      const [a, b] = fields(el);
      // thumb → field
      thumbs(el)[1].focus();
      await userEvent.keyboard("{ArrowLeft}");
      await el.updateComplete;
      await b.updateComplete;
      expect(inputOf(b).value).toBe("79");
      // field → thumb
      inputOf(a).focus();
      inputOf(a).select();
      await userEvent.keyboard("35");
      expect(el.startValue).toBe(35);
      await userEvent.keyboard("{Enter}");
      // beyond the end thumb: clamped at end − gap on commit
      inputOf(a).select();
      await userEvent.keyboard("95");
      expect(el.startValue).toBe(69);
      inputOf(a).blur();
      await a.updateComplete;
      expect(inputOf(a).value).toBe("69");
      expect([el.startValue, el.endValue]).toEqual([69, 79]);
      expect(log.filter((e) => e.startsWith("change"))).toEqual(["change:20-79", "change:35-79", "change:69-79"]);
      expect(outer.every((e) => e.endsWith(":bk-input-slider-range"))).toBe(true);
      expect(outer.length).toBe(log.length);
      document.removeEventListener("input", listen);
      document.removeEventListener("change", listen);
    });
  });
});

describe("marks", () => {
  it("shows ticks and labels like the single slider", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-input-slider-range min="0" max="100" step="50" start-value="0" end-value="100" marks></bk-input-slider-range>`;
    document.body.append(host);
    const el = host.querySelector("bk-input-slider-range")!;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".tick")).toHaveLength(3);
    expect([...el.shadowRoot!.querySelectorAll(".mark-label")].map((m) => m.textContent)).toEqual(["0", "50", "100"]);
    host.remove();
  });
});
