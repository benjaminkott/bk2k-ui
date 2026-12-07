import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-calendar-week.js";
import type { BkCalendarWeek, CalendarWeekMoveDetail } from "./bk-calendar-week.js";
import { todayIso, addDays } from "./bk-calendar.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkCalendarWeek> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-calendar-week")!;
  await el.updateComplete;
  return el;
}
const cell = (el: BkCalendarWeek, d: number, s: number) => el.shadowRoot!.querySelector<HTMLElement>(`.cell[data-d="${d}"][data-s="${s}"]`)!;
const focused = (el: BkCalendarWeek) => el.shadowRoot!.activeElement as HTMLElement | null;
async function press(el: BkCalendarWeek, keys: string) {
  await userEvent.keyboard(keys);
  await el.updateComplete;
  await el.updateComplete;
}
const week = `<bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30" tone="accent">Standup</bk-calendar-event>
  <bk-calendar-event start="2026-11-24T10:00" end="2026-11-24T12:00" tone="info">Review</bk-calendar-event>
  <bk-calendar-event start="2026-11-24T10:30" end="2026-11-24T11:00" tone="success">Interview</bk-calendar-event>`;
const base = `value="2026-11-24" locale="en-GB" start-hour="8" end-hour="18" step="30"`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-calendar-week", () => {
  it("shows seven days from the week start of the locale, with named headers and a title", async () => {
    const el = await mount(`<bk-calendar-week ${base}></bk-calendar-week>`);
    const heads = [...el.shadowRoot!.querySelectorAll('[part="day"]')].map((h) => h.querySelector(".sr-only")!.textContent);
    expect(heads.length).toBe(7);
    expect(heads[0]).toContain("Monday, 23 November 2026");
    expect(heads[6]).toContain("Sunday, 29 November 2026");
    expect(el.shadowRoot!.querySelector("#title")!.textContent).toContain("23");
    expect(el.shadowRoot!.querySelector('[role="grid"]')!.getAttribute("aria-labelledby")).toBe("title");
    // 8:00 to 18:00 in 30 minute slots.
    expect(el.shadowRoot!.querySelectorAll(".cell").length).toBe(20 * 7);
  });

  it("starts at `value` with fewer days, and `first-day` moves the week start", async () => {
    const day = await mount(`<bk-calendar-week ${base} days="1"></bk-calendar-week>`);
    expect(day.shadowRoot!.querySelectorAll('[part="day"]').length).toBe(1);
    expect(day.shadowRoot!.querySelector('[part="day"] .sr-only')!.textContent).toContain("Tuesday, 24 November 2026");
    const sun = await mount(`<bk-calendar-week ${base} first-day="0"></bk-calendar-week>`);
    expect(sun.shadowRoot!.querySelector('[part="day"] .sr-only')!.textContent).toContain("Sunday, 22 November 2026");
  });

  it("puts an event in the right rows and lets overlapping events share the column", async () => {
    const el = await mount(`<bk-calendar-week ${base}>${week}</bk-calendar-week>`);
    const events = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".event")];
    expect(events.map((e) => [e.querySelector(".event-title")!.textContent, e.querySelector(".event-time")!.textContent])).toEqual([
      ["Standup", "09:00–09:30"], ["Review", "10:00–12:00"], ["Interview", "10:30–11:00"]]);
    const total = 10 * 60;
    expect(events[0].style.insetBlockStart).toBe(`${(60 / total) * 100}%`);
    expect(events[0].style.blockSize).toBe(`${(30 / total) * 100}%`);
    // The review and the interview overlap: two lanes, half width each, side by side, apart (no overlap).
    const lane = events[1].parentElement!.getBoundingClientRect();
    const r1 = events[1].getBoundingClientRect(), r2 = events[2].getBoundingClientRect(), r0 = events[0].getBoundingClientRect();
    expect(Math.abs(r1.width - r2.width)).toBeLessThan(1);
    expect(r1.width).toBeLessThanOrEqual(lane.width / 2 + 0.5);
    expect(r1.width).toBeGreaterThan(lane.width / 2 - 8);
    expect(r2.left - r1.right).toBeGreaterThanOrEqual(-0.5);
    // The standup stands alone: full width, inside the lane.
    expect(r0.width).toBeLessThanOrEqual(lane.width + 0.5);
    expect(r0.width).toBeGreaterThan(lane.width - 8);
    expect(events[0].classList.contains("accent")).toBe(true);
    expect(events[1].classList.contains("info")).toBe(true);
  });

  it("clips an event that runs over the visible hours and drops one outside them", async () => {
    const el = await mount(`<bk-calendar-week ${base}>
      <bk-calendar-event start="2026-11-24T07:00" end="2026-11-24T09:00">Early</bk-calendar-event>
      <bk-calendar-event start="2026-11-24T19:00" end="2026-11-24T20:00">Late</bk-calendar-event></bk-calendar-week>`);
    const events = el.shadowRoot!.querySelectorAll<HTMLElement>(".event");
    expect(events.length).toBe(1);
    expect(events[0].style.insetBlockStart).toBe("0%");
  });

  it("shows the now line only in today's column and only inside the visible hours", async () => {
    const today = todayIso();
    const now = new Date();
    const inView = await mount(`<bk-calendar-week value="${today}" locale="en-GB" start-hour="0" end-hour="24"></bk-calendar-week>`);
    expect(inView.shadowRoot!.querySelector(".now")).not.toBeNull();
    const column = inView.shadowRoot!.querySelector<HTMLElement>(".now")!.parentElement!.style.gridColumn;
    const todayIndex = [...inView.shadowRoot!.querySelectorAll('[part="day"]')].findIndex((h) => h.getAttribute("aria-current") === "date");
    expect(column).toBe(String(todayIndex + 1));
    // An hour window that does not hold the current time has no line.
    const h = now.getHours();
    const out = await mount(`<bk-calendar-week value="${today}" locale="en-GB" start-hour="${(h + 3) % 24 < 22 ? (h + 3) % 24 : 0}" end-hour="${(h + 3) % 24 < 22 ? (h + 3) % 24 + 1 : 1}"></bk-calendar-week>`);
    expect(out.shadowRoot!.querySelector(".now")).toBeNull();
    const elsewhere = await mount(`<bk-calendar-week value="${addDays(today, 14)}" locale="en-GB" start-hour="0" end-hour="24"></bk-calendar-week>`);
    expect(elsewhere.shadowRoot!.querySelector(".now")).toBeNull();
  });

  it("moves between slots with the arrow keys (one Tab stop) and stays inside the grid", async () => {
    const el = await mount(`<bk-calendar-week ${base}></bk-calendar-week>`);
    expect(el.shadowRoot!.querySelectorAll('.cell[tabindex="0"]').length).toBe(1);
    el.focus();
    await el.updateComplete;
    const start = focused(el)!;
    const d0 = +start.dataset.d!, s0 = +start.dataset.s!;
    await press(el, "{ArrowDown}");
    expect([+focused(el)!.dataset.d!, +focused(el)!.dataset.s!]).toEqual([d0, s0 + 1]);
    await press(el, "{ArrowRight}");
    expect(+focused(el)!.dataset.d!).toBe(Math.min(6, d0 + 1));
    await press(el, "{Home}");
    expect(+focused(el)!.dataset.d!).toBe(0);
    await press(el, "{Control>}{End}{/Control}");
    expect([+focused(el)!.dataset.d!, +focused(el)!.dataset.s!]).toEqual([6, 19]);
    await press(el, "{ArrowDown}{ArrowRight}");
    expect([+focused(el)!.dataset.d!, +focused(el)!.dataset.s!]).toEqual([6, 19]);
    expect(el.shadowRoot!.querySelectorAll('.cell[tabindex="0"]').length).toBe(1);
  });

  it("fires a cancelable select with the slot on Enter, and marks the range unless cancelled", async () => {
    const el = await mount(`<bk-calendar-week ${base}></bk-calendar-week>`);
    const got: { start: string; end: string }[] = [];
    el.addEventListener("select", (e) => got.push((e as CustomEvent).detail));
    cell(el, 1, 3).focus();
    await press(el, "{Enter}");
    expect(got.at(-1)).toEqual({ start: "2026-11-24T09:30", end: "2026-11-24T10:00" });
    expect(cell(el, 1, 3).getAttribute("aria-selected")).toBe("true");
    await press(el, "{Escape}");
    expect(cell(el, 1, 3).getAttribute("aria-selected")).toBe("false");
    el.addEventListener("select", (e) => e.preventDefault());
    await press(el, "{Enter}");
    expect(cell(el, 1, 3).getAttribute("aria-selected")).toBe("false");
  });

  it("extends a range with Shift + arrows, then Enter chooses it", async () => {
    const el = await mount(`<bk-calendar-week ${base}></bk-calendar-week>`);
    const got: { start: string; end: string }[] = [];
    el.addEventListener("select", (e) => got.push((e as CustomEvent).detail));
    cell(el, 1, 2).focus();
    await press(el, "{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
    expect(cell(el, 1, 2).getAttribute("aria-selected")).toBe("true");
    expect(cell(el, 1, 4).getAttribute("aria-selected")).toBe("true");
    expect(cell(el, 1, 5).getAttribute("aria-selected")).toBe("false");
    await press(el, "{Enter}");
    expect(got.at(-1)).toEqual({ start: "2026-11-24T09:00", end: "2026-11-24T10:30" });
  });

  it("chooses a slot with a click, a range with Shift + click and with a mouse drag", async () => {
    const el = await mount(`<bk-calendar-week ${base}></bk-calendar-week>`);
    const got: { start: string; end: string }[] = [];
    el.addEventListener("select", (e) => got.push((e as CustomEvent).detail));
    cell(el, 0, 4).click();
    expect(got.at(-1)).toEqual({ start: "2026-11-23T10:00", end: "2026-11-23T10:30" });
    cell(el, 0, 8).dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, shiftKey: true }));
    expect(got.at(-1)).toEqual({ start: "2026-11-23T10:00", end: "2026-11-23T12:30" });
    const down = (c: HTMLElement) => c.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0, pointerType: "mouse", isPrimary: true }));
    const over = (c: HTMLElement) => c.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, composed: true, pointerType: "mouse" }));
    down(cell(el, 2, 1));
    over(cell(el, 2, 2));
    over(cell(el, 2, 3));
    cell(el, 2, 3).dispatchEvent(new PointerEvent("pointerup", { bubbles: true, composed: true, pointerType: "mouse" }));
    await el.updateComplete;
    expect(got.at(-1)).toEqual({ start: "2026-11-25T08:30", end: "2026-11-25T10:00" });
    // The click that follows a drag does not choose a second time.
    const n = got.length;
    cell(el, 2, 3).click();
    expect(got.length).toBe(n);
  });

  it("fires select with the event when an event block is activated", async () => {
    const el = await mount(`<bk-calendar-week ${base}>${week}</bk-calendar-week>`);
    let detail: { start: string; end: string; event?: Element } | undefined;
    el.addEventListener("select", (e) => (detail = (e as CustomEvent).detail));
    el.shadowRoot!.querySelectorAll<HTMLElement>(".event")[1].click();
    expect(detail!.start).toBe("2026-11-24T10:00");
    expect(detail!.event!.textContent).toBe("Review");
  });

  it("moves the week with the buttons and PageUp and PageDown, and fires change", async () => {
    const el = await mount(`<bk-calendar-week ${base}></bk-calendar-week>`);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    el.shadowRoot!.querySelector<HTMLElement>('bk-button[label="Next week"]')!.click();
    await el.updateComplete;
    expect(el.value).toBe("2026-12-01");
    cell(el, 0, 0).focus();
    await press(el, "{PageUp}");
    expect(el.value).toBe("2026-11-24");
    el.shadowRoot!.querySelectorAll<HTMLElement>('[part="nav"]')[1].click();
    await el.updateComplete;
    expect(el.value).toBe(todayIso());
    expect(changes).toBe(3);
  });

  it("marks today in the header with aria-current", async () => {
    const el = await mount(`<bk-calendar-week value="${todayIso()}" locale="en-GB"></bk-calendar-week>`);
    expect(el.shadowRoot!.querySelectorAll('[part="day"][aria-current="date"]').length).toBe(1);
  });
});

describe("bk-calendar-week time zone", () => {
  it("shows an event with an offset in the zone and reads today in it", async () => {
    const el = await mount(`<bk-calendar-week value="2026-11-24" locale="en-GB" start-hour="8" end-hour="18" time-zone="Europe/Berlin">
      <bk-calendar-event start="2026-11-24T08:00Z" end="2026-11-24T09:00Z">Sync</bk-calendar-event></bk-calendar-week>`);
    const time = el.shadowRoot!.querySelector(".event-time")!.textContent!;
    // 08:00 UTC is 09:00 in Berlin.
    expect(time).toMatch(/09:00/);
    expect(time).toMatch(/10:00/);
  });
});

describe("bk-calendar-week move", () => {
  // Two days (24 and 25 November) fit the width of the test page.
  const two = `value="2026-11-24" days="2" locale="en-GB" start-hour="8" end-hour="18" step="30"`;
  const moveEvents = `<bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30">Standup</bk-calendar-event>
    <bk-calendar-event start="2026-11-24T10:00" end="2026-11-24T12:00" tone="info">Review</bk-calendar-event>
    <bk-calendar-event start="2026-11-25T14:00" end="2026-11-25T15:00" fixed>Board</bk-calendar-event>`;
  const block = (el: BkCalendarWeek, title: string) =>
    [...el.shadowRoot!.querySelectorAll<HTMLElement>(".events:not(.previews) .event")].find((b) => b.textContent!.includes(title))!;
  const centre = (e: Element) => {
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  function pointer(target: EventTarget, type: string, x: number, y: number) {
    target.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 4, pointerType: "mouse", isPrimary: true, button: 0, bubbles: true, composed: true, cancelable: true }));
  }
  /** Presses `from` at the point `at` and drags it to the centre of the slot `d`, `s`. */
  async function drag(el: BkCalendarWeek, from: Element, at: { x: number; y: number }, d: number, s: number, release = true) {
    pointer(from, "pointerdown", at.x, at.y);
    pointer(from, "pointermove", at.x, at.y + 6);
    await el.updateComplete;
    const target = centre(cell(el, d, s));
    pointer(from, "pointermove", target.x, target.y);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await el.updateComplete;
    if (release) pointer(from, "pointerup", target.x, target.y);
    await el.updateComplete;
  }
  const top = (e: Element) => {
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + 3 };
  };
  const moves = (el: BkCalendarWeek) => {
    const log: CalendarWeekMoveDetail[] = [];
    el.addEventListener("move", (e) => log.push((e as CustomEvent<CalendarWeekMoveDetail>).detail));
    return log;
  };

  it("pointer: drags an event to another day and slot with a preview; it keeps its length", async () => {
    const el = await mount(`<bk-calendar-week ${two} movable uncontrolled>${moveEvents}</bk-calendar-week>`);
    const log = moves(el);
    const standup = block(el, "Standup");
    await drag(el, standup, top(standup), 1, 4, false);
    expect(standup.classList.contains("dragging")).toBe(true);
    const preview = el.shadowRoot!.querySelector<HTMLElement>("[part=preview]")!;
    expect(preview.textContent).toMatch(/Standup\s*10:00/);
    expect(preview.parentElement).toBe(el.shadowRoot!.querySelectorAll(".previews .lane")[1]);
    const target = centre(cell(el, 1, 4));
    pointer(standup, "pointerup", target.x, target.y);
    await el.updateComplete;
    expect(log[0]).toMatchObject({ start: "2026-11-25T10:00", end: "2026-11-25T10:30", oldStart: "2026-11-24T09:00", oldEnd: "2026-11-24T09:30" });
    expect(el.querySelector("bk-calendar-event")!.getAttribute("end")).toBe("2026-11-25T10:30");
    expect(el.shadowRoot!.querySelector("[part=preview]")).toBeNull();
  });

  it("pointer: a drag of the lower edge changes the end", async () => {
    const el = await mount(`<bk-calendar-week ${two} movable>${moveEvents}</bk-calendar-week>`);
    const log = moves(el);
    const edge = block(el, "Review").querySelector("[part=resize]")!;
    await drag(el, edge, centre(edge), 0, 9);
    expect(log[0]).toMatchObject({ start: "2026-11-24T10:00", end: "2026-11-24T13:00" });
    // Without uncontrolled the app sets the times.
    expect(el.querySelectorAll("bk-calendar-event")[1].end).toBe("2026-11-24T12:00");
    expect(block(el, "Board").querySelector("[part=resize]")).toBeNull();
  });

  it("keyboard: the arrow keys move the event, Shift + arrow changes the end, Enter drops", async () => {
    const el = await mount(`<bk-calendar-week ${base} movable>${moveEvents}</bk-calendar-week>`);
    const log = moves(el);
    expect(block(el, "Standup").getAttribute("aria-description")).toContain("Shift");
    block(el, "Standup").focus();
    await press(el, "{Control>}x{/Control}{ArrowDown}{ArrowRight}{Shift>}{ArrowDown}{/Shift}");
    expect(block(el, "Standup").classList.contains("dragging")).toBe(true);
    expect(el.shadowRoot!.querySelector("[part=preview]")!.textContent).toMatch(/09:30\s*–\s*10:30/);
    await press(el, "{Enter}");
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ start: "2026-11-25T09:30", end: "2026-11-25T10:30" });
  });

  it("the property of an event draws again: the app sets the times in move", async () => {
    const el = await mount(`<bk-calendar-week ${two} movable>${moveEvents}</bk-calendar-week>`);
    el.addEventListener("move", (e) => {
      const { event, start, end } = (e as CustomEvent<CalendarWeekMoveDetail>).detail;
      event.start = start;
      event.end = end;
    });
    block(el, "Standup").focus();
    await press(el, "{Control>}x{/Control}{ArrowDown}{ArrowDown}{Enter}");
    await settle();
    await el.updateComplete;
    expect(block(el, "Standup").querySelector(".event-time")!.textContent).toMatch(/10:00\s*–\s*10:30/);
    await new Promise((r) => requestAnimationFrame(r));
    await el.updateComplete;
    expect(focused(el)?.textContent).toContain("Standup");
  });

  it("Escape cancels; a cancelled move keeps the event; a fixed event does not move", async () => {
    const el = await mount(`<bk-calendar-week ${two} movable uncontrolled>${moveEvents}</bk-calendar-week>`);
    const log = moves(el);
    block(el, "Standup").focus();
    await press(el, "{Control>}x{/Control}{ArrowDown}{Escape}");
    expect(el.shadowRoot!.querySelector("[part=preview]")).toBeNull();
    const standup = block(el, "Standup");
    await drag(el, standup, top(standup), 1, 4, false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    pointer(standup, "pointerup", 0, 0);
    await el.updateComplete;
    const board = block(el, "Board");
    await drag(el, board, top(board), 0, 4);
    board.focus();
    await press(el, "{Control>}x{/Control}{ArrowDown}{Enter}");
    expect(log).toEqual([]);
    el.addEventListener("move", (e) => e.preventDefault());
    block(el, "Standup").focus();
    await press(el, "{Control>}x{/Control}{ArrowDown}{Enter}");
    expect(log).toHaveLength(1);
    expect(el.querySelector("bk-calendar-event")!.getAttribute("start")).toBe("2026-11-24T09:00");
  });

  it("the arrow keys follow the writing direction", async () => {
    const el = await mount(`<div dir="rtl"><bk-calendar-week ${base} movable>${moveEvents}</bk-calendar-week></div>`);
    const log = moves(el);
    block(el, "Standup").focus();
    await press(el, "{Control>}x{/Control}{ArrowLeft}{Enter}");
    expect(log[0].start).toBe("2026-11-25T09:00");
  });

  it("keeps the form of a time with an offset", async () => {
    const el = await mount(`<bk-calendar-week value="2026-11-24" locale="en-GB" start-hour="8" end-hour="18" time-zone="Asia/Tokyo" movable>
      <bk-calendar-event start="2026-11-24T00:00Z" end="2026-11-24T01:00Z">Sync</bk-calendar-event>
      <bk-calendar-event start="2026-11-24T10:00:30+09:00" end="2026-11-24T11:00:30+09:00">Call</bk-calendar-event></bk-calendar-week>`);
    const log = moves(el);
    block(el, "Sync").focus();
    await press(el, "{Control>}x{/Control}{ArrowDown}{ArrowRight}{Enter}");
    expect(log[0]).toMatchObject({ start: "2026-11-25T00:30Z", end: "2026-11-25T01:30Z" });
    block(el, "Call").focus();
    await press(el, "{Control>}x{/Control}{ArrowUp}{Enter}");
    expect(log[1]).toMatchObject({ start: "2026-11-24T09:30:30+09:00", end: "2026-11-24T10:30:30+09:00" });
  });
});

