import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import type { BkDialog } from "./bk-dialog.js";
import { addDays, todayIso } from "./bk-calendar.js";
import { toast } from "./bk-toaster.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-date-picker.js";
import "./bk-date-range-picker.js";
import "./bk-dialog.js";
import "./bk-input.js";
import "./bk-stack.js";
import "./bk-grid.js";

type Args = {
  label: string; hint: string; error: string; value: string; min: string; max: string; locale: string;
  firstDayOfWeek?: number; size: string; required: boolean; disabled: boolean; readonly: boolean;
};

const meta = {
  title: "Forms/Date Picker",
  component: "bk-date-picker",
  subcomponents: { BkDateRangePicker: "bk-date-range-picker" },
  args: {
    label: "Due date", hint: "Type a date or pick one from the calendar.", error: "", value: "2026-11-12", min: "", max: "",
    locale: "en-GB", size: "md", required: false, disabled: false, readonly: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    locale: { control: "select", options: ["en-GB", "en-US", "de-DE", "fr-FR", "ja-JP", "ar-EG"] },
    firstDayOfWeek: { control: { type: "number", min: 0, max: 7 } },
  },
  render: (a) => html`<bk-date-picker class="demo-w-sm" label=${a.label} hint=${a.hint} error=${a.error} value=${a.value}
      min=${ifDefined(a.min || undefined)} max=${ifDefined(a.max || undefined)} locale=${ifDefined(a.locale || undefined)}
      first-day-of-week=${ifDefined(a.firstDayOfWeek)} size=${a.size} ?required=${a.required} ?disabled=${a.disabled}
      ?readonly=${a.readonly}></bk-date-picker>`,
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

/** One date; the controls change its properties. */
export const Playground: Story = {};

/** `size` sets the height of the field. */
export const Sizes: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-date-picker size="sm" aria-label="Small" value="2026-11-01" locale="en-GB"></bk-date-picker>
    <bk-date-picker aria-label="Medium" value="2026-11-01" locale="en-GB"></bk-date-picker>
    <bk-date-picker size="lg" aria-label="Large" value="2026-11-01" locale="en-GB"></bk-date-picker>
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
    <bk-date-picker label="End date" locale="en-GB" value="2026-12-31" clearable hint="Leave empty for an open end."></bk-date-picker>
  </bk-stack>`,
};

/** `bk-date-range-picker` takes two dates, `start-value` and `end-value`; the calendar shows `months` side by side. */
export const Range: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-date-range-picker label="Stay" locale="en-GB" start-value="2026-11-12" end-value="2026-11-19"
    hint="Type two dates or pick them in the calendar."></bk-date-range-picker>`,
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
    return html`<bk-date-range-picker label="Report period" locale="en-GB" start-value=${addDays(today, -6)} end-value=${today}
        hint="Open the calendar for the presets.">
      ${presets.map(([label, start, end]) => html`<bk-button slot="presets" variant="ghost" size="sm" data-start=${start} data-end=${end}>${label}</bk-button>`)}
    </bk-date-range-picker>`;
  },
};

/** `clearable` shows a clear button while the field has text; it empties both dates. */
export const RangeClearable: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-date-range-picker label="Filter by date" locale="en-GB" start-value="2026-11-02" end-value="2026-11-08" clearable></bk-date-range-picker>`,
};

/** Hover, keyboard focus, invalid, disabled and required, for one date and for a range. */
export const States: Story = {
  name: "States",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="260px" class="demo-grid-start">
    <bk-date-picker label="Default" locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker data-state="hover" label="Hover" locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker data-state="focus" label="Focus" locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker label="Invalid" error="Something is wrong." locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker label="Disabled" disabled locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker label="Required" required locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-range-picker label="Range, Default" locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker data-state="hover" label="Range, Hover" locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker data-state="focus" label="Range, Focus" locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker label="Range, Invalid" error="Something is wrong." locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker label="Range, Disabled" disabled locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker label="Range, Required" required locale="en-GB"></bk-date-range-picker>
  </bk-grid>`,
};

/** In a form: required, submits the date as ISO `yyyy-mm-dd`. */
export const InAForm: Story = {
  name: "In a form (required)",
  render: () => html`<form class="demo-w-sm" @submit=${submit}>
    <bk-stack>
      <bk-input label="Event" name="event" value="Release party"></bk-input>
      <bk-date-picker label="Date" name="date" required min="2026-01-01" locale="en-GB"
        hint="The form submits ISO yyyy-mm-dd."></bk-date-picker>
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
      <bk-input label="Guest" name="guest" value="Ada Lindholm"></bk-input>
      <bk-date-range-picker label="Stay" name="stay" required min="2026-01-01" locale="en-GB"
        hint="The form submits start and end, ISO yyyy-mm-dd."></bk-date-range-picker>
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
        <bk-date-picker label="Publish on" value="2026-11-20" locale="en-GB"></bk-date-picker>
      </bk-stack>
      <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
      <bk-button slot="footer" data-close value="save" variant="solid" tone="accent">Save</bk-button>
    </bk-dialog>`,
};

/** `locale` sets the format of the field and the calendar. The range box prints shared parts once, in German `01.–07.11.2026`. */
export const Localized: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-date-picker label="Fälligkeitsdatum" hint="Datum eintippen (TT.MM.JJJJ) oder im Kalender wählen." locale="de-DE" value="2026-12-24"></bk-date-picker>
    <bk-date-range-picker label="Zeitraum" hint="Zwei Daten eintippen oder im Kalender wählen." locale="de-DE" start-value="2026-12-21" end-value="2026-12-27"></bk-date-range-picker>
  </bk-stack>`,
};
