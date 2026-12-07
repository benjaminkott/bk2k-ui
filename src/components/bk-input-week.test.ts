import { afterEach, describe, expect, it } from "vitest";
import "./bk-input-week.js";
import { parseWeek, type BkInputWeek } from "./bk-input-week.js";
import type { BkCalendar } from "./bk-calendar.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement = HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const $ = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel) as HTMLElement;
const input = (el: BkInputWeek) => $(el, "input") as HTMLInputElement;
async function type(el: BkInputWeek, text: string, commit = false) {
  const n = input(el);
  n.value = text;
  n.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  if (commit) n.dispatchEvent(new Event("change", { bubbles: true }));
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("parseWeek", () => {
  it("accepts ISO and a week number with a year in any order", () => {
    expect(parseWeek("2026-W46")).toBe("2026-W46");
    expect(parseWeek("46/2026")).toBe("2026-W46");
    expect(parseWeek("Week 46, 2026")).toBe("2026-W46");
    expect(parseWeek("KW 3/2027")).toBe("2027-W03");
    expect(parseWeek("2025-W53")).toBeNull();
    expect(parseWeek("1/2/2026")).toBeNull();
    expect(parseWeek(`5`)).toBe(`${new Date().getFullYear()}-W05`);
  });
});

describe("bk-input-week", () => {
  it("shows the week in the language of the field and keeps the format of the platform", async () => {
    const el = await mount<BkInputWeek>(`<bk-input-week label="Week" value="2026-W46" locale="en-GB"></bk-input-week>`);
    expect(input(el).value).toBe("Week 46, 2026");
    expect(input(el).placeholder).toBe("Week ww, yyyy");
    const de = await mount<BkInputWeek>(`<bk-input-week label="Woche" value="2026-W46" locale="de-DE"></bk-input-week>`);
    expect(input(de).value).toBe("KW 46/2026");
    await type(el, "47 2026", true);
    expect(el.value).toBe("2026-W47");
    expect(el.valueAsDate?.toISOString()).toBe("2026-11-16T00:00:00.000Z");
    el.valueAsDate = new Date(Date.UTC(2027, 0, 1));
    expect(el.value).toBe("2026-W53");
  });

  it("takes part in forms: value, reset and validity", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-input-week name="w" required value="2026-W20" min="2026-W10" max="2026-W30" locale="en-GB"></bk-input-week></form>`);
    const el = form.querySelector<BkInputWeek>("bk-input-week")!;
    expect(new FormData(form).get("w")).toBe("2026-W20");
    expect(el.checkValidity()).toBe(true);
    await type(el, "");
    expect(el.validity.valueMissing).toBe(true);
    await type(el, "week");
    expect(el.validity.badInput).toBe(true);
    await type(el, "9 2026");
    expect(el.validity.rangeUnderflow).toBe(true);
    expect(el.validationMessage).toBe("Select Week 10, 2026 or later.");
    await type(el, "31 2026");
    expect(el.validity.rangeOverflow).toBe(true);
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("2026-W20");
  });

  it("opens a calendar that picks a whole week", async () => {
    const el = await mount<BkInputWeek>(`<bk-input-week label="Week" value="2026-W46" locale="en-US" week-numbers></bk-input-week>`);
    $(el, ".trigger").click();
    await el.updateComplete;
    await el.updateComplete;
    const cal = $(el, "bk-calendar") as BkCalendar;
    expect(cal.selection).toBe("week");
    expect(cal.weekNumbers).toBe(true);
    const cell = (key: string) => cal.shadowRoot!.querySelector<HTMLElement>(`.cell[data-key="${key}"]`)!;
    expect(cell("2026-11-15").getAttribute("aria-selected")).toBe("true");
    cell("2026-11-26").click();
    await el.updateComplete;
    expect(el.value).toBe("2026-W48");
    expect(input(el).value).toBe("Week 48, 2026");
    expect($(el, "[popover]").matches(":popover-open")).toBe(false);
  });
});
