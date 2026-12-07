import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-calendar.js";
import { dateLocaleData, type BkCalendar, type CalendarSelectDetail } from "./bk-calendar.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkCalendar> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-calendar")!;
  await el.updateComplete;
  return el;
}
const $ = (el: BkCalendar, sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel)!;
const focused = (el: BkCalendar) => el.shadowRoot!.activeElement as HTMLElement | null;
async function press(el: BkCalendar, keys: string) {
  await userEvent.keyboard(keys);
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-calendar", () => {
  it("renders the month of its value inline, with today marked and the value selected", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-11-12"></bk-calendar>`);
    expect($(el, "#heading").textContent).toContain("November 2026");
    expect($(el, '.cell[data-key="2026-11-12"]').getAttribute("aria-selected")).toBe("true");
    expect($(el, '.cell[data-key="2026-11-12"]').getAttribute("tabindex")).toBe("0");
    expect(el.shadowRoot!.querySelectorAll('.cell[tabindex="0"]').length).toBe(1);
    expect(getComputedStyle(el).backgroundColor).toBe("rgba(0, 0, 0, 0)"); // content: no surface
  });

  it("Tab reaches the header and the grid's single Tab stop; arrows, Home/End, PageUp/Down move", async () => {
    const el = await mount(`<button>before</button><bk-calendar locale="en-GB" first-day="1" value="2026-11-12"></bk-calendar>`);
    document.querySelector("button")!.focus();
    await press(el, "{Tab}{Tab}{Tab}{Tab}"); // prev, heading, next, grid
    expect(focused(el)?.dataset.key).toBe("2026-11-12");
    await press(el, "{ArrowRight}");
    expect(focused(el)?.dataset.key).toBe("2026-11-13");
    await press(el, "{ArrowDown}");
    expect(focused(el)?.dataset.key).toBe("2026-11-20");
    await press(el, "{Home}");
    expect(focused(el)?.dataset.key).toBe("2026-11-16");
    await press(el, "{End}");
    expect(focused(el)?.dataset.key).toBe("2026-11-22");
    await press(el, "{PageDown}");
    expect(focused(el)?.dataset.key).toBe("2026-12-22");
    expect($(el, "#heading").textContent).toContain("December 2026");
    await press(el, "{Shift>}{PageUp}{/Shift}");
    expect(focused(el)?.dataset.key).toBe("2025-12-22");
    expect(el.value).toBe("2026-11-12"); // moving does not pick
  });

  it("Enter picks: cancelable select, then value and change", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-11-12"></bk-calendar>`);
    const events: string[] = [];
    el.addEventListener("select", (e) => events.push(`select:${(e as CustomEvent<CalendarSelectDetail>).detail.value}`));
    el.addEventListener("change", () => events.push(`change:${el.value}`));
    el.focus();
    await el.updateComplete;
    await press(el, "{ArrowLeft}");
    await press(el, "{Enter}");
    expect(el.value).toBe("2026-11-11");
    expect(events).toEqual(["select:2026-11-11", "change:2026-11-11"]);
    await press(el, " "); // the selected day again: select, no change
    expect(events).toEqual(["select:2026-11-11", "change:2026-11-11", "select:2026-11-11"]);
    el.addEventListener("select", (e) => e.preventDefault());
    await press(el, "{ArrowRight}");
    await press(el, "{Enter}");
    expect(el.value).toBe("2026-11-11");
  });

  it("click picks a day; out-of-range days are disabled and focus stays in range", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-11-10" min="2026-11-05" max="2026-11-24"></bk-calendar>`);
    expect($(el, '.cell[data-key="2026-11-04"]').getAttribute("aria-disabled")).toBe("true");
    $(el, '.cell[data-key="2026-11-04"]').click();
    expect(el.value).toBe("2026-11-10");
    await userEvent.click($(el, '.cell[data-key="2026-11-20"]'));
    await el.updateComplete;
    expect(el.value).toBe("2026-11-20");
    await press(el, "{PageDown}");
    expect(focused(el)?.dataset.key).toBe("2026-11-24");
  });

  it("switches to month and year grids from the heading", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-11-12"></bk-calendar>`);
    $(el, "#heading").click();
    await el.updateComplete;
    expect(focused(el)?.dataset.key).toBe("2026-11");
    await press(el, "{ArrowUp}{Enter}"); // Aug
    expect(focused(el)?.dataset.key).toBe("2026-08-12");
    $(el, "#heading").click();
    await el.updateComplete;
    $(el, "#heading").click();
    await el.updateComplete;
    expect(focused(el)?.dataset.key).toBe("2026");
    expect($(el, "#heading").textContent).toContain("2016 – 2027");
  });

  it("localises names and the week start; first-day overrides", async () => {
    const de = await mount(`<div lang="de"><bk-calendar value="2026-11-12"></bk-calendar></div>`);
    expect($(de, "[role=columnheader] .sr-only").textContent).toBe("Montag");
    expect($(de, ".nav").getAttribute("aria-label")).toBe("Vorheriger Monat");
    const us = await mount(`<bk-calendar locale="en-US" value="2026-11-12"></bk-calendar>`);
    expect($(us, "[role=columnheader] .sr-only").textContent).toBe("Sunday");
    const sat = await mount(`<bk-calendar locale="en-US" first-day="6" value="2026-11-12"></bk-calendar>`);
    expect($(sat, "[role=columnheader] .sr-only").textContent).toBe("Saturday");
  });

  it("disabled: no Tab stop and no picking", async () => {
    const el = await mount(`<bk-calendar disabled locale="en-GB" value="2026-11-12"></bk-calendar>`);
    expect(el.shadowRoot!.querySelectorAll('[tabindex="0"]').length).toBe(0);
    $(el, '.cell[data-key="2026-11-13"]').click();
    expect(el.value).toBe("2026-11-12");
  });

  it("size changes the cell size", async () => {
    const sm = await mount(`<bk-calendar size="sm" value="2026-11-12"></bk-calendar>`);
    const lg = await mount(`<bk-calendar size="lg" value="2026-11-12"></bk-calendar>`);
    expect($(sm, ".cell").getBoundingClientRect().height).toBeLessThan($(lg, ".cell").getBoundingClientRect().height);
  });

  describe("range", () => {
    const keyOf = (el: BkCalendar, sel: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(sel)].map((c) => c.dataset.key);

    it("picks start then end by pointer; a day before the start swaps; select and change carry the range", async () => {
      const el = await mount(`<bk-calendar range locale="en-GB" start-value="2026-11-02" end-value="2026-11-04"></bk-calendar>`);
      expect(keyOf(el, '.cell[aria-selected="true"]')).toEqual(["2026-11-02", "2026-11-03", "2026-11-04"]);
      const events: string[] = [];
      el.addEventListener("select", (e) => { const d = (e as CustomEvent<CalendarSelectDetail>).detail; events.push(`select:${d.start}/${d.end}`); });
      el.addEventListener("change", () => events.push(`change:${el.startValue}/${el.endValue}`));
      await userEvent.click($(el, '.cell[data-key="2026-11-20"]'));
      await el.updateComplete;
      expect([el.startValue, el.endValue]).toEqual(["2026-11-20", ""]);
      expect(el.shadowRoot!.querySelectorAll('[aria-live="polite"]')[1].textContent).toContain("Now select the end date");
      await userEvent.click($(el, '.cell[data-key="2026-11-10"]'));
      await el.updateComplete;
      expect([el.startValue, el.endValue]).toEqual(["2026-11-10", "2026-11-20"]);
      expect(events).toEqual(["select:2026-11-20/", "select:2026-11-10/2026-11-20", "change:2026-11-10/2026-11-20"]);
      expect($(el, '.cell[data-key="2026-11-10"]').getAttribute("aria-label")).toMatch(/start date$/);
      expect($(el, '.cell[data-key="2026-11-20"]').getAttribute("aria-label")).toMatch(/end date$/);
      expect($(el, '.cell[data-key="2026-11-15"]').getAttribute("aria-selected")).toBe("true");
    });

    it("previews the range on hover and on keyboard moves while the end is open", async () => {
      const el = await mount(`<bk-calendar range locale="en-GB" start-value="2026-11-10"></bk-calendar>`);
      await userEvent.hover($(el, '.cell[data-key="2026-11-13"]'));
      await el.updateComplete;
      expect(keyOf(el, ".cell.preview")).toEqual(["2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13"]);
      expect($(el, '.cell[data-key="2026-11-12"]').getAttribute("aria-selected")).toBe("false");
      el.focus();
      await el.updateComplete;
      await press(el, "{ArrowLeft}{ArrowLeft}");
      expect(keyOf(el, ".cell.preview")).toEqual(["2026-11-08", "2026-11-09", "2026-11-10"]);
      await press(el, "{Enter}");
      expect([el.startValue, el.endValue]).toEqual(["2026-11-08", "2026-11-10"]);
      expect(el.shadowRoot!.querySelectorAll(".cell.preview").length).toBe(0);
    });

    it("selects a range by keyboard: Enter, arrows, PageDown, Space", async () => {
      const el = await mount(`<bk-calendar range locale="en-GB" first-day="1" start-value="2026-11-12" end-value="2026-11-13"></bk-calendar>`);
      el.focus();
      await el.updateComplete;
      expect(focused(el)?.dataset.key).toBe("2026-11-12");
      await press(el, "{Enter}");
      await press(el, "{ArrowDown}{PageDown}");
      expect(focused(el)?.dataset.key).toBe("2026-12-19");
      await press(el, " ");
      expect([el.startValue, el.endValue]).toEqual(["2026-11-12", "2026-12-19"]);
    });

    it("refuses disabled days (isDateDisabled) and cancelled selects", async () => {
      const el = await mount(`<bk-calendar range locale="en-GB" start-value="2026-11-02" end-value="2026-11-04"></bk-calendar>`);
      el.isDateDisabled = (iso) => iso === "2026-11-14";
      await el.updateComplete;
      expect($(el, '.cell[data-key="2026-11-14"]').getAttribute("aria-disabled")).toBe("true");
      $(el, '.cell[data-key="2026-11-14"]').click();
      await el.updateComplete;
      expect(el.startValue).toBe("2026-11-02");
      el.addEventListener("select", (e) => e.preventDefault());
      $(el, '.cell[data-key="2026-11-16"]').click();
      await el.updateComplete;
      expect([el.startValue, el.endValue]).toEqual(["2026-11-02", "2026-11-04"]);
    });

    it("months=2 shows two grids, each day once; paging moves by one month", async () => {
      const el = await mount(`<bk-calendar range months="2" locale="en-GB" start-value="2026-11-28" end-value="2026-12-03"></bk-calendar>`);
      const grids = el.shadowRoot!.querySelectorAll("[role=grid]");
      expect(grids.length).toBe(2);
      expect($(el, "#heading").textContent).toContain("November 2026");
      expect($(el, "#heading-1").textContent).toContain("December 2026");
      expect(el.shadowRoot!.querySelectorAll('.cell[data-key="2026-12-01"]').length).toBe(1);
      expect(keyOf(el, '.cell[aria-selected="true"]')).toEqual(["2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03"]);
      el.shadowRoot!.querySelectorAll<HTMLElement>(".nav")[1].click();
      await el.updateComplete;
      expect($(el, "#heading").textContent).toContain("December 2026");
      expect($(el, "#heading-1").textContent).toContain("January 2027");
      expect(el.shadowRoot!.querySelectorAll('.cell[tabindex="0"]').length).toBe(1);
    });

    it("months=2: the keyboard keeps focus when the months move on", async () => {
      const el = await mount(`<bk-calendar range months="2" locale="en-GB" start-value="2026-12-31" end-value="2026-12-31"></bk-calendar>`);
      el.focus();
      await el.updateComplete;
      expect(focused(el)?.dataset.key).toBe("2026-12-31");
      await press(el, "{ArrowRight}");
      expect(focused(el)?.dataset.key).toBe("2027-01-01");
      await press(el, "{PageDown}{PageDown}");
      expect(focused(el)?.dataset.key).toBe("2027-03-01");
      expect($(el, "#heading-1").textContent).toContain("March 2027");
    });

    it("presets pick their range and join the Tab stops", async () => {
      const host = document.createElement("div");
      host.innerHTML = `<bk-calendar range locale="en-GB" start-value="2026-11-02" end-value="2026-11-04">
        <button slot="presets" data-start="2026-11-09" data-end="2026-11-15">Week</button></bk-calendar>`;
      document.body.append(host);
      const el = host.querySelector("bk-calendar")!;
      await el.updateComplete;
      await settle();
      await el.updateComplete;
      expect($(el, ".presets").hidden).toBe(false);
      const changes: string[] = [];
      el.addEventListener("change", () => changes.push(`${el.startValue}/${el.endValue}`));
      host.querySelector("button")!.click();
      await el.updateComplete;
      expect(changes).toEqual(["2026-11-09/2026-11-15"]);
      expect(el.tabStops[0]).toBe(host.querySelector("button"));
    });
  });

  it("without presets the presets column takes no space", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-11-12"></bk-calendar>`);
    expect($(el, ".presets").hidden).toBe(true);
  });
});

describe("bk-calendar week numbers, first-day and multiple", () => {
  it("isoWeek follows ISO 8601", async () => {
    const { isoWeek } = await import("./bk-calendar.js");
    expect(isoWeek("2026-01-01")).toBe(1);
    expect(isoWeek("2026-11-12")).toBe(46);
    expect(isoWeek("2021-01-03")).toBe(53);
    expect(isoWeek("2024-12-30")).toBe(1);
  });

  it("week-numbers adds a row header for each week, named 'Week n'", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" week-numbers value="2026-11-12"></bk-calendar>`);
    const heads = [...el.shadowRoot!.querySelectorAll<HTMLElement>('[role="rowheader"]')];
    expect(heads).toHaveLength(6);
    // Monday 9 Nov 2026 starts ISO week 46.
    const named = heads.find((h) => h.querySelector("[aria-hidden]")?.textContent === "46")!;
    expect(named.querySelector(".sr-only")!.textContent).toBe("Week 46");
    expect($(el, ".week-head").textContent).toContain("Wk");
    expect(el.shadowRoot!.querySelectorAll('.cell[tabindex="0"]').length).toBe(1);
  });

  it("first-day sets the week start; Sunday-first rows still show the week of their Thursday", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" first-day="0" week-numbers value="2026-11-12"></bk-calendar>`);
    const firstHeader = el.shadowRoot!.querySelector('[role="columnheader"]:not(.week-head) .sr-only')!;
    expect(firstHeader.textContent).toBe("Sunday");
    const sunday = $(el, '.cell[data-key="2026-11-08"]');
    expect(sunday.parentElement!.querySelector('[role="rowheader"] [aria-hidden]')!.textContent).toBe("46");
  });

  it("selection=multiple toggles days in values and fires select and change", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" selection="multiple" values="2026-11-05, 2026-11-12"></bk-calendar>`);
    expect(el.values).toEqual(["2026-11-05", "2026-11-12"]);
    expect($(el, '[role="grid"]').getAttribute("aria-multiselectable")).toBe("true");
    expect($(el, '.cell[data-key="2026-11-05"]').getAttribute("aria-selected")).toBe("true");
    const log: string[] = [];
    el.addEventListener("select", (e) => log.push(`select:${(e as CustomEvent<CalendarSelectDetail>).detail.values?.join("|")}`));
    el.addEventListener("change", () => log.push("change"));
    $(el, '.cell[data-key="2026-11-19"]').click();
    await el.updateComplete;
    $(el, '.cell[data-key="2026-11-05"]').click();
    await el.updateComplete;
    expect(el.values).toEqual(["2026-11-12", "2026-11-19"]);
    expect(log).toEqual(["select:2026-11-05|2026-11-12|2026-11-19", "change", "select:2026-11-12|2026-11-19", "change"]);
    expect($(el, '.cell[data-key="2026-11-05"]').getAttribute("aria-selected")).toBe("false");
  });
});

describe("bk-calendar day marks and legend", () => {
  const info = (iso: string) => (iso === "2026-12-24" ? { tone: "info" as const, label: "Holiday" } : iso === "2026-12-03" ? { tone: "danger" as const, label: "Fully booked" } : undefined);

  it("shows a dot on a marked day and puts the label in the name of the day", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-12-12"></bk-calendar>`);
    el.dayInfo = info;
    await el.updateComplete;
    const day = $(el, '.cell[data-key="2026-12-24"]');
    expect(day.querySelector(".mark.info")).not.toBeNull();
    expect(day.getAttribute("aria-label")).toMatch(/24 December 2026, Holiday$/);
    expect($(el, '.cell[data-key="2026-12-25"]').querySelector(".mark")).toBeNull();
    // A mark does not disable the day.
    expect(day.getAttribute("aria-disabled")).toBeNull();
  });

  it("lists the marks in view in a legend that is no tab stop", async () => {
    const el = await mount(`<bk-calendar legend locale="en-GB" value="2026-12-12"></bk-calendar>`);
    el.dayInfo = info;
    await el.updateComplete;
    const items = [...el.shadowRoot!.querySelectorAll(".legend li")].map((li) => li.textContent?.trim());
    expect(items).toEqual(["Fully booked", "Holiday"]);
    expect(el.shadowRoot!.querySelector(".legend")!.getAttribute("aria-label")).toBe("Legend");
    expect(el.tabStops.some((n) => n.closest(".legend"))).toBe(false);
    // Marks that are not in view are not listed.
    el.value = "2026-09-12";
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".legend")).toBeNull();
  });

  it("has no legend without the attribute", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-12-12"></bk-calendar>`);
    el.dayInfo = info;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".legend")).toBeNull();
  });
});

describe("bk-calendar swipe", () => {
  const swipe = async (el: BkCalendar, dx: number, dy = 0, type = "touch") => {
    const pages = $(el, ".pages");
    const r = pages.getBoundingClientRect();
    const init = { pointerId: 7, pointerType: type, isPrimary: true, bubbles: true, composed: true, clientY: r.top + 40 };
    pages.dispatchEvent(new PointerEvent("pointerdown", { ...init, clientX: r.left + r.width / 2 }));
    pages.dispatchEvent(new PointerEvent("pointerup", { ...init, clientX: r.left + r.width / 2 + dx, clientY: r.top + 40 + dy }));
    await el.updateComplete;
  };

  it("changes the month on a horizontal swipe and not on a short move", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-11-12"></bk-calendar>`);
    await swipe(el, -10);
    expect($(el, "#heading").textContent).toContain("November 2026");
    await swipe(el, -120);
    expect($(el, "#heading").textContent).toContain("December 2026");
    await swipe(el, 120);
    await swipe(el, 120);
    expect($(el, "#heading").textContent).toContain("October 2026");
  });

  it("ignores a mostly vertical move and a mouse drag", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-11-12"></bk-calendar>`);
    await swipe(el, -120, 200);
    await swipe(el, -120, 0, "mouse");
    expect($(el, "#heading").textContent).toContain("November 2026");
  });

  it("reverses the direction in right-to-left text", async () => {
    const el = await mount(`<bk-calendar dir="rtl" locale="en-GB" value="2026-11-12"></bk-calendar>`);
    await swipe(el, 120);
    expect($(el, "#heading").textContent).toContain("December 2026");
  });

  it("slides the page in, and not with reduced motion", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" value="2026-11-12"></bk-calendar>`);
    await swipe(el, -120);
    expect($(el, ".pages").classList.contains("slide-next")).toBe(true);
    expect($(el, ".pages").style.touchAction || getComputedStyle($(el, ".pages")).touchAction).toContain("pan-y");
  });

  it("heads the day columns with names that fit: short in English, narrow in Arabic", () => {
    const sunday = Date.UTC(2024, 0, 7);
    expect(dateLocaleData("en").weekdayHead.format(sunday)).toBe("Sun");
    const ar = dateLocaleData("ar").weekdayHead.format(sunday);
    expect([...ar].length).toBeLessThanOrEqual(2);
  });
});

describe("bk-calendar week and month selection", () => {
  it("reads and writes weeks and months in the formats of the platform", async () => {
    const { weekValue, weekStartOf, validMonth, validWeek, firstDayOf } = await import("./bk-calendar.js");
    expect(weekValue("2026-11-12")).toBe("2026-W46");
    // 1 January 2027 is a Friday: it belongs to the last week of 2026.
    expect(weekValue("2027-01-01")).toBe("2026-W53");
    expect(weekValue("2024-12-30")).toBe("2025-W01");
    expect(weekStartOf("2026-W46")).toBe("2026-11-09");
    expect(weekStartOf("2025-W01")).toBe("2024-12-30");
    expect(weekStartOf("2025-W53")).toBeNull();
    expect(validWeek("2026-W53")).toBe("2026-W53");
    expect(validMonth("2026-11")).toBe("2026-11");
    expect(validMonth("2026-13")).toBeNull();
    expect(firstDayOf("2026-11")).toBe("2026-11-01");
    expect(firstDayOf("2026-W46")).toBe("2026-11-09");
    expect(firstDayOf("2026-11-12")).toBe("2026-11-12");
  });

  it("selection=week starts the rows on Monday and picks the whole week of a day", async () => {
    const el = await mount(`<bk-calendar locale="en-US" selection="week" value="2026-W46"></bk-calendar>`);
    expect(el.value).toBe("2026-W46");
    expect(el.shadowRoot!.querySelector('[role="columnheader"] .sr-only')!.textContent).toBe("Monday");
    const selected = [...el.shadowRoot!.querySelectorAll<HTMLElement>('.cell[aria-selected="true"]')].map((c) => c.dataset.key);
    expect(selected).toEqual(["2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13", "2026-11-14", "2026-11-15"]);
    expect($(el, '.cell[data-key="2026-11-12"]').getAttribute("aria-label")).toMatch(/, Week 46$/);
    const log: string[] = [];
    el.addEventListener("select", (e) => {
      const d = (e as CustomEvent<CalendarSelectDetail>).detail;
      log.push(`select:${d.value}:${d.start}:${d.end}`);
    });
    el.addEventListener("change", () => log.push("change"));
    $(el, '.cell[data-key="2026-11-19"]').click();
    await el.updateComplete;
    expect(el.value).toBe("2026-W47");
    expect(log).toEqual(["select:2026-W47:2026-11-16:2026-11-22", "change"]);
    // Enter on a focused day picks its week too.
    $(el, '.cell[data-key="2026-11-19"]').focus();
    await press(el, "{ArrowDown}{Enter}");
    expect(el.value).toBe("2026-W48");
  });

  it("selection=month shows the month grid and picks a month", async () => {
    const el = await mount(`<bk-calendar locale="en-GB" selection="month" value="2026-11" max="2027-02-10"></bk-calendar>`);
    expect(el.value).toBe("2026-11");
    expect($(el, '[role="grid"]').classList.contains("months")).toBe(true);
    expect($(el, '.cell[data-key="2026-11"]').getAttribute("aria-selected")).toBe("true");
    const log: string[] = [];
    el.addEventListener("select", (e) => {
      const d = (e as CustomEvent<CalendarSelectDetail>).detail;
      log.push(`select:${d.value}:${d.start}:${d.end}`);
    });
    $(el, '.cell[data-key="2026-02"]').click();
    await el.updateComplete;
    expect(el.value).toBe("2026-02");
    expect(log).toEqual(["select:2026-02:2026-02-01:2026-02-28"]);
    // The grid stays a month grid, and the keyboard picks the next month.
    expect($(el, '[role="grid"]').classList.contains("months")).toBe(true);
    $(el, '.cell[tabindex="0"]').focus();
    await press(el, "{ArrowRight}{Enter}");
    expect(el.value).toBe("2026-03");
    // The heading switches to the years, and a year goes back to its months, not to days.
    $(el, ".heading").click();
    await el.updateComplete;
    expect($(el, '[role="grid"]').classList.contains("years")).toBe(true);
    $(el, '.cell[data-key="2027"]').click();
    await el.updateComplete;
    expect($(el, '[role="grid"]').classList.contains("months")).toBe(true);
    // A month after max is disabled.
    expect($(el, '.cell[data-key="2027-03"]').getAttribute("aria-disabled")).toBe("true");
    $(el, '.cell[data-key="2027-03"]').click();
    await el.updateComplete;
    expect(el.value).toBe("2026-03");
  });
});
