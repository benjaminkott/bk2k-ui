import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { parseDateRange, type BkInputDateRange } from "./bk-input-date-range.js";
import type { BkCalendar } from "./bk-calendar.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement = BkInputDateRange>(markup: string, sel = "bk-input-date-range"): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.querySelector(sel) as T;
}
const $ = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel) as HTMLElement;
const input = (el: BkInputDateRange) => $(el, "input") as HTMLInputElement;
const calendar = (el: BkInputDateRange) => $(el, "bk-calendar") as BkCalendar;
const cell = (el: BkInputDateRange, key: string) => calendar(el).shadowRoot!.querySelector(`.cell[data-key="${key}"]`) as HTMLElement;

async function type(el: BkInputDateRange, text: string) {
  const n = input(el);
  n.value = text;
  n.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  n.dispatchEvent(new Event("change", { bubbles: true }));
  await el.updateComplete;
}

async function open(el: BkInputDateRange) {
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

describe("bk-input-date-range", () => {
  it("shows the range with formatRange in the locale and parses typed text", async () => {
    const el = await mount(`<bk-input-date-range locale="de-DE" start-value="2026-11-01" end-value="2026-11-07"></bk-input-date-range>`);
    expect(input(el).value).toBe("01.–07.11.2026");
    await type(el, "3.12.2026 - 24.12.2026");
    expect([el.startValue, el.endValue]).toEqual(["2026-12-03", "2026-12-24"]);
    expect(input(el).value).toBe("03.–24.12.2026");
    expect(input(el).placeholder).toBe("TT.MM.JJJJ – TT.MM.JJJJ");
  });

  it("picks a range in a two-month calendar by pointer, then closes and fires input and change", async () => {
    const el = await mount(`<bk-input-date-range locale="en-GB" start-value="2026-11-02" end-value="2026-11-04"></bk-input-date-range>`);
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
    const el = await mount(`<bk-input-date-range locale="en-GB" start-value="2026-11-10" end-value="2026-11-12"></bk-input-date-range>`);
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
    const el = await mount(`<bk-input-date-range locale="en-GB">
      <button slot="presets" data-start="2026-10-01" data-end="2026-10-31">October</button></bk-input-date-range>`);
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
    const form = await mount<HTMLFormElement>(`<form><bk-input-date-range name="stay" required min="2026-01-01" max="2026-12-31" locale="en-GB"
      start-value="2026-11-01" end-value="2026-11-07"></bk-input-date-range></form>`, "form");
    const el = form.querySelector("bk-input-date-range")!;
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
    const fs = await mount<HTMLFieldSetElement>(`<fieldset disabled><bk-input-date-range locale="en-GB"></bk-input-date-range></fieldset>`, "fieldset");
    const el = fs.querySelector("bk-input-date-range")!;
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

describe("bk-input-date-range text field extras", () => {
  it("clearable empties both dates and fires input and change", async () => {
    const el = await mount(`<bk-input-date-range label="Stay" locale="en-GB" start-value="2026-11-02" end-value="2026-11-08" clearable></bk-input-date-range>`);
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

describe("relative and timed ranges", () => {
  const NOW = new Date(2026, 10, 12, 14, 30, 0, 0);

  it("resolves relative moments against a fixed clock", async () => {
    const { resolveRelative } = await import("./bk-input-date-range.js");
    expect(resolveRelative("now", NOW)).toEqual(NOW);
    expect(resolveRelative("now-15m", NOW)).toEqual(new Date(2026, 10, 12, 14, 15));
    expect(resolveRelative("now+1h", NOW)).toEqual(new Date(2026, 10, 12, 15, 30));
    expect(resolveRelative("now-7d/d", NOW)).toEqual(new Date(2026, 10, 5, 0, 0));
    expect(resolveRelative("now/d", NOW, true)).toEqual(new Date(2026, 10, 12, 23, 59, 59, 999));
    expect(resolveRelative("now/M", NOW)).toEqual(new Date(2026, 10, 1));
    expect(resolveRelative("2026-11-01T08:00", NOW)).toEqual(new Date(2026, 10, 1, 8, 0));
    expect(resolveRelative("2026-11-01", NOW, true)).toEqual(new Date(2026, 10, 1, 23, 59, 59, 999));
    expect(resolveRelative("later", NOW)).toBeNull();
  });

  it("keeps relative text typed into a relative field and submits it", async () => {
    const el = await mount(`<form><bk-input-date-range name="p" relative locale="en-GB"></bk-input-date-range></form>`).then((e) => e);
    await type(el, "now-15m – now");
    expect(el.startValue).toBe("now-15m");
    expect(el.endValue).toBe("now");
    expect(input(el).value).toBe("now-15m – now");
    expect(new FormData(el.form!).getAll("p")).toEqual(["now-15m", "now"]);
    expect(el.checkValidity()).toBe(true);
    const r = el.resolve(NOW)!;
    expect(r.start).toEqual(new Date(2026, 10, 12, 14, 15));
    expect(r.end.getTime()).toBe(NOW.getTime());
  });

  it("does not take relative text without `relative`, and says what is wrong", async () => {
    const plain = await mount(`<bk-input-date-range locale="en-GB"></bk-input-date-range>`);
    await type(plain, "now-15m – now");
    expect(plain.startValue).toBe("");
    const rel = await mount(`<bk-input-date-range relative locale="en-GB"></bk-input-date-range>`);
    await type(rel, "now-15x – now");
    expect(rel.checkValidity()).toBe(false);
    expect(rel.validationMessage).toContain("relative");
    await type(rel, "now – now-1h");
    expect(rel.checkValidity()).toBe(false);
    expect(rel.validationMessage).toContain("before");
  });

  it("sets a relative range from a preset button and closes", async () => {
    const el = await mount(`<bk-input-date-range relative locale="en-GB"><button slot="presets" data-start="now-24h" data-end="now">Last day</button></bk-input-date-range>`);
    await open(el);
    (el.querySelector("[slot=presets]") as HTMLElement).click();
    await el.updateComplete;
    expect(el.startValue).toBe("now-24h");
    expect(el.endValue).toBe("now");
    expect(input(el).value).toBe("now-24h – now");
  });

  it("takes times in a timed field and shows the time fields in the popup", async () => {
    const el = await mount(`<bk-input-date-range time locale="en-GB"></bk-input-date-range>`);
    await type(el, "01/11/2026 08:00 – 07/11/2026 18:30");
    expect(el.startValue).toBe("2026-11-01T08:00");
    expect(el.endValue).toBe("2026-11-07T18:30");
    await open(el);
    const fields = el.shadowRoot!.querySelectorAll("bk-input-time");
    expect(fields.length).toBe(2);
    expect((fields[0] as unknown as { value: string }).value).toBe("08:00");
    expect(el.shadowRoot!.querySelector(".times bk-button")).not.toBeNull();
  });

  it("keeps the last committed ranges under `recent-key` and lists them", async () => {
    const el = await mount(`<bk-input-date-range relative recent-key="t-recent" locale="en-GB"></bk-input-date-range>`);
    await type(el, "now-30d – now");
    await type(el, "2026-11-01 – 2026-11-09");
    await open(el);
    const items = [...el.shadowRoot!.querySelectorAll("[data-recent]")];
    expect(items.map((b) => b.textContent?.trim())).toEqual(["01/11/2026 – 09/11/2026", "now-30d – now"]);
    (items[1] as HTMLElement).click();
    await el.updateComplete;
    expect(el.startValue).toBe("now-30d");
    expect(el.endValue).toBe("now");
  });
});
