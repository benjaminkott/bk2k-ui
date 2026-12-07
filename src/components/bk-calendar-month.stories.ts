import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { addDays, todayIso } from "./bk-calendar.js";
import type { CalendarMonthMoveDetail, CalendarMonthSelectDetail } from "./bk-calendar-month.js";
import { toast } from "./bk-toast-group.js";
import "./bk-calendar-event.js";
import "./bk-calendar-month.js";
import "./bk-stack.js";

type Args = { maxEvents: number; firstDay?: number; locale: string; timeZone?: string; movable: boolean; uncontrolled?: boolean };

/** The events of a demo month: the days are relative to the first day of the current month, so today shows. */
function month(first = `${todayIso().slice(0, 7)}-01`) {
  const day = (n: number) => addDays(first, n);
  const at = (n: number, time: string) => `${day(n)}T${time}`;
  return html`
    <bk-calendar-event start=${day(1)} end=${day(3)} tone="success">Team offsite</bk-calendar-event>
    <bk-calendar-event start=${at(2, "09:00")} end=${at(2, "09:30")}>Standup</bk-calendar-event>
    <bk-calendar-event start=${at(6, "14:00")} end=${at(6, "15:00")} tone="info">Design review</bk-calendar-event>
    <bk-calendar-event start=${at(9, "09:00")} end=${at(9, "09:30")}>Standup</bk-calendar-event>
    <bk-calendar-event start=${at(9, "11:00")} end=${at(9, "12:00")} tone="neutral">1:1 with Alex</bk-calendar-event>
    <bk-calendar-event start=${at(9, "13:00")} end=${at(9, "15:00")} tone="warning">Release window</bk-calendar-event>
    <bk-calendar-event start=${at(9, "15:30")} end=${at(9, "16:00")} tone="info">Retro</bk-calendar-event>
    <bk-calendar-event start=${at(9, "16:30")} end=${at(9, "17:00")} tone="attention">Approve budget</bk-calendar-event>
    <bk-calendar-event start=${day(12)} end=${day(19)} tone="neutral">Conference season</bk-calendar-event>
    <bk-calendar-event start=${at(15, "10:00")} end=${at(15, "12:00")} tone="danger">Incident review</bk-calendar-event>
    <bk-calendar-event start=${at(21, "22:00")} end=${at(22, "06:00")} tone="info">Maintenance</bk-calendar-event>
    <bk-calendar-event start=${day(26)} end=${day(33)} tone="attention">Holiday</bk-calendar-event>`;
}

const moved = (e: CustomEvent<CalendarMonthMoveDetail>) => toast(`Moved: ${e.detail.event.textContent}, ${e.detail.start} to ${e.detail.end}`);
const announce = (e: CustomEvent<CalendarMonthSelectDetail>) => toast(`${e.detail.event ? `Event: ${e.detail.event.textContent}` : "Days"}: ${e.detail.start} to ${e.detail.end}`);

const meta = {
  title: "Display/Calendar Month",
  component: "bk-calendar-month",
  subcomponents: { BkCalendarEvent: "bk-calendar-event" },
  args: { maxEvents: 3, locale: "en-GB", movable: false },
  argTypes: {
    // The stories have static markup: the calendar sets the new days itself.
    uncontrolled: { control: false },
    maxEvents: { control: { type: "number", min: 1, max: 6 } },
    // A zone name has no look on its own: the events of the demo have no offset.
    timeZone: { control: false },
    locale: { control: "select", options: ["en-GB", "en-US", "de-DE", "fr-FR", "ja-JP", "ar-EG"] },
    firstDay: { control: { type: "number", min: 0, max: 7 } },
  },
  parameters: { width: "2xl" },
  render: (a) => html`<bk-calendar-month max-events=${a.maxEvents} locale=${a.locale} first-day=${ifDefined(a.firstDay)} ?movable=${a.movable} uncontrolled
      @select=${announce} @move=${moved}>${month()}</bk-calendar-month>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A month of events. Click a day, or drag over days, to choose them; a click on an event selects it. */
export const Playground: Story = {};

/** An event with days only (`start="2026-11-27" end="2026-12-02"`) covers whole days. A long event is one bar that continues in the next row. */
export const SeveralDays: Story = {
  name: "Several days",
  render: () => html`<bk-calendar-month value="2026-11-12" locale="en-GB" @select=${announce}>
    <bk-calendar-event start="2026-11-04" end="2026-11-06" tone="success">Team offsite</bk-calendar-event>
    <bk-calendar-event start="2026-11-13" end="2026-11-19" tone="neutral">Conference week</bk-calendar-event>
    <bk-calendar-event start="2026-11-16T09:00" end="2026-11-16T10:00">Kick-off</bk-calendar-event>
    <bk-calendar-event start="2026-11-26" end="2026-12-03" tone="attention">Holiday</bk-calendar-event>
  </bk-calendar-month>`,
};

/** `max-events` sets the rows of bars in a day. A day with more events shows "+N more", which opens the events of the day. */
export const MoreEvents: Story = {
  name: "More events",
  render: () => html`<bk-calendar-month value="2026-11-12" locale="en-GB" max-events="2" @select=${announce}>
    ${["08:00", "09:00", "11:00", "13:00", "15:30"].map((t, i) => html`<bk-calendar-event start=${`2026-11-18T${t}`} end=${`2026-11-18T${t.slice(0, 3)}45`}
      tone=${["accent", "info", "neutral", "warning", "success"][i]}>${["Standup", "Review", "1:1 with Alex", "Release", "Retro"][i]}</bk-calendar-event>`)}
    <bk-calendar-event start="2026-11-17" end="2026-11-19" tone="attention">Audit</bk-calendar-event>
  </bk-calendar-month>`,
};

/** `select` is cancelable. Shift + arrow keys, Shift + click or a drag choose several days; Escape clears them. */
export const ChoosingDays: Story = {
  name: "Choosing days",
  render: () => html`<bk-calendar-month locale="en-GB" @select=${(e: CustomEvent<CalendarMonthSelectDetail>) => {
      if (!e.detail.event) toast(`New event ${e.detail.start} to ${e.detail.end}`);
    }}>${month()}</bk-calendar-month>`,
};

/**
 * `movable`: drag an event to other days (on touch, after a long press). With the keyboard, press Ctrl+X (⌘X) on an
 * event, choose the days with the arrow keys and press Enter. The event keeps its length and its time of day. The
 * release fires `move`; Escape cancels. `fixed` keeps the "Audit" in place. With `uncontrolled` the calendar sets the
 * new days itself; without it, the app sets `start` and `end` in `move`.
 */
export const Move: Story = {
  render: () => html`<bk-calendar-month value="2026-11-12" locale="en-GB" movable uncontrolled @move=${moved}>
    <bk-calendar-event start="2026-11-04" end="2026-11-06" tone="success">Team offsite</bk-calendar-event>
    <bk-calendar-event start="2026-11-10T09:00" end="2026-11-10T10:00">Kick-off</bk-calendar-event>
    <bk-calendar-event start="2026-11-12T14:00" end="2026-11-12T15:30" tone="info">Design review</bk-calendar-event>
    <bk-calendar-event start="2026-11-17" end="2026-11-19" tone="neutral" fixed>Audit</bk-calendar-event>
    <bk-calendar-event start="2026-11-26" end="2026-12-01" tone="attention">Holiday</bk-calendar-event>
  </bk-calendar-month>`,
};

/** On a phone the bars do not fit: each day shows dots, and the list under the grid shows the events of the focused day. */
export const OnAPhone: Story = {
  name: "On a phone",
  parameters: { stage: "phone" },
  render: () => html`<bk-calendar-month locale="en-GB" @select=${announce}>${month()}</bk-calendar-month>`,
};

/** Hover and keyboard focus on a day, and keyboard focus on an event and on "+N more". */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-calendar-month data-state="hover" data-state-part='.day[data-day="2026-11-12"]' value="2026-11-12" locale="en-GB" max-events="2">${month("2026-11-01")}</bk-calendar-month>
    <bk-calendar-month data-state="focus" data-state-part='.day[data-day="2026-11-12"]' value="2026-11-12" locale="en-GB" max-events="2">${month("2026-11-01")}</bk-calendar-month>
    <bk-calendar-month data-state="focus" data-state-part=".event" value="2026-11-12" locale="en-GB" max-events="2">${month("2026-11-01")}</bk-calendar-month>
    <bk-calendar-month data-state="focus" data-state-part=".more" value="2026-11-12" locale="en-GB" max-events="2">${month("2026-11-01")}</bk-calendar-month>
  </bk-stack>`,
};

/** Month, weekdays, times and buttons come from `locale` and the page language; the week start follows the locale. */
export const Localized: Story = {
  render: () => html`<bk-stack>
    <div lang="de"><bk-calendar-month locale="de-DE" value="2026-11-12">${month("2026-11-01")}</bk-calendar-month></div>
    <div dir="rtl" lang="ar"><bk-calendar-month locale="ar-EG" value="2026-11-12">${month("2026-11-01")}</bk-calendar-month></div>
  </bk-stack>`,
};
