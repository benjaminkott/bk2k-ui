import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { parseDateRange, type BkDateRangePicker } from "./bk-date-range-picker.js";
import type { BkCalendar } from "./bk-calendar.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement = BkDateRangePicker>(markup: string, sel = "bk-date-range-picker"): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.querySelector(sel) as T;
}
const $ = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel) as HTMLElement;
const input = (el: BkDateRangePicker) => $(el, "input") as HTMLInputElement;
const calendar = (el: BkDateRangePicker) => $(el, "bk-calendar") as BkCalendar;
const cell = (el: BkDateRangePicker, key: string) => calendar(el).shadowRoot!.querySelector(`.cell[data-key="${key}"]`) as HTMLElement;

async function type(el: BkDateRangePicker, text: string) {
  const n = input(el);
  n.value = text;
  n.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  n.dispatchEvent(new Event("change", { bubbles: true }));
  await el.updateComplete;
}

async function open(el: BkDateRangePicker) {
  $(el, ".trigger").click();
  await el.updateComplete;
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("parseDateRange", () => {
  it("reads two dates, the shortened formatRange forms, six groups and one date", () => {
    expect(parseDateRange("01.11.2026 – 07.11.2026", "de-DE")).toEqual(["2026-11-01", "2026-11-07"]);
    expect(parseDateRange("01.–07.11.2026", "de-DE")).toEqual(["2026-11-01", "2026-11-07"]);
    expect(parseDateRange("01.11. – 07.12.2026", "de-DE")).toEqual(["2026-11-01", "2026-12-07"]);
    expect(parseDateRange("11/1/2026 - 11/7/2026", "en-US")).toEqual(["2026-11-01", "2026-11-07"]);
    expect(parseDateRange("2026-11-07 – 2026-11-01", "en-GB")).toEqual(["2026-11-01", "2026-11-07"]);
    expect(parseDateRange("2026/11/01～2026/11/07", "ja-JP")).toEqual(["2026-11-01", "2026-11-07"]);
    expect(parseDateRange("01 11 2026 07 11 2026", "de-DE")).toEqual(["2026-11-01", "2026-11-07"]);
    expect(parseDateRange("01.11.2026", "de-DE")).toEqual(["2026-11-01", "2026-11-01"]);
    expect(parseDateRange("01.11.2026 –", "de-DE")).toBeNull();
    expect(parseDateRange("soon", "de-DE")).toBeNull();
  });
});

describe("bk-date-range-picker", () => {
  it("shows the range with formatRange in the locale and parses typed text", async () => {
    const el = await mount(`<bk-date-range-picker locale="de-DE" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>`);
    expect(input(el).value).toBe("01.–07.11.2026");
    await type(el, "3.12.2026 - 24.12.2026");
    expect([el.startValue, el.endValue]).toEqual(["2026-12-03", "2026-12-24"]);
    expect(input(el).value).toBe("03.–24.12.2026");
    expect(input(el).placeholder).toBe("TT.MM.JJJJ – TT.MM.JJJJ");
  });

  it("picks a range in a two-month calendar by pointer, then closes and fires input and change", async () => {
    const el = await mount(`<bk-date-range-picker locale="en-GB" start-value="2026-11-02" end-value="2026-11-04"></bk-date-range-picker>`);
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push(`change:${el.startValue}/${el.endValue}`));
    el.addEventListener("select", () => events.push("leaked select"));
    await open(el);
    expect(calendar(el).shadowRoot!.querySelectorAll("[role=grid]").length).toBe(2);
    await userEvent.click(cell(el, "2026-11-20"));
    await el.updateComplete;
    expect($(el, "[popover]").matches(":popover-open")).toBe(true);
    expect(el.startValue).toBe("2026-11-02"); // the picker keeps its range until the end is picked
    await userEvent.hover(cell(el, "2026-12-03"));
    await el.updateComplete;
    expect(cell(el, "2026-11-30").classList.contains("preview")).toBe(true);
    await userEvent.click(cell(el, "2026-12-03"));
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual(["2026-11-20", "2026-12-03"]);
    expect($(el, "[popover]").matches(":popover-open")).toBe(false);
    expect(events).toEqual(["input", "change:2026-11-20/2026-12-03"]);
    expect(el.shadowRoot!.activeElement).toBe(input(el));
  });

  it("keyboard: Alt+ArrowDown opens, Enter/arrows/Enter pick, Escape keeps the old range", async () => {
    const el = await mount(`<bk-date-range-picker locale="en-GB" start-value="2026-11-10" end-value="2026-11-12"></bk-date-range-picker>`);
    input(el).focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await el.updateComplete;
    await el.updateComplete;
    await userEvent.keyboard("{Enter}{ArrowRight}{ArrowRight}{ArrowRight}{Escape}");
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual(["2026-11-10", "2026-11-12"]);
    input(el).focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    await el.updateComplete;
    await el.updateComplete;
    // The calendar opens on the committed range again, not on the abandoned start.
    expect(calendar(el).endValue).toBe("2026-11-12");
    await userEvent.keyboard("{Enter}{ArrowDown}{Enter}");
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual(["2026-11-10", "2026-11-17"]);
  });

  it("presets in the slot pick their range and take part in the popup's Tab order", async () => {
    const el = await mount(`<bk-date-range-picker locale="en-GB">
      <button slot="presets" data-start="2026-10-01" data-end="2026-10-31">October</button></bk-date-range-picker>`);
    await open(el);
    const preset = el.querySelector("button")!;
    expect(calendar(el).tabStops[0]).toBe(preset);
    // Tab stops: preset, previous month, the grid (today), next month. Focus starts in the grid.
    await userEvent.keyboard("{Shift>}{Tab}{Tab}{/Shift}");
    expect(document.activeElement).toBe(preset);
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}"); // wraps to the last stop: Tab stays inside the popup
    expect(calendar(el).shadowRoot!.activeElement?.getAttribute("aria-label")).toBe("Next month");
    preset.click();
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual(["2026-10-01", "2026-10-31"]);
    expect($(el, "[popover]").matches(":popover-open")).toBe(false);
  });

  it("submits two entries, resets, restores and validates required, min/max and bad input", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-date-range-picker name="stay" required min="2026-01-01" max="2026-12-31" locale="en-GB"
      start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker></form>`, "form");
    const el = form.querySelector("bk-date-range-picker")!;
    expect(new FormData(form).getAll("stay")).toEqual(["2026-11-01", "2026-11-07"]);
    el.startValue = "2025-12-30";
    await el.updateComplete;
    expect(el.validity.rangeUnderflow).toBe(true);
    el.endValue = "2027-01-02";
    el.startValue = "2026-02-01";
    await el.updateComplete;
    expect(el.validity.rangeOverflow).toBe(true);
    await type(el, "01/11/2026 –");
    expect(el.validity.badInput).toBe(true);
    expect(el.validationMessage).toBe("Please enter a start and an end date.");
    await type(el, "");
    expect(el.validity.valueMissing).toBe(true);
    expect([...new FormData(form).keys()]).toEqual([]);
    form.reset();
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual(["2026-11-01", "2026-11-07"]);
    expect(input(el).value).toBe("01/11/2026 – 07/11/2026");
    expect(el.checkValidity()).toBe(true);
    (el as unknown as { formStateRestoreCallback(s: string): void }).formStateRestoreCallback("2026-03-01/2026-03-05");
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual(["2026-03-01", "2026-03-05"]);
  });

  it("follows a disabled fieldset", async () => {
    const fs = await mount<HTMLFieldSetElement>(`<fieldset disabled><bk-date-range-picker locale="en-GB"></bk-date-range-picker></fieldset>`, "fieldset");
    const el = fs.querySelector("bk-date-range-picker")!;
    await el.updateComplete;
    expect(input(el).disabled).toBe(true);
    expect(($(el, ".trigger") as HTMLButtonElement).disabled).toBe(true);
  });
  it("parses dates typed with digits of other scripts", async () => {
    const { parseDate, parseDateRange } = await import("../internal/date-field.js");
    expect(parseDate("٠٣/١١/٢٠٢٦", "en-US")).toBe("2026-03-11");
    expect(parseDateRange("۱۴۰۵-۰۱-۰۱ – 2026-11-07", "en-US")?.[1]).toBe("2026-11-07");
  });
});

describe("bk-date-range-picker text field extras", () => {
  it("clearable empties both dates and fires input and change", async () => {
    const el = await mount(`<bk-date-range-picker label="Stay" locale="en-GB" start-value="2026-11-02" end-value="2026-11-08" clearable></bk-date-range-picker>`);
    const log: string[] = [];
    el.addEventListener("input", () => log.push("input"));
    el.addEventListener("change", () => log.push("change"));
    ($(el, "[part=clear-button]") as HTMLButtonElement).click();
    await el.updateComplete;
    expect([el.startValue, el.endValue]).toEqual(["", ""]);
    expect(input(el).value).toBe("");
    expect(log).toEqual(["input", "change"]);
    expect(el.validity.badInput).toBe(false);
  });
});
