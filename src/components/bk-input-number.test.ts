import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { parseNumber, snapToStep } from "../internal/number.js";
import "./bk-input-number.js";
import type { BkInputNumber } from "./bk-input-number.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkInputNumber> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-input-number")!;
  await el.updateComplete;
  return el;
}
const input = (el: BkInputNumber) => el.shadowRoot!.querySelector<HTMLInputElement>("input")!;
const button = (el: BkInputNumber, part: "increment" | "decrement") => el.shadowRoot!.querySelector<HTMLButtonElement>(`[part=${part}]`)!;
function record(el: BkInputNumber) {
  const log: string[] = [];
  el.addEventListener("input", () => log.push(`input:${el.value}`));
  el.addEventListener("change", () => log.push(`change:${el.value}`));
  return log;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("number helpers", () => {
  it("parses numbers in the locale's format", () => {
    expect(parseNumber("1,234.5", "en")).toBe(1234.5);
    expect(parseNumber("1.234,5", "de")).toBe(1234.5);
    expect(parseNumber("1.5", "de")).toBe(1.5);
    expect(parseNumber("−3", "en")).toBe(-3);
    expect(parseNumber("12 kg", "en")).toBe(12);
    expect(parseNumber("abc", "en")).toBeNaN();
  });

  it("clamps and snaps from min, or from 0 without min", () => {
    expect(snapToStep(7, 1, 10, 3)).toBe(7);
    expect(snapToStep(8, 1, 10, 3)).toBe(7);
    expect(snapToStep(9.6, 1, 10, 3)).toBe(10);
    expect(snapToStep(0.3, -Infinity, Infinity, 0.1)).toBe(0.3);
    expect(snapToStep(11, 0, 10, 4)).toBe(8);
    expect(snapToStep(-5, 0, Infinity, 1)).toBe(0);
  });
});

describe("bk-input-number", () => {
  it("is an APG spinbutton named by its label, buttons out of the tab order", async () => {
    const el = await mount(`<bk-input-number label="Guests" value="4" min="1" max="12"></bk-input-number>`);
    const i = input(el);
    expect(i.getAttribute("role")).toBe("spinbutton");
    expect(i.getAttribute("aria-valuenow")).toBe("4");
    expect(i.getAttribute("aria-valuemin")).toBe("1");
    expect(i.getAttribute("aria-valuemax")).toBe("12");
    expect(i.labels![0].textContent).toBe("Guests");
    expect(button(el, "increment").tabIndex).toBe(-1);
    expect(button(el, "decrement").getAttribute("aria-label")).toBe("Decrease");
    expect(button(el, "increment").getAttribute("aria-label")).toBe("Increase");
  });

  it("translates the button names and takes per-instance labels", async () => {
    const el = await mount(`<bk-input-number lang="de" aria-label="Anzahl" increase-label="Einen mehr"></bk-input-number>`);
    expect(button(el, "decrement").getAttribute("aria-label")).toBe("Verringern");
    expect(button(el, "increment").getAttribute("aria-label")).toBe("Einen mehr");
  });

  it("keyboard: arrows by step, PageUp/PageDown by 10 steps, Home/End to min/max", async () => {
    const el = await mount(`<bk-input-number aria-label="n" value="5" min="0" max="50" step="2"></bk-input-number>`);
    const log = record(el);
    input(el).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(el.value).toBe("6"); // 5 + 2 snaps to the step grid from min
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(el.value).toBe("2");
    await userEvent.keyboard("{PageUp}");
    expect(el.value).toBe("22");
    await userEvent.keyboard("{PageDown}{PageDown}{PageDown}");
    expect(el.value).toBe("0");
    await userEvent.keyboard("{End}");
    expect(el.value).toBe("50");
    await userEvent.keyboard("{ArrowUp}"); // at max: no events
    await userEvent.keyboard("{Home}");
    expect(el.value).toBe("0");
    expect(log).toEqual(["input:6", "change:6", "input:4", "change:4", "input:2", "change:2", "input:22", "change:22",
      "input:2", "change:2", "input:0", "change:0", "input:50", "change:50", "input:0", "change:0"]);
    await el.updateComplete;
    expect(input(el).value).toBe("0");
  });

  it("buttons step, keep focus where it is and disable at the bounds", async () => {
    const el = await mount(`<bk-input-number aria-label="n" value="1" min="0" max="2"></bk-input-number>`);
    const log = record(el);
    await userEvent.click(button(el, "increment"));
    await el.updateComplete;
    expect(el.value).toBe("2");
    expect(button(el, "increment").disabled).toBe(true);
    expect(el.shadowRoot!.activeElement).toBeNull();
    await userEvent.click(button(el, "decrement"));
    await userEvent.click(button(el, "decrement"));
    await el.updateComplete;
    expect(el.value).toBe("0");
    expect(button(el, "decrement").disabled).toBe(true);
    expect(input(el).value).toBe("0");
    expect(log).toEqual(["input:2", "change:2", "input:1", "change:1", "input:0", "change:0"]);
  });

  it("typing fires input; the commit clamps, snaps, formats and fires change once", async () => {
    const el = await mount(`<bk-input-number aria-label="n" value="1" min="0" max="10" step="0.5"></bk-input-number>`);
    const log = record(el);
    await userEvent.fill(input(el), "3.74");
    expect(el.value).toBe("3.74");
    input(el).blur();
    await el.updateComplete;
    expect(el.value).toBe("3.5");
    expect(input(el).value).toBe("3.5");
    await userEvent.fill(input(el), "99");
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.value).toBe("10");
    expect(input(el).value).toBe("10.0");
    expect(log.filter((l) => l.startsWith("change"))).toEqual(["change:3.5", "change:10"]);
  });

  it("text that is no number goes back to the last value; it is badInput while typed", async () => {
    const el = await mount(`<bk-input-number aria-label="n" value="7"></bk-input-number>`);
    await userEvent.fill(input(el), "abc");
    await el.updateComplete;
    expect(el.validity.badInput).toBe(true);
    input(el).blur();
    await el.updateComplete;
    expect(el.value).toBe("7");
    expect(input(el).value).toBe("7");
    expect(el.validity.valid).toBe(true);
  });

  it("reads and prints the locale's format, submits the plain number", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<form lang="de"><bk-input-number name="h" step="0.01" value="0.2"></bk-input-number></form>`;
    document.body.append(host);
    await settle();
    const el = host.querySelector("bk-input-number")!;
    await el.updateComplete;
    expect(input(el).value).toBe("0,20");
    await userEvent.fill(input(el), "1,25");
    input(el).blur();
    await el.updateComplete;
    expect(el.value).toBe("1.25");
    expect(new FormData(host.querySelector("form")!).get("h")).toBe("1.25");
  });

  it("takes part in forms: required, reset to the value attribute, empty submits nothing", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<form><bk-input-number name="n" value="3"></bk-input-number><bk-input-number name="r" required></bk-input-number></form>`;
    document.body.append(host);
    await settle();
    const form = host.querySelector("form")!;
    const [el, req] = host.querySelectorAll("bk-input-number");
    await el.updateComplete;
    await req.updateComplete;
    expect(new FormData(form).get("n")).toBe("3");
    expect(new FormData(form).has("r")).toBe(false);
    expect(req.validity.valueMissing).toBe(true);
    expect(form.checkValidity()).toBe(false);
    el.value = "8";
    req.stepUp();
    await el.updateComplete;
    await req.updateComplete;
    expect(req.value).toBe("1");
    expect(form.checkValidity()).toBe(true);
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("3");
    expect(input(el).value).toBe("3");
    expect(req.value).toBe("");
  });

  it("from empty, a step starts at 0 and stays within the bounds", async () => {
    const el = await mount(`<bk-input-number aria-label="n" min="5"></bk-input-number>`);
    el.stepUp();
    expect(el.value).toBe("5");
    el.stepUp(2);
    expect(el.value).toBe("7");
    expect(el.valueAsNumber).toBe(7);
  });

  it("disabled and readonly: no steps", async () => {
    const el = await mount(`<bk-input-number aria-label="n" value="3" readonly></bk-input-number>`);
    expect(button(el, "increment").disabled).toBe(true);
    input(el).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(el.value).toBe("3");
    const d = await mount(`<bk-input-number aria-label="n" value="3" disabled></bk-input-number>`);
    expect(input(d).disabled).toBe(true);
    expect(button(d, "decrement").disabled).toBe(true);
  });

  it("percent: prints the value × 100 with the precision of the scaled step, reads typed numbers as percent", async () => {
    const el = await mount(`<bk-input-number aria-label="n" min="0" max="1" step="0.05" value="0.8"></bk-input-number>`);
    el.formatOptions = { style: "percent" };
    await el.updateComplete;
    expect(input(el).value).toBe("80%");
    input(el).focus();
    input(el).select();
    await userEvent.keyboard("35{Enter}");
    expect(el.value).toBe("0.35");
    expect(input(el).value).toBe("35%");
  });

  it("groups the thousands of an amount (a currency, a unit) for the locale, not of a plain number; reads the grouped text back", async () => {
    const el = await mount(`<bk-input-number lang="de" aria-label="n" value="4500"></bk-input-number>`);
    expect(input(el).value).toBe("4500");
    el.formatOptions = { style: "currency", currency: "EUR" };
    await el.updateComplete;
    expect(input(el).value.replace(/\s/g, " ")).toBe("4.500 €");
    input(el).focus();
    input(el).select();
    await userEvent.keyboard("12.345{Enter}");
    expect(el.value).toBe("12345");
    expect(input(el).value.replace(/\s/g, " ")).toBe("12.345 €");
    // A suffix marks an amount too.
    const withSuffix = await mount(`<bk-input-number lang="de" aria-label="m" suffix="€" value="7700"></bk-input-number>`);
    expect(input(withSuffix).value).toBe("7.700");
    el.formatOptions = { style: "currency", currency: "EUR", useGrouping: false };
    await el.updateComplete;
    expect(input(el).value.replace(/\s/g, " ")).toBe("12345 €");
  });
});


describe("bk-input-number text field extras", () => {
  it("prefix and suffix: aria-hidden text in the description, not in the value; a click focuses the field", async () => {
    const el = await mount(`<bk-input-number label="Price" prefix="€" suffix="net" value="12" name="p" hint="Per unit"></bk-input-number>`);
    const prefix = el.shadowRoot!.querySelector<HTMLElement>("[part=prefix]")!;
    const suffix = el.shadowRoot!.querySelector<HTMLElement>("[part=suffix]")!;
    expect(prefix.textContent).toBe("€");
    expect(prefix.getAttribute("aria-hidden")).toBe("true");
    expect(suffix.textContent).toBe("net");
    expect(input(el).getAttribute("aria-describedby")).toBe("prefix suffix hint");
    expect(el.value).toBe("12");
    prefix.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
    expect(el.shadowRoot!.activeElement).toBe(input(el));
  });

  it("clearable: a clear button out of the tab order empties the value, keeps focus, fires input and change", async () => {
    const el = await mount(`<bk-input-number label="Budget" clearable value="500"></bk-input-number>`);
    const log = record(el);
    input(el).focus();
    const clear = el.shadowRoot!.querySelector<HTMLButtonElement>("[part=clear-button]")!;
    expect(clear.tabIndex).toBe(-1);
    expect(clear.getAttribute("aria-label")).toBe("Clear");
    clear.click();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(input(el).value).toBe("");
    expect(log).toEqual(["input:", "change:"]);
    expect(el.shadowRoot!.activeElement).toBe(input(el));
    expect(el.shadowRoot!.querySelector("[part=clear-button]")).toBeNull();
    el.value = "3";
    el.readonly = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=clear-button]")).toBeNull();
  });
});

describe("bk-input-number: touch target", () => {
  it("a coarse pointer grows the hit area, not the box or the buttons", async () => {
    const el = await mount(`<bk-input-number label="Qty" value="1"></bk-input-number>`);
    const inc = button(el, "increment");
    const box = () => [el.getBoundingClientRect().height, inc.getBoundingClientRect().height];
    const fine = box();
    document.documentElement.style.setProperty("--bk-target-min", "44px");
    try {
      expect(box()).toEqual(fine);
      expect(getComputedStyle(inc, "::before").height).toBe("44px");
    } finally {
      document.documentElement.style.removeProperty("--bk-target-min");
    }
  });
});

describe("bk-input-number scrub", () => {
  afterEach(() => (document.body.innerHTML = ""));
  async function scrubbable() {
    const host = document.createElement("div");
    host.innerHTML = `<bk-input-number label="Width" scrub value="10" step="2"></bk-input-number>`;
    document.body.append(host);
    const el = host.querySelector("bk-input-number")! as HTMLElement & { value: string; updateComplete: Promise<boolean> };
    await el.updateComplete;
    return el;
  }
  const drag = (label: HTMLElement, ...moves: number[]) => {
    const opts = { bubbles: true, composed: true, pointerId: 1, button: 0 };
    label.dispatchEvent(new PointerEvent("pointerdown", opts));
    for (const m of moves) label.dispatchEvent(new PointerEvent("pointermove", { ...opts, movementX: m }));
    label.dispatchEvent(new PointerEvent("pointerup", opts));
  };

  it("changes the value by one step per few pixels, fires input on every step and change at the end", async () => {
    const el = await scrubbable();
    const label = el.shadowRoot!.querySelector<HTMLElement>("label.label")!;
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    drag(label, 4, 4, 4);
    expect(el.value).toBe("16");
    expect(events).toEqual(["input", "input", "input", "change"]);
    drag(label, -8);
    expect(el.value).toBe("12");
  });

  it("a click without a drag changes nothing, and a field without `scrub` ignores the drag", async () => {
    const el = await scrubbable();
    const label = el.shadowRoot!.querySelector<HTMLElement>("label.label")!;
    drag(label, 1);
    expect(el.value).toBe("10");
    el.removeAttribute("scrub");
    await el.updateComplete;
    drag(label, 20);
    expect(el.value).toBe("10");
  });
});

describe("bk-input-number fixes", () => {
  it("a scrub fires change once at the end, also when the field updates between the moves", async () => {
    const el = await mount(`<bk-input-number label="Width" scrub value="10" step="2"></bk-input-number>`);
    const label = el.shadowRoot!.querySelector<HTMLElement>("label.label")!;
    const log = record(el);
    const opts = { bubbles: true, composed: true, pointerId: 1, button: 0 };
    label.dispatchEvent(new PointerEvent("pointerdown", opts));
    for (const m of [4, 4, 4]) {
      label.dispatchEvent(new PointerEvent("pointermove", { ...opts, movementX: m }));
      await el.updateComplete;
    }
    label.dispatchEvent(new PointerEvent("pointerup", opts));
    expect(log).toEqual(["input:12", "input:14", "input:16", "change:16"]);
    // A drag back to the start value fires no change.
    log.length = 0;
    label.dispatchEvent(new PointerEvent("pointerdown", opts));
    for (const m of [4, -4]) {
      label.dispatchEvent(new PointerEvent("pointermove", { ...opts, movementX: m }));
      await el.updateComplete;
    }
    label.dispatchEvent(new PointerEvent("pointerup", opts));
    expect(log).toEqual(["input:18", "input:16"]);
  });

  it("groups the thousands of a large number in the language of the field and reads them back", async () => {
    const el = await mount(`<div lang="de"><bk-input-number value="1234567.891" step="any"></bk-input-number><bk-input-number id="year" value="2026"></bk-input-number></div>`);
    expect(input(el).value).toBe("1.234.567,891");
    expect(input(document.querySelector<BkInputNumber>("#year")!).value).toBe("2026");
    input(el).focus();
    await userEvent.keyboard("{End}2{Enter}");
    expect(el.value).toBe("1234567.8912");
    expect(input(el).value).toBe("1.234.567,8912");
  });

  it("shows the value that the app set while the user typed and restored the old number", async () => {
    const el = await mount(`<bk-input-number value="5"></bk-input-number>`);
    const log = record(el);
    input(el).focus();
    await userEvent.keyboard("{End}7{Backspace}");
    el.value = "9";
    await el.updateComplete;
    expect(input(el).value).toBe("5");
    input(el).blur();
    await el.updateComplete;
    expect(el.value).toBe("9");
    expect(input(el).value).toBe("9");
    expect(log).toEqual(["input:57", "input:5"]);
    // The editing is over: a later value shows at once.
    el.value = "12";
    await el.updateComplete;
    expect(input(el).value).toBe("12");
  });

  it("typed text that the user leaves fires change once", async () => {
    const el = await mount(`<bk-input-number value="5"></bk-input-number>`);
    const log = record(el);
    input(el).focus();
    await userEvent.keyboard("{End}7");
    input(el).blur();
    await el.updateComplete;
    expect(input(el).value).toBe("57");
    expect(log).toEqual(["input:57", "change:57"]);
  });

  it("typed text above max fires no input while the value stays at max", async () => {
    const el = await mount(`<bk-input-number value="10" min="0" max="10"></bk-input-number>`);
    const log = record(el);
    input(el).focus();
    await userEvent.keyboard("{End}0{Enter}");
    expect(el.value).toBe("10");
    expect(input(el).value).toBe("10");
    expect(log).toEqual([]);
  });
});

describe("bk-input-number label-position", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("start puts the label before the box, centred on it", async () => {
    const el = await mount(`<bk-input-number label="Count" label-position="start"></bk-input-number>`);
    await el.updateComplete;
    const label = el.shadowRoot!.querySelector("label")!;
    const range = document.createRange();
    range.selectNodeContents(label);
    const text = range.getBoundingClientRect();
    const box = el.shadowRoot!.querySelector("[part=box]")!.getBoundingClientRect();
    expect(text.right).toBeLessThanOrEqual(box.left);
    expect(Math.abs((text.top + text.bottom) / 2 - (box.top + box.bottom) / 2)).toBeLessThanOrEqual(1);
  });

  it("in a narrow cell the box keeps half of the width, and a long label wraps", async () => {
    const el = await mount(`<bk-input-number label="Horizontal position" label-position="start" value="120"></bk-input-number>`);
    el.parentElement!.style.width = "180px";
    await el.updateComplete;
    const box = el.shadowRoot!.querySelector("[part=box]")!.getBoundingClientRect();
    expect(box.width).toBeGreaterThanOrEqual(90 - 1);
    const label = el.shadowRoot!.querySelector("label")!.getBoundingClientRect();
    expect(label.right).toBeLessThanOrEqual(box.left);
  });
});

describe("bk-input-number steppers", () => {
  it("shows the buttons by default and writes no attribute", async () => {
    const el = await mount(`<bk-input-number value="5"></bk-input-number>`);
    expect(el.hasAttribute("steppers")).toBe(false);
    expect(el.steppers).toBe("auto");
    expect(button(el, "increment")).not.toBeNull();
    expect(button(el, "decrement")).not.toBeNull();
  });

  it('renders no buttons with steppers="none"; the keys still step', async () => {
    const el = await mount(`<bk-input-number steppers="none" value="5"></bk-input-number>`);
    expect(button(el, "increment")).toBeNull();
    expect(button(el, "decrement")).toBeNull();
    expect(input(el).getAttribute("role")).toBe("spinbutton");
    input(el).focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(el.value).toBe("6");
    await userEvent.keyboard("{PageDown}");
    expect(el.value).toBe("-4");
  });
});
