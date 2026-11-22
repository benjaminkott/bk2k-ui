import { afterEach, describe, expect, it } from "vitest";
import { registerTranslations } from "../i18n.js";
import { parseDate, type BkDatePicker } from "./bk-date-picker.js";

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
/** The grid lives in the picker's <bk-calendar>. */
const calendar = (el: BkDatePicker) => $(el, "bk-calendar");
const $c = (el: BkDatePicker, sel: string) => calendar(el).shadowRoot!.querySelector(sel) as HTMLElement;
const input = (el: BkDatePicker) => $(el, "input") as HTMLInputElement;

async function type(el: BkDatePicker, text: string, commit = false) {
  const n = input(el);
  n.value = text;
  n.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  if (commit) n.dispatchEvent(new Event("change", { bubbles: true }));
  await el.updateComplete;
}

async function open(el: BkDatePicker) {
  $(el, ".trigger").click();
  await el.updateComplete;
  await el.updateComplete;
}

/** The focused element inside the picker, through the calendar's shadow root. */
const focused = (el: BkDatePicker) => {
  let a = el.shadowRoot!.activeElement;
  while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
  return a as HTMLElement;
};
async function key(el: BkDatePicker, k: string, init: KeyboardEventInit = {}) {
  focused(el).dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, ...init }));
  await el.updateComplete;
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("parseDate", () => {
  it("accepts ISO and the locale's numeric order", () => {
    expect(parseDate("2026-11-01", "de-DE")).toBe("2026-11-01");
    expect(parseDate("1.11.2026", "de-DE")).toBe("2026-11-01");
    expect(parseDate("01.11.26", "de-DE")).toBe("2026-11-01");
    expect(parseDate("11/01/2026", "en-US")).toBe("2026-11-01");
    expect(parseDate("01/11/2026", "en-GB")).toBe("2026-11-01");
    expect(parseDate("01112026", "de-DE")).toBe("2026-11-01");
  });

  it("rejects text that is not a calendar date", () => {
    expect(parseDate("31.02.2026", "de-DE")).toBeNull();
    expect(parseDate("hello", "de-DE")).toBeNull();
    expect(parseDate("1.11", "de-DE")).toBeNull();
    expect(parseDate("29.02.2028", "de-DE")).toBe("2028-02-29");
  });
});

describe("bk-date-picker", () => {
  it("formats the ISO value in the locale and parses typing back to ISO", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker locale="de-DE" value="2026-11-01"></bk-date-picker>`);
    expect(input(el).value).toBe("01.11.2026");
    expect(input(el).placeholder).toMatch(/^\p{L}{2}\.\p{L}{2}\.\p{L}{4}$/u); // locale order and separator
    await type(el, "24.12.2026");
    expect(el.value).toBe("2026-12-24");
    expect(el.valueAsDate?.toISOString()).toBe("2026-12-24T00:00:00.000Z");
    await type(el, "3.1.27", true);
    expect(el.value).toBe("2027-01-03");
    expect(input(el).value).toBe("03.01.2027"); // normalised on commit
  });

  it("follows the nearest lang attribute", async () => {
    const wrap = await mount(`<div lang="en-US"><bk-date-picker value="2026-11-01"></bk-date-picker></div>`);
    const el = wrap.querySelector<BkDatePicker>("bk-date-picker")!;
    expect(input(el).value).toBe("11/01/2026");
  });

  it("fires native-style input and change from the host", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker locale="en-GB"></bk-date-picker>`);
    const events: string[] = [];
    el.addEventListener("input", () => events.push(`input:${el.value}`));
    el.addEventListener("change", () => events.push(`change:${el.value}`));
    await type(el, "02/03/2026", true);
    expect(events).toEqual(["input:2026-03-02", "change:2026-03-02"]);
  });

  it("takes part in forms: value, reset and validity", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-date-picker name="d" required value="2026-05-10" min="2026-05-01" max="2026-05-31" locale="en-GB"></bk-date-picker></form>`);
    const el = form.querySelector<BkDatePicker>("bk-date-picker")!;
    expect(new FormData(form).get("d")).toBe("2026-05-10");
    expect(el.checkValidity()).toBe(true);

    await type(el, "");
    expect(el.validity.valueMissing).toBe(true);
    await type(el, "not a date");
    expect(el.validity.badInput).toBe(true);
    expect(el.value).toBe("");
    expect(new FormData(form).get("d")).toBeNull();
    await type(el, "30/04/2026");
    expect(el.validity.rangeUnderflow).toBe(true);
    await type(el, "01/06/2026");
    expect(el.validity.rangeOverflow).toBe(true);
    expect(el.validationMessage.length).toBeGreaterThan(0);

    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("2026-05-10");
    expect(input(el).value).toBe("10/05/2026");
    expect(el.checkValidity()).toBe(true);
  });

  it("ignores invalid programmatic values, like a native date input", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker value="2026-13-01"></bk-date-picker>`);
    expect(el.value).toBe("");
  });

  it("opens a dialog with the selected day focused; arrows, Home/End, PageUp/Down move", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker locale="en-GB" first-day-of-week="1" value="2026-11-12"></bk-date-picker>`);
    await open(el);
    const pop = $(el, "[role=dialog]");
    expect(pop.matches(":popover-open")).toBe(true);
    expect($(el, ".trigger").getAttribute("aria-expanded")).toBe("true");
    expect(focused(el).dataset.key).toBe("2026-11-12");
    expect(focused(el).getAttribute("aria-selected")).toBe("true");
    expect($c(el, "#heading").textContent).toContain("November 2026");

    await key(el, "ArrowRight");
    expect(focused(el).dataset.key).toBe("2026-11-13");
    await key(el, "ArrowDown");
    expect(focused(el).dataset.key).toBe("2026-11-20");
    await key(el, "Home"); // Monday
    expect(focused(el).dataset.key).toBe("2026-11-16");
    await key(el, "End"); // Sunday
    expect(focused(el).dataset.key).toBe("2026-11-22");
    await key(el, "PageDown");
    expect(focused(el).dataset.key).toBe("2026-12-22");
    expect($c(el, "#heading").textContent).toContain("December 2026");
    await key(el, "PageUp", { shiftKey: true });
    expect(focused(el).dataset.key).toBe("2025-12-22");
    await key(el, "ArrowUp");
    expect(focused(el).dataset.key).toBe("2025-12-15");
  });

  it("Enter picks the day, closes and returns focus to the input", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker locale="en-GB" value="2026-11-12"></bk-date-picker>`);
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    await open(el);
    await key(el, "ArrowLeft");
    await key(el, "Enter");
    expect(el.value).toBe("2026-11-11");
    expect(changes).toEqual(["2026-11-11"]);
    expect($(el, "[role=dialog]").matches(":popover-open")).toBe(false);
    expect(focused(el)).toBe(input(el));
    expect(input(el).value).toBe("11/11/2026");
  });

  it("Escape closes without changing the value", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker locale="en-GB" value="2026-11-12"></bk-date-picker>`);
    await open(el);
    await key(el, "ArrowRight");
    await key(el, "Escape");
    expect(el.value).toBe("2026-11-12");
    expect($(el, "[role=dialog]").matches(":popover-open")).toBe(false);
    expect(focused(el)).toBe(input(el));
  });

  it("disables days outside min/max and keeps focus in range", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker locale="en-GB" value="2026-11-10" min="2026-11-05" max="2026-11-24"></bk-date-picker>`);
    await open(el);
    const cell = (iso: string) => $c(el, `.cell[data-key="${iso}"]`);
    expect(cell("2026-11-04").getAttribute("aria-disabled")).toBe("true");
    expect(cell("2026-11-05").hasAttribute("aria-disabled")).toBe(false);
    expect(cell("2026-11-25").getAttribute("aria-disabled")).toBe("true");
    cell("2026-11-04").click();
    await el.updateComplete;
    expect(el.value).toBe("2026-11-10");
    await key(el, "PageDown"); // would be Dec 10, clamped to max
    expect(focused(el).dataset.key).toBe("2026-11-24");
    await key(el, "PageUp", { shiftKey: true }); // clamped to min
    expect(focused(el).dataset.key).toBe("2026-11-05");
  });

  it("marks today and mutes days of the neighbouring months", async () => {
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-15`;
    const el = await mount<BkDatePicker>(`<bk-date-picker locale="en-GB" value="${iso}"></bk-date-picker>`);
    await open(el);
    expect(calendar(el).shadowRoot!.querySelectorAll('[aria-current="date"]').length).toBe(1);
    expect(calendar(el).shadowRoot!.querySelectorAll(".cell.muted").length).toBeGreaterThan(0);
  });

  it("localises weekday headers and starts the week by locale", async () => {
    const de = await mount<BkDatePicker>(`<bk-date-picker locale="de-DE" value="2026-11-12"></bk-date-picker>`);
    await open(de);
    expect($c(de, "[role=columnheader] .sr-only").textContent).toBe("Montag");
    expect($c(de, "#heading").textContent).toContain("November 2026");
    const us = await mount<BkDatePicker>(`<bk-date-picker locale="en-US" value="2026-11-12"></bk-date-picker>`);
    await open(us);
    expect($c(us, "[role=columnheader] .sr-only").textContent).toBe("Sunday");
  });

  it("switches to month and year grids from the heading", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker locale="en-GB" value="2026-11-12"></bk-date-picker>`);
    await open(el);
    $c(el, "#heading").click();
    await el.updateComplete;
    await el.updateComplete;
    expect(focused(el).dataset.key).toBe("2026-11");
    await key(el, "ArrowUp"); // Aug
    await key(el, "Enter");
    expect(focused(el).dataset.key).toBe("2026-08-12");
    $c(el, "#heading").click();
    await el.updateComplete;
    $c(el, "#heading").click();
    await el.updateComplete;
    await el.updateComplete;
    expect(focused(el).dataset.key).toBe("2026");
    await key(el, "ArrowLeft");
    await key(el, "Enter"); // 2025 -> month view
    await key(el, "Enter"); // Aug 2025 -> day view
    expect(focused(el).dataset.key).toBe("2025-08-12");
  });

  it("translates its texts and validation messages through the i18n catalog", async () => {
    const wrap = await mount(`<div lang="de"><bk-date-picker min="2026-05-01" max="2026-05-31" value="2026-05-10"></bk-date-picker></div>`);
    const el = wrap.querySelector<BkDatePicker>("bk-date-picker")!;
    expect(input(el).value).toBe("10.05.2026"); // date locale follows lang
    expect($(el, ".trigger").getAttribute("aria-label")).toBe("Datum wählen");
    await type(el, "kein Datum");
    expect(el.validationMessage).toBe("Bitte gib ein gültiges Datum ein.");
    await type(el, "30.04.2026");
    expect(el.validationMessage).toBe("Bitte wähle den 1. Mai 2026 oder später.");
    await type(el, "1.6.2026");
    expect(el.validationMessage).toBe("Bitte wähle den 31. Mai 2026 oder früher.");
    await open(el);
    expect($c(el, ".nav").getAttribute("aria-label")).toBe("Vorheriger Monat");
  });

  it("the locale attribute wins over lang; apps override texts with registerTranslations", async () => {
    const wrap = await mount(`<div lang="de"><bk-date-picker locale="en-US" value="2026-11-01"></bk-date-picker></div>`);
    const el = wrap.querySelector<BkDatePicker>("bk-date-picker")!;
    expect(input(el).value).toBe("11/01/2026");
    expect($(el, ".trigger").getAttribute("aria-label")).toBe("Choose date");
    registerTranslations("en", { chooseDate: "Pick a day" });
    await el.updateComplete;
    expect($(el, ".trigger").getAttribute("aria-label")).toBe("Pick a day");
    registerTranslations("en", { chooseDate: "Choose date" });
  });

  it("re-formats the text when <html lang> changes", async () => {
    const before = document.documentElement.lang;
    document.documentElement.lang = "en-US";
    const el = await mount<BkDatePicker>(`<bk-date-picker value="2026-11-01"></bk-date-picker>`);
    expect(input(el).value).toBe("11/01/2026");
    document.documentElement.lang = "de-DE";
    await settle();
    await el.updateComplete;
    expect(input(el).value).toBe("01.11.2026");
    document.documentElement.lang = before;
  });

  it("does not open while readonly or disabled", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker readonly value="2026-11-12"></bk-date-picker>`);
    el.showPicker();
    await el.updateComplete;
    expect($(el, "[role=dialog]").matches(":popover-open")).toBe(false);
    expect(($(el, ".trigger") as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("bk-date-picker text field extras", () => {
  it("clearable empties the value and the text, fires input and change, keeps focus in the text", async () => {
    const el = await mount<BkDatePicker>(`<bk-date-picker label="End" locale="en-GB" value="2026-12-31" clearable prefix="until"></bk-date-picker>`);
    const log: string[] = [];
    el.addEventListener("input", () => log.push(`input:${el.value}`));
    el.addEventListener("change", () => log.push(`change:${el.value}`));
    expect(input(el).getAttribute("aria-describedby")).toBe("prefix");
    const clear = $(el, "[part=clear-button]") as HTMLButtonElement;
    expect(clear.tabIndex).toBe(-1);
    clear.click();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(input(el).value).toBe("");
    expect(log).toEqual(["input:", "change:"]);
    expect(el.shadowRoot!.activeElement).toBe(input(el));
    expect($(el, "[part=clear-button]")).toBeNull();
  });
});
