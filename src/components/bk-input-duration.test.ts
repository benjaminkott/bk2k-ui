import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-input-duration.js";
import { formatIsoDuration, parseIsoDuration, type BkInputDuration } from "./bk-input-duration.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkInputDuration> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-input-duration")!;
  await el.updateComplete;
  return el;
}
const seg = (el: BkInputDuration, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`.segment[data-seg="${name}"]`)!;
const focused = (el: BkInputDuration) => (el.shadowRoot!.activeElement as HTMLElement | null)?.dataset.seg;
async function press(el: BkInputDuration, keys: string) {
  await userEvent.keyboard(keys);
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("parseIsoDuration and formatIsoDuration", () => {
  it("convert between ISO 8601 durations and whole minutes", () => {
    expect(parseIsoDuration("PT1H30M")).toBe(90);
    expect(parseIsoDuration("PT90M")).toBe(90);
    expect(parseIsoDuration("P1DT2H")).toBe(26 * 60);
    expect(parseIsoDuration("PT45S")).toBe(0);
    expect(parseIsoDuration("pt2h")).toBe(120);
    expect(parseIsoDuration("P")).toBeNull();
    expect(parseIsoDuration("PT")).toBeNull();
    expect(parseIsoDuration("P1M")).toBeNull();
    expect(parseIsoDuration("01:30")).toBeNull();
    expect(formatIsoDuration(90)).toBe("PT1H30M");
    expect(formatIsoDuration(120)).toBe("PT2H");
    expect(formatIsoDuration(45)).toBe("PT45M");
    expect(formatIsoDuration(0)).toBe("PT0M");
  });
});

describe("bk-input-duration", () => {
  it("renders an hours and a minutes spinbutton with units in a labelled group", async () => {
    const el = await mount(`<bk-input-duration label="Length" locale="en-GB" value="PT90M"></bk-input-duration>`);
    const box = el.shadowRoot!.querySelector(".box")!;
    expect(box.getAttribute("role")).toBe("group");
    expect(box.getAttribute("aria-labelledby")).toBe("label");
    expect(seg(el, "hour").getAttribute("role")).toBe("spinbutton");
    expect(seg(el, "hour").getAttribute("aria-label")).toBe("Hours");
    expect(seg(el, "hour").getAttribute("aria-valuenow")).toBe("1");
    expect(seg(el, "hour").getAttribute("aria-valuetext")).toBe("1 hour");
    expect(seg(el, "minute").textContent).toBe("30");
    expect(seg(el, "minute").getAttribute("aria-valuetext")).toBe("30 minutes");
    expect([...el.shadowRoot!.querySelectorAll(".unit")].map((u) => u.textContent)).toEqual(["hr", "mins"]);
    expect(el.value).toBe("PT1H30M");
    expect(el.valueAsNumber).toBe(90 * 60000);
  });

  it("typing fills the segments and moves on; the first digit fills the other segment with 0", async () => {
    const el = await mount(`<bk-input-duration locale="en-GB" aria-label="Length"></bk-input-duration>`);
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    el.focus();
    await el.updateComplete;
    expect(focused(el)).toBe("hour");
    await press(el, "2");
    expect(el.value).toBe("PT2H");
    expect(seg(el, "minute").textContent).toBe("00");
    expect(focused(el)).toBe("hour"); // 2 may still become 2x
    await press(el, "{ArrowRight}45");
    expect(el.value).toBe("PT2H45M");
    await press(el, "{Backspace}");
    expect(el.value).toBe("PT2H");
    await press(el, "{ArrowLeft}{Backspace}");
    expect(el.value).toBe("");
    expect(changes).toEqual(["PT2H", "PT2H4M", "PT2H45M", "PT2H", ""]);
  });

  it("the minutes step by `step` and carry into the hours; the duration stops at 0 and at max", async () => {
    const el = await mount(`<bk-input-duration locale="en-GB" aria-label="Length" value="PT1H45M" step="PT15M" max="PT2H"></bk-input-duration>`);
    seg(el, "minute").focus();
    await press(el, "{ArrowUp}");
    expect(el.value).toBe("PT2H");
    await press(el, "{ArrowUp}");
    expect(el.value).toBe("PT2H");
    el.value = "PT10M";
    await el.updateComplete;
    seg(el, "minute").focus();
    await press(el, "{ArrowDown}");
    expect(el.value).toBe("PT0M");
    await press(el, "{ArrowDown}");
    expect(el.value).toBe("PT0M");
    await press(el, "{ArrowUp}{ArrowUp}");
    expect(el.value).toBe("PT30M");
  });

  it("checks required, min, max and step, and submits the ISO value", async () => {
    const el = await mount(`<form><bk-input-duration name="length" locale="en-GB" aria-label="Length" required min="PT15M" max="PT4H" step="PT15M"></bk-input-duration></form>`);
    expect(el.validity.valueMissing).toBe(true);
    el.value = "PT10M";
    await el.updateComplete;
    expect(el.validity.rangeUnderflow).toBe(true);
    expect(el.validationMessage).toBe("Enter 15 mins or more.");
    el.value = "PT5H";
    await el.updateComplete;
    expect(el.validity.rangeOverflow).toBe(true);
    expect(el.validationMessage).toBe("Enter 4 hrs or less.");
    el.value = "PT1H20M";
    await el.updateComplete;
    expect(el.validity.stepMismatch).toBe(true);
    expect(el.validationMessage).toBe("Enter a valid duration, for example 1 hr, 15 mins.");
    el.value = "PT1H30M";
    await el.updateComplete;
    expect(el.validity.valid).toBe(true);
    expect(new FormData(el.closest("form")!).get("length")).toBe("PT1H30M");
  });

  it("form reset restores the initial value", async () => {
    const el = await mount(`<form><bk-input-duration name="length" locale="en-GB" aria-label="Length" value="PT45M"></bk-input-duration></form>`);
    el.value = "PT2H";
    await el.updateComplete;
    el.closest("form")!.reset();
    await el.updateComplete;
    expect(el.value).toBe("PT45M");
  });

  it("uses the units and texts of the locale", async () => {
    const el = await mount(`<bk-input-duration locale="de-DE" aria-label="Dauer" value="PT2H5M"></bk-input-duration>`);
    expect(seg(el, "hour").getAttribute("aria-label")).toBe("Stunden");
    expect(seg(el, "hour").getAttribute("aria-valuetext")).toBe("2 Stunden");
    expect(el.shadowRoot!.querySelector(".unit")!.textContent).toBe("Std.");
  });
});
