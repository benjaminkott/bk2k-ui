import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { addDays, todayIso } from "./bk-calendar.js";
import { toast } from "./bk-toaster.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-date-range-picker.js";
import "./bk-grid.js";
import "./bk-input.js";
import "./bk-stack.js";

type Args = {
  label: string; hint: string; error: string; startValue: string; endValue: string; min: string; max: string; locale: string;
  months: number; firstDayOfWeek?: number; size: string; required: boolean; disabled: boolean; readonly: boolean;
};

const meta = {
  title: "Forms/Date Range Picker",
  component: "bk-date-range-picker",
  parameters: { width: "sm" },
  args: {
    label: "Stay", hint: "Type two dates or pick them in the calendar.", error: "", startValue: "2026-11-12", endValue: "2026-11-19",
    min: "", max: "", locale: "en-GB", months: 2, size: "md", required: false, disabled: false, readonly: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    locale: { control: "select", options: ["en-GB", "en-US", "de-DE", "fr-FR", "ja-JP"] },
    months: { control: { type: "number", min: 1, max: 3 } },
    // Only visible in the open popup; the Presets story shows a calendar.
    firstDayOfWeek: { control: false },
  },
  render: (a) => html`<bk-date-range-picker label=${a.label} hint=${a.hint} error=${a.error} start-value=${a.startValue}
      end-value=${a.endValue} min=${ifDefined(a.min || undefined)} max=${ifDefined(a.max || undefined)}
      locale=${ifDefined(a.locale || undefined)} months=${a.months} size=${a.size} ?required=${a.required} ?disabled=${a.disabled}
      ?readonly=${a.readonly}></bk-date-range-picker>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${new URLSearchParams(data as unknown as Record<string, string>).toString()}`, { tone: "success" });
};

export const Playground: Story = {};

/** Preset buttons (`data-start`, `data-end`) in the `presets` slot show beside the months in the popup. */
export const Presets: Story = {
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

/** The form gets two entries under the name, start and end in ISO: `stay=2026-11-12&stay=2026-11-19`. */
/** `clearable` shows a clear button while the field has text; it empties both dates. */
export const Clearable: Story = {
  render: () => html`<bk-date-range-picker label="Filter by date" locale="en-GB" start-value="2026-11-02" end-value="2026-11-08" clearable></bk-date-range-picker>`,
};

/** Hover, keyboard focus, invalid, disabled and required side by side. */
export const States: Story = {
  name: "States",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="260px" class="demo-grid-start">
    <bk-date-range-picker label="Default" locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker data-state="hover" label="Hover" locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker data-state="focus" label="Focus" locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker label="Invalid" error="Something is wrong." locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker label="Disabled" disabled locale="en-GB" start-value="2026-11-01" end-value="2026-11-07"></bk-date-range-picker>
    <bk-date-range-picker label="Required" required locale="en-GB"></bk-date-range-picker>
  </bk-grid>`,
};

export const InAForm: Story = {
  name: "In a form (required)",
  render: () => html`<form @submit=${submit}>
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

/** The box prints the range with `Intl.DateTimeFormat.formatRange`: shared parts once, in German `01.–07.11.2026`. */
export const Localized: Story = {
  args: { label: "Zeitraum", hint: "Zwei Daten eintippen oder im Kalender wählen.", locale: "de-DE", startValue: "2026-12-21", endValue: "2026-12-27" },
};
