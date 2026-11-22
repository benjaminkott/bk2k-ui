import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-time-field.js";
import type { BkTimeField } from "./bk-time-field.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement = BkTimeField>(markup: string, sel = "bk-time-field"): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.querySelector(sel) as T;
}
const segs = (el: BkTimeField) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".segment")];
const seg = (el: BkTimeField, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`.segment[data-seg="${name}"]`)!;
const focused = (el: BkTimeField) => (el.shadowRoot!.activeElement as HTMLElement | null)?.dataset.seg;
async function press(el: BkTimeField, keys: string) {
  await userEvent.keyboard(keys);
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-time-field", () => {
  it("renders spinbutton segments in a labelled group (24 h in en-GB)", async () => {
    const el = await mount(`<bk-time-field label="Start" locale="en-GB" value="09:05"></bk-time-field>`);
    const box = el.shadowRoot!.querySelector(".box")!;
    expect(box.getAttribute("role")).toBe("group");
    expect(box.getAttribute("aria-labelledby")).toBe("label");
    expect(segs(el).map((s) => s.dataset.seg)).toEqual(["hour", "minute"]);
    expect(seg(el, "hour").getAttribute("role")).toBe("spinbutton");
    expect(seg(el, "hour").getAttribute("aria-label")).toBe("Hours");
    expect(seg(el, "hour").getAttribute("aria-valuenow")).toBe("9");
    expect(seg(el, "hour").getAttribute("aria-valuemax")).toBe("23");
    expect(seg(el, "minute").textContent).toBe("05");
    expect(el.value).toBe("09:05");
    expect(el.valueAsNumber).toBe((9 * 60 + 5) * 60000);
  });

  it("typing digits fills segments and advances; Backspace clears", async () => {
    const el = await mount(`<bk-time-field locale="en-GB" aria-label="Time"></bk-time-field>`);
    const events: string[] = [];
    el.addEventListener("change", () => events.push(`change:${el.value}`));
    el.focus();
    await el.updateComplete;
    expect(focused(el)).toBe("hour");
    await press(el, "1");
    expect(focused(el)).toBe("hour"); // 1 may still become 1x
    await press(el, "4");
    expect(focused(el)).toBe("minute");
    await press(el, "7"); // no minute 7x: done
    expect(el.value).toBe("14:07");
    await press(el, "{Backspace}");
    expect(el.value).toBe("");
    expect(el.validity.badInput).toBe(true);
    await press(el, "{Backspace}"); // empty: back to the hours
    expect(focused(el)).toBe("hour");
    await press(el, "9");
    expect(focused(el)).toBe("minute");
    await press(el, "30");
    expect(el.value).toBe("09:30");
    expect(events).toEqual(["change:14:07", "change:", "change:09:03", "change:09:30"]);
    seg(el, "hour").focus();
    await press(el, ":");
    expect(focused(el)).toBe("minute");
  });

  it("arrows step and wrap, Home/End, Left/Right move between segments; step 900 steps minutes by 15", async () => {
    const el = await mount(`<bk-time-field locale="en-GB" step="900" value="23:50"></bk-time-field>`);
    seg(el, "hour").focus();
    await press(el, "{ArrowUp}");
    expect(el.value).toBe("00:50"); // wraps, no carry
    await press(el, "{ArrowRight}{ArrowUp}");
    expect(el.value).toBe("00:00"); // 50 → next quarter (60 wraps to 0)
    await press(el, "{ArrowDown}");
    expect(el.value).toBe("00:45");
    await press(el, "{Home}");
    expect(el.value).toBe("00:00");
    await press(el, "{ArrowLeft}{End}");
    expect(el.value).toBe("23:00");
    expect(el.validity.valid).toBe(true);
  });

  it("12-hour locales get an AM/PM segment; the value stays 24-hour", async () => {
    const el = await mount(`<bk-time-field locale="en-US" value="14:30"></bk-time-field>`);
    expect(segs(el).map((s) => s.dataset.seg)).toEqual(["hour", "minute", "dayPeriod"]);
    expect(seg(el, "hour").textContent).toBe("02");
    expect(seg(el, "dayPeriod").textContent).toBe("PM");
    seg(el, "dayPeriod").focus();
    await press(el, "{ArrowUp}");
    expect(el.value).toBe("02:30");
    await press(el, "p");
    expect(el.value).toBe("14:30");
    seg(el, "hour").focus();
    await press(el, "12");
    expect(el.value).toBe("12:30");
    seg(el, "hour").focus();
    await press(el, "0"); // 0 alone is no 12-hour hour: wait for the second digit
    expect(focused(el)).toBe("hour");
    await press(el, "7");
    expect(el.value).toBe("19:30");
    const h23 = await mount(`<bk-time-field locale="en-US" hour-cycle="h23" value="14:30"></bk-time-field>`);
    expect(segs(h23).map((s) => s.dataset.seg)).toEqual(["hour", "minute"]);
    const ko = await mount(`<bk-time-field locale="ko-KR" value="14:30"></bk-time-field>`);
    expect(segs(ko).map((s) => s.dataset.seg)).toEqual(["dayPeriod", "hour", "minute"]);
  });

  it("a step below a minute shows the seconds", async () => {
    const el = await mount(`<bk-time-field locale="de-DE" step="1" value="10:00:30"></bk-time-field>`);
    expect(segs(el).map((s) => s.dataset.seg)).toEqual(["hour", "minute", "second"]);
    expect(seg(el, "second").getAttribute("aria-label")).toBe("Sekunden");
    seg(el, "second").focus();
    await press(el, "{ArrowDown}");
    expect(el.value).toBe("10:00:29");
  });

  it("validates required, min/max (also over midnight) and step; form value, reset and restore", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-time-field name="t" locale="en-GB" required min="08:00" max="18:00" value="09:00"></bk-time-field></form>`, "form");
    const el = form.querySelector("bk-time-field")!;
    expect(new FormData(form).get("t")).toBe("09:00");
    el.value = "07:59";
    await el.updateComplete;
    expect(el.validity.rangeUnderflow).toBe(true);
    expect(el.validationMessage).toBe("Please choose 08:00 or later.");
    el.value = "18:30";
    await el.updateComplete;
    expect(el.validity.rangeOverflow).toBe(true);
    el.min = "22:00";
    el.max = "06:00";
    el.value = "23:30";
    await el.updateComplete;
    expect(el.validity.valid).toBe(true);
    el.value = "12:00";
    await el.updateComplete;
    expect(el.validity.rangeUnderflow && el.validity.rangeOverflow).toBe(true);
    el.min = undefined;
    el.max = undefined;
    el.step = 1800;
    el.value = "12:10";
    await el.updateComplete;
    expect(el.validity.stepMismatch).toBe(true);
    expect(el.validationMessage).toBe("Please choose a valid time, e.g. 12:00.");
    el.value = "";
    await el.updateComplete;
    expect(el.validity.valueMissing).toBe(true);
    expect(new FormData(form).has("t")).toBe(false);
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("09:00");
    (el as unknown as { formStateRestoreCallback(s: string): void }).formStateRestoreCallback("11:15");
    await el.updateComplete;
    expect(el.value).toBe("11:15");
  });

  it("disabled and read-only: no editing; disabled takes no focus", async () => {
    const ro = await mount(`<bk-time-field readonly locale="en-GB" value="09:00"></bk-time-field>`);
    seg(ro, "hour").focus();
    await press(ro, "{ArrowUp}5");
    expect(ro.value).toBe("09:00");
    const off = await mount(`<fieldset disabled><bk-time-field locale="en-GB" value="09:00"></bk-time-field></fieldset>`);
    await off.updateComplete;
    expect(segs(off).every((s) => s.tabIndex === -1)).toBe(true);
  });

  it("touch keyboards: text from beforeinput fills the segment and never changes the DOM", async () => {
    const el = await mount(`<bk-time-field locale="en-GB"></bk-time-field>`);
    const hour = seg(el, "hour");
    hour.focus();
    const ev = new InputEvent("beforeinput", { inputType: "insertText", data: "8", cancelable: true, bubbles: true });
    hour.dispatchEvent(ev);
    await el.updateComplete;
    expect(ev.defaultPrevented).toBe(true);
    expect(hour.textContent).toBe("08");
    expect(focused(el)).toBe("minute");
  });
});

describe("bk-time-field text field extras", () => {
  it("clearable empties every segment, fires input and change; suffix is in the group description", async () => {
    const el = await mount(`<bk-time-field label="Reminder" locale="en-GB" value="08:15" clearable suffix="UTC"></bk-time-field>`);
    const log: string[] = [];
    el.addEventListener("input", () => log.push(`input:${el.value}`));
    el.addEventListener("change", () => log.push(`change:${el.value}`));
    const box = el.shadowRoot!.querySelector<HTMLElement>("[part=box]")!;
    expect(box.getAttribute("aria-describedby")).toBe("suffix");
    expect(el.shadowRoot!.querySelector("[part=suffix]")!.textContent).toBe("UTC");
    const clear = el.shadowRoot!.querySelector<HTMLButtonElement>("[part=clear-button]")!;
    expect(clear.tabIndex).toBe(-1);
    clear.click();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(segs(el).every((s) => s.textContent === "--")).toBe(true);
    expect(log).toEqual(["input:", "change:"]);
    expect(focused(el)).toBe("hour");
    expect(el.shadowRoot!.querySelector("[part=clear-button]")).toBeNull();
  });
});
