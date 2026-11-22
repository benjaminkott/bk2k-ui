import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import type { BkDialog } from "./bk-dialog.js";
import { toast } from "./bk-toaster.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-date-picker.js";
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

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    <bk-date-picker size="sm" aria-label="Small" value="2026-11-01" locale="en-GB"></bk-date-picker>
    <bk-date-picker aria-label="Medium" value="2026-11-01" locale="en-GB"></bk-date-picker>
    <bk-date-picker size="lg" aria-label="Large" value="2026-11-01" locale="en-GB"></bk-date-picker>
  </bk-stack>`,
};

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

/** Hover, keyboard focus (focus-within ring on the box), invalid, disabled and required side by side. */
export const States: Story = {
  name: "States",
  render: () => html`<bk-grid min="200px" class="demo-grid-start">
    <bk-date-picker label="Default" locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker data-state="hover" label="Hover" locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker data-state="focus" label="Focus" locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker label="Invalid" error="Something is wrong." locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker label="Disabled" disabled locale="en-GB" value="2026-11-01"></bk-date-picker>
    <bk-date-picker label="Required" required locale="en-GB" value="2026-11-01"></bk-date-picker>
  </bk-grid>`,
};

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

export const Localized: Story = {
  args: { label: "Fälligkeitsdatum", hint: "Datum eintippen (TT.MM.JJJJ) oder im Kalender wählen.", locale: "de-DE", value: "2026-12-24" },
};
