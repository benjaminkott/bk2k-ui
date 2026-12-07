import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-calendar-month.js";
import type { BkCalendarMonth, CalendarMonthMoveDetail, CalendarMonthSelectDetail } from "./bk-calendar-month.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string, width = "900px"): Promise<BkCalendarMonth> {
  const host = document.createElement("div");
  host.style.inlineSize = width;
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-calendar-month")!;
  await el.updateComplete;
  return el;
}
const $ = (el: BkCalendarMonth, sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel)!;
const $$ = (el: BkCalendarMonth, sel: string) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(sel)];
const day = (el: BkCalendarMonth, iso: string) => $(el, `.day[data-day="${iso}"]`);
const focused = (el: BkCalendarMonth) => el.shadowRoot!.activeElement as HTMLElement | null;
async function press(el: BkCalendarMonth, keys: string) {
  await userEvent.keyboard(keys);
  await el.updateComplete;
  await el.updateComplete;
}
const base = `value="2026-11-12" locale="en-GB"`;
const events = `<bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30">Standup</bk-calendar-event>
  <bk-calendar-event start="2026-11-27" end="2026-12-02" tone="success">Offsite</bk-calendar-event>
  <bk-calendar-event start="2026-11-10T22:00" end="2026-11-11T02:00" tone="info">Night shift</bk-calendar-event>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-calendar-month", () => {
  it("shows whole weeks from the week start of the locale, today and the neighbouring days", async () => {
    const el = await mount(`<bk-calendar-month ${base}></bk-calendar-month>`);
    expect($(el, "#title").textContent).toBe("November 2026");
    expect($(el, '[role="grid"]').getAttribute("aria-labelledby")).toBe("title");
    // November 2026 starts on a Sunday: the Monday rows run from 26 October to 6 December.
    const days = $$(el, ".day");
    expect(days.length).toBe(42);
    expect(days[0].dataset.day).toBe("2026-10-26");
    expect(days[0].classList.contains("muted")).toBe(true);
    expect($(el, '[role="columnheader"] .sr-only').textContent).toBe("Monday");
    expect(day(el, "2026-11-12").getAttribute("tabindex")).toBe("0");
    expect($$(el, '.day[tabindex="0"]').length).toBe(1);
    const sunday = await mount(`<bk-calendar-month ${base} first-day="0"></bk-calendar-month>`);
    expect($$(sunday, ".day")[0].dataset.day).toBe("2026-11-01");
    expect($$(sunday, ".day").length).toBe(35);
  });

  it("draws an event as a bar over the days that it covers, also across rows", async () => {
    const el = await mount(`<bk-calendar-month ${base}>${events}</bk-calendar-month>`);
    const bars = $$(el, ".event");
    const offsite = bars.filter((b) => b.textContent!.includes("Offsite"));
    // 27 November to 2 December: Friday to Sunday, then Monday to Wednesday.
    expect(offsite.map((b) => b.style.gridColumn)).toEqual(["5 / span 3", "1 / span 3"]);
    expect(offsite[0].classList.contains("after")).toBe(true);
    expect(offsite[1].classList.contains("before")).toBe(true);
    expect(offsite[0].getAttribute("aria-label")).toBe("Offsite, 27 November – 2 December 2026, All day");
    const standup = bars.find((b) => b.textContent!.includes("Standup"))!;
    expect(standup.querySelector(".event-time")!.textContent).toBe("9:00");
    // The name starts with the visible text (WCAG 2.5.3).
    expect(standup.getAttribute("aria-label")).toMatch(/^9:00 Standup, 24 November 2026/);
    // A timed event that runs past midnight covers two days.
    const night = bars.find((b) => b.textContent!.includes("Night shift"))!;
    expect(night.style.gridColumn).toBe("2 / span 2");
    expect(day(el, "2026-11-11").getAttribute("aria-label")).toBe("Wednesday, 11 November 2026, 1 event");
    // The bar is as wide as its days.
    const r = offsite[0].getBoundingClientRect();
    const a = day(el, "2026-11-27").getBoundingClientRect(), b = day(el, "2026-11-29").getBoundingClientRect();
    expect(Math.abs(r.left - a.left)).toBeLessThan(8);
    expect(Math.abs(r.right - b.right)).toBeLessThan(1);
  });

  it("puts events in lanes and shows '+N more' with a popup of the day", async () => {
    const many = [1, 2, 3, 4, 5].map((i) => `<bk-calendar-event start="2026-11-18T0${i}:00" end="2026-11-18T0${i}:30">Item ${i}</bk-calendar-event>`).join("");
    const el = await mount(`<bk-calendar-month ${base} max-events="3">${many}</bk-calendar-month>`);
    expect($$(el, ".event").length).toBe(2);
    const lanes = $$(el, ".event").map((b) => b.style.getPropertyValue("--_bk-calendar-month-lane"));
    expect(lanes).toEqual(["0", "1"]);
    // `max-events` sets the rows of bars: two rows make a lower day.
    const two = await mount(`<bk-calendar-month ${base} max-events="2"></bk-calendar-month>`);
    expect(day(two, "2026-11-18").getBoundingClientRect().height).toBeLessThan(day(el, "2026-11-18").getBoundingClientRect().height);
    const more = $(el, ".more");
    expect(more.textContent!.trim()).toBe("+3 more");
    expect(more.getAttribute("aria-label")).toBe("Show 3 more events, Wednesday, 18 November 2026");
    more.click();
    await el.updateComplete;
    await el.updateComplete;
    const pop = $(el, "[popover]");
    expect(pop.matches(":popover-open")).toBe(true);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    expect($$(el, "[popover] .item").map((i) => i.querySelector(".item-title")!.textContent)).toEqual(["Item 1", "Item 2", "Item 3", "Item 4", "Item 5"]);
    expect(focused(el)?.classList.contains("item")).toBe(true);
    // An event in the popup fires select, closes the popup and returns the focus.
    const log: CalendarMonthSelectDetail[] = [];
    el.addEventListener("select", (e) => log.push((e as CustomEvent<CalendarMonthSelectDetail>).detail));
    $$(el, "[popover] .item")[4].click();
    await settle();
    await el.updateComplete;
    expect(log[0].event?.textContent).toBe("Item 5");
    expect(log[0].start).toBe("2026-11-18T05:00");
    expect(pop.matches(":popover-open")).toBe(false);
    expect(focused(el)).toBe(more);
  });

  it("moves with the APG grid keys and the month changes at its edges", async () => {
    const el = await mount(`<bk-calendar-month ${base}></bk-calendar-month>`);
    const changes: string[] = [];
    el.addEventListener("change", () => changes.push(el.value));
    day(el, "2026-11-12").focus();
    await press(el, "{ArrowRight}");
    expect(focused(el)?.dataset.day).toBe("2026-11-13");
    await press(el, "{ArrowDown}");
    expect(focused(el)?.dataset.day).toBe("2026-11-20");
    await press(el, "{Home}");
    expect(focused(el)?.dataset.day).toBe("2026-11-16");
    await press(el, "{End}");
    expect(focused(el)?.dataset.day).toBe("2026-11-22");
    await press(el, "{Control>}{End}{/Control}");
    expect(focused(el)?.dataset.day).toBe("2026-11-30");
    // 6 December is still in the grid: the month stays.
    await press(el, "{ArrowDown}");
    expect(focused(el)?.dataset.day).toBe("2026-12-07");
    expect(changes).toEqual(["2026-12-07"]);
    expect($(el, "#title").textContent).toBe("December 2026");
    await press(el, "{PageUp}");
    expect(focused(el)?.dataset.day).toBe("2026-11-07");
    expect($(el, "#title").textContent).toBe("November 2026");
  });

  it("mirrors the arrow keys in right-to-left text", async () => {
    const el = await mount(`<div dir="rtl"><bk-calendar-month ${base}></bk-calendar-month></div>`);
    day(el, "2026-11-12").focus();
    await press(el, "{ArrowLeft}");
    expect(focused(el)?.dataset.day).toBe("2026-11-13");
  });

  it("chooses a day or several days with a cancelable select", async () => {
    const el = await mount(`<bk-calendar-month ${base}></bk-calendar-month>`);
    const log: string[] = [];
    el.addEventListener("select", (e) => {
      const d = (e as CustomEvent<CalendarMonthSelectDetail>).detail;
      log.push(`${d.start}/${d.end}`);
    });
    day(el, "2026-11-12").focus();
    await press(el, "{Enter}");
    expect(log).toEqual(["2026-11-12T00:00/2026-11-13T00:00"]);
    expect(day(el, "2026-11-12").getAttribute("aria-selected")).toBe("true");
    await press(el, "{Shift>}{ArrowRight}{ArrowRight}{/Shift}{Enter}");
    expect(log[1]).toBe("2026-11-12T00:00/2026-11-15T00:00");
    expect($$(el, '.day[aria-selected="true"]').map((d) => d.dataset.day)).toEqual(["2026-11-12", "2026-11-13", "2026-11-14"]);
    await press(el, "{Escape}");
    expect($$(el, '.day[aria-selected="true"]').length).toBe(0);
    el.addEventListener("select", (e) => e.preventDefault());
    day(el, "2026-11-20").click();
    await el.updateComplete;
    expect(log[2]).toBe("2026-11-20T00:00/2026-11-21T00:00");
    expect($$(el, '.day[aria-selected="true"]').length).toBe(0);
  });

  it("fires select with the event when the user activates a bar, but not for a disabled event", async () => {
    const el = await mount(`<bk-calendar-month ${base}>${events}
      <bk-calendar-event start="2026-11-05T10:00" end="2026-11-05T11:00" disabled>Locked</bk-calendar-event></bk-calendar-month>`);
    const log: CalendarMonthSelectDetail[] = [];
    el.addEventListener("select", (e) => log.push((e as CustomEvent<CalendarMonthSelectDetail>).detail));
    const bars = $$(el, ".event");
    bars.find((b) => b.textContent!.includes("Standup"))!.click();
    bars.find((b) => b.textContent!.includes("Locked"))!.click();
    expect(log.length).toBe(1);
    expect(log[0].start).toBe("2026-11-24T09:00");
    expect(log[0].end).toBe("2026-11-24T09:30");
  });

  it("shows dots and the list of the focused day in a narrow container", async () => {
    const el = await mount(`<bk-calendar-month ${base}>${events}</bk-calendar-month>`, "360px");
    expect(getComputedStyle($(el, ".events")).display).toBe("none");
    expect(getComputedStyle($(el, ".agenda")).display).toBe("block");
    expect(getComputedStyle(day(el, "2026-11-24").querySelector(".dots")!).display).toBe("flex");
    // A tap shows the events of the day and does not choose it; a second tap chooses it.
    const log: string[] = [];
    el.addEventListener("select", (e) => log.push((e as CustomEvent<CalendarMonthSelectDetail>).detail.start));
    await userEvent.click(day(el, "2026-11-24"));
    await el.updateComplete;
    expect(log).toEqual([]);
    expect($(el, "#agenda-title").textContent).toBe("Tuesday, 24 November 2026");
    expect($$(el, ".agenda .item-title").map((t) => t.textContent)).toEqual(["Standup"]);
    expect($(el, ".agenda .item").getAttribute("aria-label")).toMatch(/^Standup 0?9:00\s*–\s*0?9:30, Tuesday, 24 November 2026$/);
    await userEvent.click(day(el, "2026-11-24"));
    await el.updateComplete;
    expect(log).toEqual(["2026-11-24T00:00"]);
    await userEvent.click(day(el, "2026-11-25"));
    await el.updateComplete;
    expect($(el, ".agenda .empty").textContent).toBe("No events");
  });

  it("moves the month with the buttons and fires change", async () => {
    const el = await mount(`<bk-calendar-month ${base}></bk-calendar-month>`);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    const [prev, , next] = $$(el, "bk-button");
    next.click();
    await el.updateComplete;
    expect($(el, "#title").textContent).toBe("December 2026");
    prev.click();
    prev.click();
    await el.updateComplete;
    expect($(el, "#title").textContent).toBe("October 2026");
    expect(changes).toBe(3);
  });
});

describe("bk-calendar-month move", () => {
  const moveEvents = `<bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30">Standup</bk-calendar-event>
    <bk-calendar-event start="2026-11-27" end="2026-12-02" tone="success">Offsite</bk-calendar-event>
    <bk-calendar-event start="2026-11-17T14:00" end="2026-11-17T15:00" fixed>Audit</bk-calendar-event>`;
  const bar = (el: BkCalendarMonth, title: string) => $$(el, ".event").find((b) => b.textContent!.includes(title))!;
  const centre = (e: Element) => {
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  function pointer(target: EventTarget, type: string, x: number, y: number) {
    target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 3, pointerType: "mouse", isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
  }
  /** Presses the bar of `title` and drags it to the day `to`. The test page is narrower than the calendar: use days up to Wednesday. */
  async function drag(el: BkCalendarMonth, title: string, to: string, release = true) {
    const b = bar(el, title);
    const r = b.getBoundingClientRect();
    const from = { x: r.left + 6, y: r.top + r.height / 2 };
    pointer(b, "pointerdown", from.x, from.y);
    pointer(b, "pointermove", from.x + 8, from.y);
    await el.updateComplete;
    const target = centre(day(el, to));
    pointer(b, "pointermove", target.x, target.y);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await el.updateComplete;
    if (release) pointer(b, "pointerup", target.x, target.y);
    await el.updateComplete;
    return b;
  }
  const moves = (el: BkCalendarMonth) => {
    const log: CalendarMonthMoveDetail[] = [];
    el.addEventListener("move", (e) => log.push((e as CustomEvent<CalendarMonthMoveDetail>).detail));
    return log;
  };

  it("pointer: drags an event to another day with a preview; the time of day stays", async () => {
    const el = await mount(`<bk-calendar-month ${base} movable uncontrolled>${moveEvents}</bk-calendar-month>`);
    const log = moves(el);
    const b = await drag(el, "Standup", "2026-11-25", false);
    expect(b.classList.contains("dragging")).toBe(true);
    const preview = $(el, "[part=preview]");
    expect(preview.textContent).toContain("Standup");
    expect(preview.style.gridColumn).toBe("3 / span 1");
    const target = centre(day(el, "2026-11-25"));
    pointer(b, "pointerup", target.x, target.y);
    await el.updateComplete;
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ start: "2026-11-25T09:00", end: "2026-11-25T09:30", oldStart: "2026-11-24T09:00", oldEnd: "2026-11-24T09:30" });
    const standup = el.querySelector("bk-calendar-event")!;
    expect(log[0].event).toBe(standup);
    expect(standup.getAttribute("start")).toBe("2026-11-25T09:00");
    await settle();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=preview]")).toBeNull();
    expect(bar(el, "Standup").style.gridColumn).toBe("3 / span 1");
  });

  it("without uncontrolled, the app sets the times; a cancelled move keeps the event", async () => {
    const el = await mount(`<bk-calendar-month ${base} movable>${moveEvents}</bk-calendar-month>`);
    const log = moves(el);
    await drag(el, "Standup", "2026-11-25");
    expect(log[0].start).toBe("2026-11-25T09:00");
    expect(el.querySelector("bk-calendar-event")!.start).toBe("2026-11-24T09:00");
    const ctrl = await mount(`<bk-calendar-month ${base} movable uncontrolled>${moveEvents}</bk-calendar-month>`);
    ctrl.addEventListener("move", (e) => e.preventDefault());
    await drag(ctrl, "Standup", "2026-11-25");
    expect(ctrl.querySelector("bk-calendar-event")!.getAttribute("start")).toBe("2026-11-24T09:00");
  });

  it("a multi-day event keeps its length and stays a whole-day event", async () => {
    const el = await mount(`<bk-calendar-month ${base} movable>${moveEvents}</bk-calendar-month>`);
    const log = moves(el);
    await drag(el, "Offsite", "2026-11-25");
    expect(log[0]).toMatchObject({ start: "2026-11-25", end: "2026-11-30" });
  });

  it("keyboard: Ctrl+X picks up, the arrow keys choose the days, Enter drops and the focus stays on the event", async () => {
    const el = await mount(`<bk-calendar-month ${base} movable uncontrolled>${moveEvents}</bk-calendar-month>`);
    const log = moves(el);
    expect(bar(el, "Standup").getAttribute("aria-description")).toContain("X");
    expect(bar(el, "Audit").hasAttribute("aria-description")).toBe(false);
    bar(el, "Standup").focus();
    await press(el, "{Control>}x{/Control}");
    expect(bar(el, "Standup").classList.contains("dragging")).toBe(true);
    await press(el, "{ArrowRight}{ArrowRight}{ArrowUp}");
    expect($(el, "[part=preview]").style.gridRow).toBe("4");
    await press(el, "{Enter}");
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ start: "2026-11-19T09:00", end: "2026-11-19T09:30" });
    await new Promise((r) => requestAnimationFrame(r));
    await el.updateComplete;
    expect(focused(el)?.textContent).toContain("Standup");
  });

  it("Escape cancels a keyboard move and a pointer drag", async () => {
    const el = await mount(`<bk-calendar-month ${base} movable uncontrolled>${moveEvents}</bk-calendar-month>`);
    const log = moves(el);
    bar(el, "Standup").focus();
    await press(el, "{Control>}x{/Control}{ArrowRight}{Escape}");
    expect(el.shadowRoot!.querySelector("[part=preview]")).toBeNull();
    const b = await drag(el, "Standup", "2026-11-26", false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    pointer(b, "pointerup", 0, 0);
    await el.updateComplete;
    expect(log).toEqual([]);
    expect(b.classList.contains("dragging")).toBe(false);
    expect(el.querySelector("bk-calendar-event")!.getAttribute("start")).toBe("2026-11-24T09:00");
  });

  it("a fixed or disabled event, and a calendar without movable, do not move", async () => {
    const el = await mount(`<bk-calendar-month ${base} movable>${moveEvents.replace(">Standup", " disabled>Standup")}</bk-calendar-month>`);
    const log = moves(el);
    await drag(el, "Audit", "2026-11-19");
    await drag(el, "Standup", "2026-11-26");
    bar(el, "Audit").focus();
    await press(el, "{Control>}x{/Control}{ArrowRight}{Enter}");
    const plain = await mount(`<bk-calendar-month ${base}>${moveEvents}</bk-calendar-month>`);
    const plainLog = moves(plain);
    await drag(plain, "Offsite", "2026-11-25");
    expect(log).toEqual([]);
    expect(plainLog).toEqual([]);
  });

  it("the arrow keys follow the writing direction", async () => {
    const el = await mount(`<div dir="rtl"><bk-calendar-month ${base} movable>${moveEvents}</bk-calendar-month></div>`);
    const log = moves(el);
    bar(el, "Standup").focus();
    await press(el, "{Control>}x{/Control}{ArrowLeft}{Enter}");
    expect(log[0].start).toBe("2026-11-25T09:00");
  });

  it("keeps the form of a time with an offset, also across a change of the summer time", async () => {
    const el = await mount(`<bk-calendar-month value="2026-10-12" locale="en-GB" time-zone="Europe/Berlin" movable>
      <bk-calendar-event start="2026-10-23T07:00Z" end="2026-10-23T08:00Z">Sync</bk-calendar-event>
      <bk-calendar-event start="2026-10-24T09:00+02:00" end="2026-10-24T10:00+02:00">Call</bk-calendar-event></bk-calendar-month>`);
    const log = moves(el);
    bar(el, "Sync").focus();
    await press(el, "{Control>}x{/Control}{ArrowRight}{ArrowRight}{Enter}");
    // 09:00 in Berlin stays 09:00: the summer time ends on 25 October, so the UTC time is one hour later.
    expect(log[0]).toMatchObject({ start: "2026-10-25T08:00Z", end: "2026-10-25T09:00Z" });
    bar(el, "Call").focus();
    await press(el, "{Control>}x{/Control}{ArrowRight}{Enter}");
    expect(log[1]).toMatchObject({ start: "2026-10-25T10:00+02:00", end: "2026-10-25T11:00+02:00" });
  });
});
