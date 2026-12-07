import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { addDays, todayIso } from "./bk-calendar.js";
import type { CalendarWeekMoveDetail } from "./bk-calendar-week.js";
import { toast } from "./bk-toast-group.js";
import "./bk-calendar-event.js";
import "./bk-calendar-week.js";
import "./bk-grid.js";
import "./bk-stack.js";

type Args = { days: number; startHour: number; endHour: number; step: number; firstDay?: number; locale: string; timeZone?: string; movable: boolean; uncontrolled?: boolean };

/** The app takes the new times of a moved event: here it sets them on the element. */
function moved(e: CustomEvent<CalendarWeekMoveDetail>) {
  const { event, start, end } = e.detail;
  event.start = start;
  event.end = end;
  toast(`Moved: ${event.textContent}, ${start} to ${end}`);
}

/** The events of a demo week: the days are relative to the Monday of the current week, so the now line shows. */
function week() {
  const today = todayIso();
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const mon = addDays(today, -((weekday + 6) % 7));
  const at = (d: number, time: string) => `${addDays(mon, d)}T${time}`;
  return html`
    <bk-calendar-event start=${at(0, "09:00")} end=${at(0, "09:30")} tone="accent">Standup</bk-calendar-event>
    <bk-calendar-event start=${at(0, "10:00")} end=${at(0, "12:00")} tone="info">Design review</bk-calendar-event>
    <bk-calendar-event start=${at(0, "10:30")} end=${at(0, "11:30")} tone="success">Interview</bk-calendar-event>
    <bk-calendar-event start=${at(1, "09:00")} end=${at(1, "09:30")} tone="accent">Standup</bk-calendar-event>
    <bk-calendar-event start=${at(1, "13:00")} end=${at(1, "15:00")} tone="warning">Release window</bk-calendar-event>
    <bk-calendar-event start=${at(2, "09:00")} end=${at(2, "09:30")} tone="accent">Standup</bk-calendar-event>
    <bk-calendar-event start=${at(2, "11:00")} end=${at(2, "12:00")} tone="neutral">1:1 with Alex</bk-calendar-event>
    <bk-calendar-event start=${at(3, "09:00")} end=${at(3, "09:30")} tone="accent">Standup</bk-calendar-event>
    <bk-calendar-event start=${at(3, "14:00")} end=${at(3, "16:30")} tone="attention">Customer workshop</bk-calendar-event>
    <bk-calendar-event start=${at(4, "09:00")} end=${at(4, "09:30")} tone="accent">Standup</bk-calendar-event>
    <bk-calendar-event start=${at(4, "15:00")} end=${at(4, "16:00")} tone="danger">Incident review</bk-calendar-event>`;
}

const meta = {
  title: "Display/Calendar Week",
  component: "bk-calendar-week",
  subcomponents: { BkCalendarEvent: "bk-calendar-event" },
  args: { days: 7, startHour: 8, endHour: 18, step: 30, locale: "en-GB", movable: false },
  argTypes: {
    // The stories set the new times in `move` (the way of an app).
    uncontrolled: { control: false },
    days: { control: { type: "number", min: 1, max: 7 } },
    startHour: { control: { type: "number", min: 0, max: 23 } },
    endHour: { control: { type: "number", min: 1, max: 24 } },
    step: { control: "inline-radio", options: [15, 30, 60] },
    // A zone name has no look on its own: the TimeZone story shows it.
    timeZone: { control: false },
    locale: { control: "select", options: ["en-GB", "en-US", "de-DE", "fr-FR", "ja-JP", "ar-EG"] },
    firstDay: { control: { type: "number", min: 0, max: 7 } },
  },
  parameters: { width: "2xl" },
  render: (a) => html`<bk-calendar-week days=${a.days} start-hour=${a.startHour} end-hour=${a.endHour} step=${a.step} locale=${a.locale}
      first-day=${ifDefined(a.firstDay)} ?movable=${a.movable} @move=${moved} @select=${(e: CustomEvent) => toast(`${e.detail.event ? "Event" : "Range"}: ${e.detail.start} to ${e.detail.end}`)}>${week()}</bk-calendar-week>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A week of events. Click or drag over slots, or use the arrow keys and Enter, to choose a range; a click on an event selects it. */
export const Playground: Story = {};

/** `days="1"` shows a single day (here with 15 minute slots). */
export const OneDay: Story = {
  name: "One day",
  parameters: { width: "md" },
  args: { days: 1, step: 15, startHour: 9, endHour: 13 },
};

/** `days="5"` starts the columns at `value`. */
export const WorkWeek: Story = {
  name: "Work week",
  args: { days: 5, startHour: 8, endHour: 17, step: 60 },
};

/** `start-hour`, `end-hour` and `step` cut the day into slots; the grid scrolls when `--bk-calendar-week-max-height` is set. */
export const Hours: Story = {
  args: { startHour: 6, endHour: 22, step: 60 },
};

/** `time-zone` reads today and the now line in that zone and shows events with an offset or `Z` in it (here 07:00 and 09:00 UTC in Tokyo). */
export const TimeZone: Story = {
  name: "Time zone",
  render: () => html`<bk-calendar-week value="2026-11-24" days="3" start-hour="6" end-hour="22" step="60" locale="en-GB" time-zone="Asia/Tokyo">
    <bk-calendar-event start="2026-11-24T07:00Z" end="2026-11-24T08:00Z" tone="accent">Standup</bk-calendar-event>
    <bk-calendar-event start="2026-11-24T09:00Z" end="2026-11-24T10:30Z" tone="info">Review</bk-calendar-event></bk-calendar-week>`,
};

/** `select` is cancelable. Here the range is marked, as it is when nobody cancels; `Escape` clears it. */
export const ChoosingARange: Story = {
  name: "Choosing a range",
  render: () => html`<bk-calendar-week locale="en-GB" @select=${(e: CustomEvent) => {
      if (!e.detail.event) toast(`New event ${e.detail.start} to ${e.detail.end}`);
    }}>${week()}</bk-calendar-week>`,
};

/**
 * `movable`: drag an event to another day or time (on touch, after a long press); it snaps to the slots and keeps its
 * length. A drag of the lower edge changes the end. With the keyboard, press Ctrl+X (⌘X) on an event: ←/→ choose the
 * day, ↑/↓ the slot, Shift + ↑/↓ the end, Enter drops, Escape cancels. The app sets `start` and `end` in `move`.
 * `fixed` keeps the "Board meeting" in place.
 */
export const Move: Story = {
  render: () => html`<bk-calendar-week value="2026-11-23" days="5" start-hour="8" end-hour="17" step="30" locale="en-GB" movable @move=${moved}>
    <bk-calendar-event start="2026-11-23T09:00" end="2026-11-23T09:30">Standup</bk-calendar-event>
    <bk-calendar-event start="2026-11-24T10:00" end="2026-11-24T11:30" tone="info">Design review</bk-calendar-event>
    <bk-calendar-event start="2026-11-25T13:00" end="2026-11-25T14:00" tone="success">Interview</bk-calendar-event>
    <bk-calendar-event start="2026-11-26T15:00" end="2026-11-26T16:30" tone="neutral" fixed>Board meeting</bk-calendar-event>
  </bk-calendar-week>`,
};

/** The focused slot, a chosen slot and a disabled event. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-calendar-week locale="en-GB" start-hour="9" end-hour="12">
    <bk-calendar-event start=${`${todayIso()}T09:30`} end=${`${todayIso()}T10:30`}>Planned</bk-calendar-event>
    <bk-calendar-event start=${`${todayIso()}T11:00`} end=${`${todayIso()}T12:00`} tone="neutral" disabled>Disabled</bk-calendar-event>
  </bk-calendar-week>`,
};

/** Days, times and buttons come from `locale` and the page language; the week start follows the locale. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-calendar-week locale="de-DE" start-hour="9" end-hour="13">${week()}</bk-calendar-week></div>`,
};
