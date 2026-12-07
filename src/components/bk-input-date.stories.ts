import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import type { BkDialog } from "./bk-dialog.js";
import { addDays, todayIso, type BkCalendar, type CalendarSelectDetail } from "./bk-calendar.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-calendar.js";
import "./bk-cluster.js";
import "./bk-input-date.js";
import "./bk-input-date-range.js";
import "./bk-input-month.js";
import "./bk-input-week.js";
import "./bk-input-time.js";
import "./bk-fieldset.js";
import "./bk-dialog.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-grid.js";

type Args = {
  label: string; hint: string; error: string; value: string; min: string; max: string; locale: string;
  firstDay?: number; weekNumbers: boolean; size: string; required: boolean; disabled: boolean; readonly: boolean; sheet?: string;
};

const meta = {
  title: "Forms/Input Date",
  component: "bk-input-date",
  subcomponents: { BkInputDateRange: "bk-input-date-range", BkInputMonth: "bk-input-month", BkInputWeek: "bk-input-week", BkCalendar: "bk-calendar" },
  args: {
    label: "Due date", hint: "Type a date or pick one from the calendar.", error: "", value: "2026-11-12", min: "", max: "",
    locale: "en-GB", weekNumbers: false, size: "md", required: false, disabled: false, readonly: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    locale: { control: "select", options: ["en-GB", "en-US", "de-DE", "fr-FR", "ja-JP", "ar-EG"] },
    firstDay: { control: { type: "number", min: 0, max: 7 } },
    // Only in the open calendar on a narrow screen: the Sheet story shows it.
    sheet: { control: false },
  },
  render: (a) => html`<bk-input-date class="demo-w-sm" label=${a.label} hint=${a.hint} error=${a.error} value=${a.value}
      min=${ifDefined(a.min || undefined)} max=${ifDefined(a.max || undefined)} locale=${ifDefined(a.locale || undefined)}
      first-day=${ifDefined(a.firstDay)} ?week-numbers=${a.weekNumbers} size=${a.size} ?required=${a.required} ?disabled=${a.disabled}
      ?readonly=${a.readonly}></bk-input-date>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${JSON.stringify(Object.fromEntries(data))}`, { tone: "success" });
};
const submitRange = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${new URLSearchParams(data as unknown as Record<string, string>).toString()}`, { tone: "success" });
};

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

/** One date; the controls change its properties. */
export const Playground: Story = {};

/** `size` sets the height of the field. */
export const Sizes: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-date size="sm" aria-label="Small" value="2026-11-01" locale="en-GB"></bk-input-date>
    <bk-input-date aria-label="Medium" value="2026-11-01" locale="en-GB"></bk-input-date>
    <bk-input-date size="lg" aria-label="Large" value="2026-11-01" locale="en-GB"></bk-input-date>
  </bk-stack>`,
};

/** `min` and `max` limit the dates that the calendar and the field accept. */
export const MinMax: Story = {
  name: "Min and max",
  args: { label: "Delivery date", hint: "Between Nov 5 and Nov 24.", value: "2026-11-10", min: "2026-11-05", max: "2026-11-24" },
};

/**
 * `clearable` shows a clear button while the field has text, for dates that may stay empty. It
 * is not in the tab order (select all and delete clears from the keyboard) and fires `input` and
 * `change`.
 */
export const Clearable: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-input-date label="End date" locale="en-GB" value="2026-12-31" clearable hint="Leave empty for an open end."></bk-input-date>
  </bk-stack>`,
};

/** Below `--bk-sheet-below` (default 40rem) the calendar opens as a bottom sheet over a scrim; `sheet="always"` shows it on every width. */
export const Sheet: Story = {
  render: () => html`<bk-input-date class="demo-w-sm" label="Due date" locale="en-GB" value="2026-11-12" sheet="always"></bk-input-date>`,
};

/** `bk-input-date-range` takes two dates, `start-value` and `end-value`; the calendar shows `months` side by side. */
export const Range: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-input-date-range label="Stay" locale="en-GB" start-value="2026-11-12" end-value="2026-11-19"
    hint="Type two dates or pick them in the calendar."></bk-input-date-range>`,
};

/** Preset buttons (`data-start`, `data-end`) in the `presets` slot show beside the months in the popup. */
export const RangePresets: Story = {
  parameters: { width: "sm" },
  render: () => {
    const today = todayIso();
    const presets = [
      ["Last 7 days", addDays(today, -6), today],
      ["Last 30 days", addDays(today, -29), today],
      ["Last 90 days", addDays(today, -89), today],
    ];
    return html`<bk-input-date-range label="Report period" locale="en-GB" start-value=${addDays(today, -6)} end-value=${today}
        hint="Open the calendar for the presets.">
      ${presets.map(([label, start, end]) => html`<bk-button slot="presets" variant="ghost" size="sm" block align="start" data-start=${start} data-end=${end}>${label}</bk-button>`)}
    </bk-input-date-range>`;
  },
};

/** `clearable` shows a clear button while the field has text; it empties both dates. */
export const RangeClearable: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-input-date-range label="Filter by date" locale="en-GB" start-value="2026-11-02" end-value="2026-11-08" clearable></bk-input-date-range>`,
};

/**
 * `relative` takes moments such as `now-15m`, `now`, `now-7d/d` (units `s m h d w M y`; `/d` rounds to the day) as well as dates. The field keeps
 * the text, the form submits it, and `resolve()` reads it against the clock. A preset button with a relative `data-start` and `data-end` sets such a range.
 */
export const RangeRelative: Story = {
  name: "Range: relative",
  parameters: { width: "sm" },
  render: () => html`<bk-input-date-range label="Period" name="period" locale="en-GB" relative start-value="now-15m" end-value="now"
      hint="Type now-15m – now, or pick a quick range.">
    <bk-button slot="presets" variant="ghost" size="sm" block align="start" data-start="now-15m" data-end="now">Last 15 minutes</bk-button>
    <bk-button slot="presets" variant="ghost" size="sm" block align="start" data-start="now-24h" data-end="now">Last 24 hours</bk-button>
    <bk-button slot="presets" variant="ghost" size="sm" block align="start" data-start="now-7d/d" data-end="now/d">Last 7 days</bk-button>
  </bk-input-date-range>`,
};

/** `time` adds a start time and an end time to the popup; values are `yyyy-mm-ddThh:mm`. */
export const RangeTime: Story = {
  name: "Range: with time",
  parameters: { width: "md" },
  render: () => html`<bk-input-date-range label="Maintenance window" name="window" locale="en-GB" time start-value="2026-11-12T08:00" end-value="2026-11-12T18:30"
    hint="Pick the days, then set the times."></bk-input-date-range>`,
};

/** `recent-key` keeps the last five committed ranges in the app state and lists them in the popup. */
export const RangeRecent: Story = {
  name: "Range: recent",
  parameters: { width: "sm" },
  render: () => html`<bk-input-date-range label="Report period" locale="en-GB" relative recent-key="story-reports" start-value="2026-11-02" end-value="2026-11-08"
    hint="Commit a range, then open the calendar to find it under Recent."></bk-input-date-range>`,
};

/** The calendar of the field, on its own: a month grid that picks a date inline. */
export const Calendar: Story = {
  render: () => html`<div class="demo-inline">
    <bk-calendar locale="en-GB" value="2026-11-12" @change=${(e: Event) => toast(`Picked ${(e.target as BkCalendar).value}`)}></bk-calendar>
  </div>`,
};

/** `size` sets the height of the day cells of the calendar. */
export const CalendarSizes: Story = {
  name: "Calendar sizes",
  render: () => html`<bk-cluster align="start">
    ${["sm", "md", "lg"].map((s) => html`<bk-calendar size=${s} locale="en-GB" value="2026-11-12"></bk-calendar>`)}
  </bk-cluster>`,
};

/** The calendar's `select` is cancelable, for example to refuse weekends. */
export const CalendarNoWeekends: Story = {
  name: "Calendar: refusing days",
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

/** A range in the calendar: the first pick sets the start, the second the end. Hover or the keyboard focus previews it. */
export const CalendarRange: Story = {
  name: "Calendar range",
  render: () => html`<bk-calendar range locale="en-GB" start-value="2026-11-09" end-value="2026-11-18" @change=${announce}></bk-calendar>`,
};

/** `months="2"` shows two months side by side; where there is no room they wrap below each other. */
export const CalendarTwoMonths: Story = {
  name: "Calendar: two months",
  render: () => html`<bk-calendar range months="2" locale="en-GB" start-value="2026-11-26" end-value="2026-12-04" @change=${announce}></bk-calendar>`,
};

/** Buttons in the `presets` slot with `data-start` and `data-end` pick their range. */
export const CalendarPresets: Story = {
  name: "Calendar presets",
  render: () => {
    const today = todayIso();
    return html`<bk-calendar range months="2" locale="en-GB" start-value=${addDays(today, -6)} end-value=${today} @change=${announce}>
      ${presets(today).map(([label, start, end]) => html`<bk-button slot="presets" variant="ghost" size="sm" block align="start" data-start=${start} data-end=${end}>${label}</bk-button>`)}
    </bk-calendar>`;
  },
};

/** `isDateDisabled` disables single days, here the weekends; the keyboard still reaches them. */
export const CalendarDisabledDates: Story = {
  name: "Calendar: disabled dates",
  render: () => html`<bk-calendar locale="en-GB" value="2026-11-12"
    .isDateDisabled=${(iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay())}></bk-calendar>`,
};

/** `week-numbers` adds the ISO week number as a first column; `first-day` sets the first day of the week (here Sunday). The field passes both to its calendar. */
export const CalendarWeekNumbers: Story = {
  name: "Calendar: week numbers",
  render: () => html`<bk-stack>
    <bk-cluster align="start">
      <bk-calendar week-numbers locale="en-GB" value="2026-11-12"></bk-calendar>
      <bk-calendar week-numbers first-day="0" locale="en-US" value="2026-11-12"></bk-calendar>
    </bk-cluster>
    <bk-input-date class="demo-w-xs" label="With week numbers" locale="en-GB" value="2026-11-12" week-numbers first-day="1"></bk-input-date>
  </bk-stack>`,
};

/** `selection="multiple"` toggles days in `values`; `change` fires on each toggle. */
export const CalendarMultiple: Story = {
  name: "Calendar: several days",
  render: () => html`<bk-calendar selection="multiple" locale="en-GB" values="2026-11-05,2026-11-12,2026-11-19"
    @change=${(e: Event) => toast(`Picked ${(e.target as BkCalendar).values.join(", ") || "(none)"}`)}></bk-calendar>`,
};

/**
 * `dayInfo` marks days with a tone and a label: a dot shows, and the label is part of the name of the day for screen readers. `legend` lists the marks in view.
 * A horizontal swipe with a finger or a pen changes the month.
 */
export const CalendarDayMarks: Story = {
  name: "Calendar: day marks and legend",
  render: () => html`<bk-calendar legend locale="en-GB" value="2026-12-12"
    .dayInfo=${(iso: string) => (iso === "2026-12-24" || iso === "2026-12-25" ? { tone: "info", label: "Holiday" } : ["2026-12-03", "2026-12-10", "2026-12-17"].includes(iso) ? { tone: "danger", label: "Fully booked" } : iso === "2026-12-08" ? { tone: "success", label: "Few places left" } : undefined)}></bk-calendar>`,
};

/** `bk-input-month` takes a month, like `<input type="month">`: the value is `yyyy-mm`, and the popup is a grid of months. */
export const Month: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-input-month label="Report month" name="month" locale="en-GB" value="2026-11" min="2026-01" max="2027-06"
    hint="Type a month (mm/yyyy) or pick one."></bk-input-month>`,
};

/** `bk-input-week` takes an ISO week, like `<input type="week">`: the value is `2026-W46`. A pick in the calendar selects the whole week; `week-numbers` shows the numbers. */
export const Week: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-input-week label="Sprint" name="sprint" locale="en-GB" value="2026-W46" week-numbers
    hint="Type a week number and a year, or pick a week."></bk-input-week>`,
};

/** `selection="week"` picks a whole ISO week: the rows start on Monday, the pointer shows the week, and `value` is `2026-W46`. */
export const CalendarWeek: Story = {
  name: "Calendar: a week",
  render: () => html`<bk-calendar selection="week" week-numbers locale="en-GB" value="2026-W46"
    @change=${(e: Event) => toast(`Picked ${(e.target as BkCalendar).value}`)}></bk-calendar>`,
};

/** `selection="month"` shows the grid of months and picks a month: `value` is `2026-11`. The heading switches to the years. */
export const CalendarMonth: Story = {
  name: "Calendar: a month",
  render: () => html`<bk-calendar selection="month" locale="en-GB" value="2026-11"
    @change=${(e: Event) => toast(`Picked ${(e.target as BkCalendar).value}`)}></bk-calendar>`,
};

/** Hover, keyboard focus (on the text and on the calendar button), invalid, disabled and required, for one date and for a range; then the days of the calendar. */
export const States: Story = {
  name: "States",
  parameters: { width: "2xl" },
  render: () => html`<bk-stack><bk-grid min="260px" class="demo-grid-start">
    <bk-input-date label="Default" locale="en-GB" value="2026-11-01"></bk-input-date>
    <bk-input-date data-state="hover" label="Hover" locale="en-GB" value="2026-11-01"></bk-input-date>
    <bk-input-date data-state="focus" label="Focus" locale="en-GB" value="2026-11-01"></bk-input-date>
    <bk-input-date label="Invalid" error="Something is wrong." locale="en-GB" value="2026-11-01"></bk-input-date>
    <bk-input-date label="Disabled" disabled locale="en-GB" value="2026-11-01"></bk-input-date>
    <bk-input-date label="Required" required locale="en-GB" value="2026-11-01"></bk-input-date>
    <bk-input-date data-state="focus" data-state-part="button[part='trigger']" label="Focus on the calendar button" locale="en-GB" value="2026-11-01"></bk-input-date>
    <bk-input-date data-state="focus" data-state-part="button[part='trigger']" size="sm" label="Focus on the button, sm" locale="en-GB" value="2026-11-01"></bk-input-date>
    <bk-input-date data-state="focus" data-state-part="button[part='trigger']" size="lg" label="Focus on the button, lg" locale="en-GB" value="2026-11-01"></bk-input-date>
    <bk-input-date-range label="Range, Default" locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-input-date-range>
    <bk-input-date-range data-state="hover" label="Range, Hover" locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-input-date-range>
    <bk-input-date-range data-state="focus" label="Range, Focus" locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-input-date-range>
    <bk-input-date-range label="Range, Invalid" error="Something is wrong." locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-input-date-range>
    <bk-input-date-range label="Range, Disabled" disabled locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-input-date-range>
    <bk-input-date-range label="Range, Required" required locale="en-GB"></bk-input-date-range>
    <bk-input-month label="Month, Default" locale="en-GB" value="2026-11"></bk-input-month>
    <bk-input-month data-state="focus" label="Month, Focus" locale="en-GB" value="2026-11"></bk-input-month>
    <bk-input-month label="Month, Invalid" error="Something is wrong." locale="en-GB" value="2026-11"></bk-input-month>
    <bk-input-week label="Week, Default" locale="en-GB" value="2026-W46"></bk-input-week>
    <bk-input-week data-state="focus" label="Week, Focus" locale="en-GB" value="2026-W46"></bk-input-week>
    <bk-input-week label="Week, Disabled" disabled locale="en-GB" value="2026-W46"></bk-input-week>
  </bk-grid>
  <bk-cluster align="start">
    <bk-stack><strong>Rest, min and max</strong>
      <bk-calendar size="sm" locale="en-GB" value="2026-11-12" min="2026-11-05" max="2026-11-24"></bk-calendar></bk-stack>
    <bk-stack><strong>Hover on a day</strong>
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
    <bk-stack><strong>Week, hover on a day</strong>
      <bk-calendar data-state="hover" data-state-part='.cell[data-key="2026-11-25"]' selection="week" size="sm" locale="en-GB" value="2026-W46"></bk-calendar></bk-stack>
    <bk-stack><strong>Month, keyboard focus</strong>
      <bk-calendar data-state="focus" data-state-part='.cell[tabindex="0"]' selection="month" size="sm" locale="en-GB" value="2026-11"></bk-calendar></bk-stack>
  </bk-cluster></bk-stack>`,
};

/** In a form: required, submits the date as ISO `yyyy-mm-dd`. */
export const InAForm: Story = {
  name: "In a form (required)",
  render: () => html`<form class="demo-w-sm" @submit=${submit}>
    <bk-stack>
      <bk-input-text label="Event" name="event" value="Release party"></bk-input-text>
      <bk-input-date label="Date" name="date" required min="2026-01-01" locale="en-GB"
        hint="The form submits ISO yyyy-mm-dd."></bk-input-date>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** A range submits two entries under its name: `stay=2026-11-12&stay=2026-11-19`. */
export const InAFormWithRange: Story = {
  name: "In a form with a range",
  render: () => html`<form @submit=${submitRange}>
    <bk-stack>
      <bk-input-text label="Guest" name="guest" value="Ada Lindholm"></bk-input-text>
      <bk-input-date-range label="Stay" name="stay" required min="2026-01-01" locale="en-GB"
        hint="The form submits start and end, ISO yyyy-mm-dd."></bk-input-date-range>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** A date and a time in one fieldset. A `formdata` listener joins them into one `datetime-local` value: `starts=2026-11-12T09:30`. */
export const InAFormWithTime: Story = {
  name: "In a form with a time",
  render: () => html`<form class="demo-w-sm" @formdata=${(e: FormDataEvent) => {
      const date = e.formData.get("starts-date");
      const time = e.formData.get("starts-time");
      e.formData.delete("starts-date");
      e.formData.delete("starts-time");
      if (date && time) e.formData.set("starts", `${date}T${time}`);
    }} @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      toast(`Submitted: ${new URLSearchParams(new FormData(e.target as HTMLFormElement) as unknown as Record<string, string>).toString()}`);
    }}>
    <bk-stack>
      <bk-fieldset legend="Starts" hint="One value: the form submits ISO yyyy-mm-ddThh:mm.">
        <bk-cluster align="start">
          <bk-input-date name="starts-date" label="Date" required locale="en-GB" value="2026-11-12"></bk-input-date>
          <bk-input-time name="starts-time" label="Time" required locale="en-GB" value="09:30"></bk-input-time>
        </bk-cluster>
      </bk-fieldset>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** The calendar opens in the top layer, above the dialog. */
export const InADialog: Story = {
  name: "In a dialog",
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as BkDialog).show()}>Schedule…</bk-button>
    <bk-dialog heading="Schedule publication" description="The calendar opens in the top layer, above the dialog.">
      <bk-stack>
        <bk-input-date label="Publish on" value="2026-11-20" locale="en-GB"></bk-input-date>
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
      <bk-button slot="footer" data-close value="save" variant="solid" tone="accent">Save</bk-button>
    </bk-dialog>`,
};

/** `locale` sets the format of the field and the calendar. The range box prints shared parts once, in German `01.–07.11.2026`. Names, week start and direction of the calendar follow it too. */
export const Localized: Story = {
  render: () => html`<bk-stack>
    <bk-stack class="demo-w-sm">
      <bk-input-date label="Fälligkeitsdatum" hint="Datum eintippen (TT.MM.JJJJ) oder im Kalender wählen." locale="de-DE" value="2026-12-24"></bk-input-date>
      <bk-input-date-range label="Zeitraum" hint="Zwei Daten eintippen oder im Kalender wählen." locale="de-DE" start-value="2026-12-21" end-value="2026-12-27"></bk-input-date-range>
    </bk-stack>
    <bk-grid min="280px" class="demo-grid-start">
      ${["de-DE", "en-US", "ar-EG"].map((l) => html`<div dir=${l === "ar-EG" ? "rtl" : "ltr"}>
        <bk-stack><strong>${l}</strong><bk-calendar locale=${l} value="2026-11-12"></bk-calendar></bk-stack>
      </div>`)}
    </bk-grid>
  </bk-stack>`,
};
