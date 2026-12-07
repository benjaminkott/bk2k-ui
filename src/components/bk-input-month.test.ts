import { afterEach, describe, expect, it } from "vitest";
import "./bk-input-month.js";
import { parseMonth, type BkInputMonth } from "./bk-input-month.js";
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
const input = (el: BkInputMonth) => $(el, "input") as HTMLInputElement;
async function type(el: BkInputMonth, text: string, commit = false) {
  const n = input(el);
  n.value = text;
  n.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  if (commit) n.dispatchEvent(new Event("change", { bubbles: true }));
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("parseMonth", () => {
  it("accepts ISO and the numeric order of the locale", () => {
    expect(parseMonth("2026-11", "de-DE")).toBe("2026-11");
    expect(parseMonth("11.2026", "de-DE")).toBe("2026-11");
    expect(parseMonth("11/26", "en-GB")).toBe("2026-11");
    expect(parseMonth("2026/11", "ja-JP")).toBe("2026-11");
    expect(parseMonth("112026", "en-US")).toBe("2026-11");
    expect(parseMonth("13/2026", "en-GB")).toBeNull();
    expect(parseMonth("12/11/2026", "en-GB")).toBeNull();
  });
});

describe("bk-input-month", () => {
  it("shows the month in the locale and keeps the value in the format of the platform", async () => {
    const el = await mount<BkInputMonth>(`<bk-input-month label="Month" value="2026-11" locale="de-DE"></bk-input-month>`);
    // The numeric month format of German is `11/2026`.
    expect(input(el).value).toBe("11/2026");
    expect(input(el).placeholder).toBe("MM/JJJJ");
    await type(el, "3.2027", true);
    expect(el.value).toBe("2027-03");
    expect(el.valueAsDate?.toISOString()).toBe("2027-03-01T00:00:00.000Z");
    el.value = "2026-13";
    expect(el.value).toBe("");
  });

  it("takes part in forms: value, reset and validity", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-input-month name="m" required value="2026-05" min="2026-03" max="2026-08" locale="en-GB"></bk-input-month></form>`);
    const el = form.querySelector<BkInputMonth>("bk-input-month")!;
    expect(new FormData(form).get("m")).toBe("2026-05");
    expect(el.checkValidity()).toBe(true);
    await type(el, "");
    expect(el.validity.valueMissing).toBe(true);
    await type(el, "no month");
    expect(el.validity.badInput).toBe(true);
    await type(el, "02/2026");
    expect(el.validity.rangeUnderflow).toBe(true);
    expect(el.validationMessage).toBe("Select March 2026 or later.");
    await type(el, "09/2026");
    expect(el.validity.rangeOverflow).toBe(true);
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("2026-05");
    expect(input(el).value).toBe("05/2026");
  });

  it("opens a month grid and takes a pick", async () => {
    const el = await mount<BkInputMonth>(`<bk-input-month label="Month" value="2026-11" locale="en-GB" max="2027-01"></bk-input-month>`);
    const log: string[] = [];
    el.addEventListener("change", () => log.push(el.value));
    $(el, ".trigger").click();
    await el.updateComplete;
    await el.updateComplete;
    const cal = $(el, "bk-calendar") as BkCalendar;
    expect(cal.selection).toBe("month");
    expect(cal.max).toBe("2027-01-31");
    const cell = (key: string) => cal.shadowRoot!.querySelector<HTMLElement>(`.cell[data-key="${key}"]`)!;
    expect(cell("2026-11").getAttribute("aria-selected")).toBe("true");
    cell("2026-07").click();
    await el.updateComplete;
    expect(el.value).toBe("2026-07");
    expect(input(el).value).toBe("07/2026");
    expect(log).toEqual(["2026-07"]);
    expect($(el, "[popover]").matches(":popover-open")).toBe(false);
  });
});
