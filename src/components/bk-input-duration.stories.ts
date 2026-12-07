import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-input-duration.js";
import "./bk-stack.js";

type Args = {
  label: string; hint: string; error: string; value: string; min: string; max: string; step: string; locale: string;
  size: string; required: boolean; disabled: boolean; readonly: boolean; clearable: boolean;
};

const meta = {
  title: "Forms/Input Duration",
  component: "bk-input-duration",
  parameters: { width: "xs" },
  args: {
    label: "Length of the visit", hint: "Type the digits or use the arrow keys.", error: "", value: "PT1H30M", min: "", max: "", step: "",
    locale: "en-GB", size: "md", required: false, disabled: false, readonly: false, clearable: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    locale: { control: "select", options: ["en-GB", "en-US", "de-DE", "fr-FR", "ja-JP", "ar-EG"] },
    step: { control: "select", options: ["", "PT5M", "PT15M", "PT30M", "PT1H"] },
  },
  render: (a) => html`<bk-input-duration label=${a.label} hint=${a.hint} error=${a.error} value=${a.value}
      step=${ifDefined(a.step || undefined)} min=${ifDefined(a.min || undefined)} max=${ifDefined(a.max || undefined)}
      locale=${ifDefined(a.locale || undefined)} size=${a.size} ?required=${a.required} ?disabled=${a.disabled}
      ?readonly=${a.readonly} ?clearable=${a.clearable}
      @change=${(e: Event) => toast(`Value: ${(e.target as HTMLInputElement).value || "(empty)"}`)}></bk-input-duration>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A duration field with a control for each property. */
export const Playground: Story = {};

/** `size` scales the box and the text. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-input-duration label="Small" size="sm" locale="en-GB" value="PT45M"></bk-input-duration>
    <bk-input-duration label="Medium" locale="en-GB" value="PT45M"></bk-input-duration>
    <bk-input-duration label="Large" size="lg" locale="en-GB" value="PT45M"></bk-input-duration>
  </bk-stack>`,
};

/** `step="PT15M"` steps the minutes by 15, and the minutes carry into the hours. `min` and `max` limit the duration. */
export const StepAndRange: Story = {
  name: "Step, min and max",
  render: () => html`<bk-stack>
    <bk-input-duration label="Length of the visit" locale="en-GB" value="PT1H45M" step="PT15M" min="PT15M" max="PT4H"
      hint="From 15 minutes to 4 hours, in steps of 15 minutes."></bk-input-duration>
    <bk-input-duration label="Break" locale="en-GB" value="PT20M" step="PT15M" hint="Steps of 15 minutes."></bk-input-duration>
  </bk-stack>`,
};

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${new URLSearchParams(data as unknown as Record<string, string>).toString()}`, { tone: "success" });
};

/** Hover, focus (on the hours segment), invalid, disabled, read-only, required and empty. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="180px" class="demo-grid-start">
    <bk-input-duration label="Default" locale="en-GB" value="PT1H30M"></bk-input-duration>
    <bk-input-duration data-state="hover" label="Hover" locale="en-GB" value="PT1H30M"></bk-input-duration>
    <bk-input-duration data-state="focus" label="Focus" locale="en-GB" value="PT1H30M"></bk-input-duration>
    <bk-input-duration label="Invalid" error="Something is wrong." locale="en-GB" value="PT1H30M"></bk-input-duration>
    <bk-input-duration label="Disabled" disabled locale="en-GB" value="PT1H30M"></bk-input-duration>
    <bk-input-duration label="Read-only" readonly locale="en-GB" value="PT1H30M"></bk-input-duration>
    <bk-input-duration label="Required, empty" required locale="en-GB"></bk-input-duration>
  </bk-grid>`,
};

/** In a form: the form receives the ISO 8601 duration under the name of the field (`length=PT1H30M`). */
export const InAForm: Story = {
  name: "In a form",
  parameters: { width: "sm" },
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-input-duration name="length" label="Length of the visit" required locale="en-GB" value="PT1H30M" step="PT15M"></bk-input-duration>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** The units come from the locale (`Intl.NumberFormat`). The value is the same ISO 8601 duration in every language. */
export const Localized: Story = {
  render: () => html`<bk-stack>
    <bk-input-duration label="en-US" locale="en-US" value="PT2H5M"></bk-input-duration>
    <bk-input-duration label="de-DE" locale="de-DE" value="PT2H5M"></bk-input-duration>
    <bk-input-duration label="ja-JP" locale="ja-JP" value="PT2H5M"></bk-input-duration>
  </bk-stack>`,
};
