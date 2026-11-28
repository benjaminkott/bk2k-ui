import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { addDays, todayIso, type BkCalendar, type CalendarSelectDetail } from "./bk-calendar.js";
import { toast } from "./bk-toaster.js";
import "./bk-button.js";
import "./bk-calendar.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { value: string; min: string; max: string; locale: string; firstDayOfWeek?: number; size: string; months: number; disabled: boolean };

const meta = {
  title: "Forms/Calendar",
  component: "bk-calendar",
  args: { value: "2026-11-12", min: "", max: "", locale: "en-GB", size: "md", months: 1, disabled: false },
  argTypes: {
    months: { control: { type: "number", min: 1, max: 3 } },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    locale: { control: "select", options: ["en-GB", "en-US", "de-DE", "fr-FR", "ja-JP", "ar-EG"] },
    firstDayOfWeek: { control: { type: "number", min: 0, max: 7 } },
  },
  render: (a) => html`<div class="demo-inline">
    <bk-calendar value=${a.value} min=${ifDefined(a.min || undefined)} max=${ifDefined(a.max || undefined)}
      locale=${ifDefined(a.locale || undefined)} first-day-of-week=${ifDefined(a.firstDayOfWeek)} size=${a.size} months=${a.months} ?disabled=${a.disabled}
      @change=${(e: Event) => toast(`Picked ${(e.target as HTMLElement & { value: string }).value}`)}></bk-calendar>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const announce = (e: Event) => {
  const cal = e.target as BkCalendar;
  toast(`Range ${cal.startValue} – ${cal.endValue}`);
};

const presets = (today: string) => [
  ["Today", today, today],
  ["Last 7 days", addDays(today, -6), today],
  ["Last 30 days", addDays(today, -29), today],
  ["Next 7 days", today, addDays(today, 6)],
] as const;

/** A month grid for one date, with a control for each property. */
export const Playground: Story = {};

/** `size` sets the height of the day cells. */
export const Sizes: Story = {
  render: () => html`<bk-cluster align="start">
    ${["sm", "md", "lg"].map((s) => html`<bk-calendar size=${s} locale="en-GB" value="2026-11-12"></bk-calendar>`)}
  </bk-cluster>`,
};

/** `min` and `max` disable the days outside of the range. */
export const MinMax: Story = {
  name: "Min and max",
  args: { value: "2026-11-10", min: "2026-11-05", max: "2026-11-24" },
};

/** `select` is cancelable, e.g. to refuse weekends. */
export const NoWeekends: Story = {
  name: "Refusing days (no weekends)",
  render: () => html`<div class="demo-inline">
    <bk-stack>
      <strong>Book a slot</strong>
      <bk-calendar locale="en-GB" value="2026-11-12" @select=${(e: CustomEvent<CalendarSelectDetail>) => {
        const day = new Date(`${e.detail.value}T00:00:00Z`).getUTCDay();
        if (day === 0 || day === 6) {
          e.preventDefault();
          toast("Weekends are not bookable", { tone: "warning" });
        }
      }}></bk-calendar>
    </bk-stack>
  </div>`,
};

/**
 * `range` picks a start and an end: the first pick sets the start, the second the end (a day
 * before the start swaps them). While the end is open, hovering or moving the keyboard focus
 * previews the range.
 */
export const Range: Story = {
  render: () => html`<bk-calendar range locale="en-GB" start-value="2026-11-09" end-value="2026-11-18" @change=${announce}></bk-calendar>`,
};

/** `months="2"` shows two months side by side; where there is no room they wrap below each other. */
export const TwoMonths: Story = {
  name: "Two months",
  render: () => html`<bk-calendar range months="2" locale="en-GB" start-value="2026-11-26" end-value="2026-12-04" @change=${announce}></bk-calendar>`,
};

/**
 * Buttons in the `presets` slot with `data-start` and `data-end` pick their range, with the same
 * events as a pick in the grid. They are ordinary buttons: any label, any number.
 */
export const Presets: Story = {
  render: () => {
    const today = todayIso();
    return html`<bk-calendar range months="2" locale="en-GB" start-value=${addDays(today, -6)} end-value=${today} @change=${announce}>
      ${presets(today).map(([label, start, end]) => html`<bk-button slot="presets" variant="ghost" size="sm" data-start=${start} data-end=${end}>${label}</bk-button>`)}
    </bk-calendar>`;
  },
};

/** `isDateDisabled` disables single days, here the weekends; the keyboard still reaches them. */
export const DisabledDates: Story = {
  name: "Disabled dates",
  render: () => html`<bk-calendar locale="en-GB" value="2026-11-12"
    .isDateDisabled=${(iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay())}></bk-calendar>`,
};

/**
 * Hover and pressed on a day, keyboard focus on the Tab-stop day, today, selected, out-of-range
 * days, disabled, a range and hover inside a range.
 */
export const States: Story = {
  render: () => html`<bk-cluster align="start">
    <bk-stack><strong>Rest, today, range</strong>
      <bk-calendar size="sm" locale="en-GB" value="2026-11-12" min="2026-11-05" max="2026-11-24"></bk-calendar></bk-stack>
    <bk-stack><strong>Hover</strong>
      <bk-calendar data-state="hover" data-state-part='.cell[data-key="2026-11-18"]' size="sm" locale="en-GB" value="2026-11-12"></bk-calendar></bk-stack>
    <bk-stack><strong>Pressed</strong>
      <bk-calendar data-state="active" data-state-part='.cell[data-key="2026-11-18"]' size="sm" locale="en-GB" value="2026-11-12"></bk-calendar></bk-stack>
    <bk-stack><strong>Keyboard focus</strong>
      <bk-calendar data-state="focus" data-state-part='.cell[tabindex="0"]' size="sm" locale="en-GB" value="2026-11-12"></bk-calendar></bk-stack>
    <bk-stack><strong>Disabled</strong>
      <bk-calendar disabled size="sm" locale="en-GB" value="2026-11-12"></bk-calendar></bk-stack>
    <bk-stack><strong>Range</strong>
      <bk-calendar range size="sm" locale="en-GB" start-value="2026-11-09" end-value="2026-11-18"></bk-calendar></bk-stack>
    <bk-stack><strong>Range, hover in range</strong>
      <bk-calendar data-state="hover" data-state-part='.cell[data-key="2026-11-12"]' range size="sm" locale="en-GB" start-value="2026-11-09" end-value="2026-11-18"></bk-calendar></bk-stack>
  </bk-cluster>`,
};

/** Names, week start and texts follow the locale (or the nearest `lang`). */
export const Localized: Story = {
  render: () => html`<bk-cluster align="start">
    ${["de-DE", "en-US", "ar-EG"].map((l) => html`<div dir=${l === "ar-EG" ? "rtl" : "ltr"}>
      <bk-stack><strong>${l}</strong><bk-calendar locale=${l} value="2026-11-12"></bk-calendar></bk-stack>
    </div>`)}
  </bk-cluster>`,
};
