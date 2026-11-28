import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-input-date.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-input-time.js";

type Args = { autofocus?: boolean;
  label: string; hint: string; error: string; value: string; min: string; max: string; step: number; locale: string;
  size: string; required: boolean; disabled: boolean; readonly: boolean;
};

const meta = {
  title: "Forms/Input Time",
  component: "bk-input-time",
  parameters: { width: "xs" },
  args: {
    label: "Start time", hint: "Type the digits or use the arrow keys.", error: "", value: "09:30", min: "", max: "", step: 60,
    locale: "en-GB", size: "md", required: false, disabled: false, readonly: false,
  },
  argTypes: {
    autofocus: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    locale: { control: "select", options: ["en-GB", "en-US", "de-DE", "fr-FR", "ja-JP", "ko-KR"] },
    step: { control: "select", options: [1, 15, 60, 300, 900, 1800, 3600] },
  },
  render: (a) => html`<bk-input-time label=${a.label} hint=${a.hint} error=${a.error} value=${a.value} step=${a.step}
      min=${ifDefined(a.min || undefined)} max=${ifDefined(a.max || undefined)} locale=${ifDefined(a.locale || undefined)}
      size=${a.size} ?required=${a.required} ?disabled=${a.disabled} ?readonly=${a.readonly}
      @change=${(e: Event) => toast(`Value: ${(e.target as HTMLInputElement).value || "(empty)"}`)}></bk-input-time>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A time field with a control for each property. */
export const Playground: Story = {};

/** Locales with a 12-hour clock get an AM/PM segment; the value stays 24-hour ISO (`14:30`). */
export const TwelveHour: Story = {
  name: "12-hour locale",
  render: () => html`<bk-stack>
    <bk-input-time label="en-US" locale="en-US" value="14:30"></bk-input-time>
    <bk-input-time label="ko-KR" locale="ko-KR" value="14:30"></bk-input-time>
    <bk-input-time label="en-GB with hour-cycle=h12" locale="en-GB" hour-cycle="h12" value="09:05"></bk-input-time>
  </bk-stack>`,
};

/** A `step` below a minute shows the seconds; `step="900"` steps the minutes by 15. */
export const Steps: Story = {
  name: "Step: seconds and quarter hours",
  render: () => html`<bk-stack>
    <bk-input-time label="Lap time (step 1)" locale="en-GB" step="1" value="00:04:37"></bk-input-time>
    <bk-input-time label="Every 15 minutes (step 900)" locale="en-GB" step="900" value="10:15"
      hint="↑/↓ on the minutes move by 15."></bk-input-time>
  </bk-stack>`,
};

/**
 * `clearable` shows a clear button while a segment has a value; it empties the time. `prefix` and
 * `suffix` show short text next to the time, such as a time zone, read in the field description.
 */
export const Clearable: Story = {
  name: "Clearable and suffix",
  render: () => html`<bk-stack>
    <bk-input-time label="Reminder" locale="en-GB" value="08:15" clearable hint="Leave empty for no reminder."></bk-input-time>
    <bk-input-time label="Deploy window" locale="en-GB" value="22:00" suffix="UTC"></bk-input-time>
  </bk-stack>`,
};

/** `min` and `max` limit the times that the field accepts. */
export const MinMax: Story = {
  name: "Min and max",
  args: { label: "Opening hours", hint: "Between 08:00 and 18:00.", value: "19:00", min: "08:00", max: "18:00" },
};

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${new URLSearchParams(data as unknown as Record<string, string>).toString()}`, { tone: "success" });
};

/**
 * A date and a time are two fields side by side in a `bk-cluster`; the form gets both under their
 * own names.
 */
export const DateAndTime: Story = {
  name: "Date and time in a form",
  parameters: { width: "md" },
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-cluster align="start">
        <bk-input-date label="Date" name="date" required locale="en-GB" value="2026-11-20"></bk-input-date>
        <bk-input-time label="Time" name="time" required locale="en-GB" step="900" value="14:00"></bk-input-time>
      </bk-cluster>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** Hover, focus (on the hours segment), invalid, disabled, read-only, required and empty. */
export const States: Story = {
  name: "States",
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="180px" class="demo-grid-start">
    <bk-input-time label="Default" locale="en-GB" value="09:30"></bk-input-time>
    <bk-input-time data-state="hover" label="Hover" locale="en-GB" value="09:30"></bk-input-time>
    <bk-input-time data-state="focus" label="Focus" locale="en-GB" value="09:30"></bk-input-time>
    <bk-input-time label="Invalid" error="Something is wrong." locale="en-GB" value="09:30"></bk-input-time>
    <bk-input-time label="Disabled" disabled locale="en-GB" value="09:30"></bk-input-time>
    <bk-input-time label="Read-only" readonly locale="en-GB" value="09:30"></bk-input-time>
    <bk-input-time label="Required, empty" required locale="en-GB"></bk-input-time>
  </bk-grid>`,
};
