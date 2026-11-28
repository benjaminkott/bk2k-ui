import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toaster.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-color-panel.js";
import "./bk-color-picker.js";
import "./bk-grid.js";
import "./bk-input.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = {
  label: string; hint: string; error: string; value: string; format: string; placeholder: string;
  size: string; alpha: boolean; required: boolean; disabled: boolean;
};

const swatches = ["#e4572e", "#f3a712", "#a8c686", "#669bbc", "#29335c", "#7c3aed", "#db2777", "#111827", "#ffffff"];

const meta = {
  title: "Forms/Color Picker",
  component: "bk-color-picker",
  subcomponents: { BkColorPanel: "bk-color-panel" },
  parameters: { width: "sm" },
  args: {
    label: "Brand colour", hint: "Pick a colour or type any CSS colour.", error: "", value: "#4f46e5", format: "hex", placeholder: "",
    size: "md", alpha: false, required: false, disabled: false,
  },
  argTypes: {
    format: { control: "inline-radio", options: ["hex", "rgb", "oklch"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (a) => html`<bk-color-picker label=${a.label} hint=${a.hint} error=${a.error} value=${a.value} format=${a.format}
    placeholder=${ifDefined(a.placeholder || undefined)} size=${a.size} ?alpha=${a.alpha} ?required=${a.required}
    ?disabled=${a.disabled}></bk-color-picker>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const submit = (e: SubmitEvent) => {
  e.preventDefault();
  const data = new FormData(e.target as HTMLFormElement);
  toast(`Submitted: ${JSON.stringify(Object.fromEntries(data))}`, { tone: "success" });
};

/** The field with a popup; the controls change its properties. */
export const Playground: Story = {};

/** `size` sets the height of the field. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-color-picker size="sm" aria-label="Small" value="#4f46e5"></bk-color-picker>
    <bk-color-picker aria-label="Medium" value="#4f46e5"></bk-color-picker>
    <bk-color-picker size="lg" aria-label="Large" value="#4f46e5"></bk-color-picker>
  </bk-stack>`,
};

/** The content of the popup, on its own: `bk-color-panel`. Use it where the choice stays on the page. */
export const Panel: Story = {
  parameters: { width: "xs" },
  render: () => html`<bk-color-panel value="#4f46e5" .swatches=${swatches}></bk-color-panel>`,
};

/** `swatches` (a property: an array of colours, or `{ color, label }`) shows a row of colours in the panel; the panel takes the same property. */
export const WithSwatches: Story = {
  name: "With swatches",
  render: () => html`<bk-color-picker label="Label colour" value="#669bbc" .swatches=${[
    { color: "#e4572e", label: "Signal red" }, { color: "#f3a712", label: "Amber" }, { color: "#a8c686", label: "Sage" },
    { color: "#669bbc", label: "Steel blue" }, { color: "#29335c", label: "Navy" },
  ]}></bk-color-picker>`,
};

/** On the panel, `alpha` adds the opacity slider; the value keeps the alpha channel (`#rrggbbaa`, `rgb(… / a)`, `oklch(… / a)`). */
export const PanelOpacity: Story = {
  parameters: { width: "xs" },
  name: "Panel with opacity",
  render: () => html`<bk-color-panel alpha format="rgb" value="rgb(219 39 119 / 0.6)"></bk-color-panel>`,
};

/** The panel reports `input` while the colour changes and `change` on commit. */
export const PanelLive: Story = {
  parameters: { width: "xs" },
  name: "Panel live value",
  render: () => html`<bk-stack>
    <bk-color-panel format="oklch" value="oklch(0.6 0.2 250)" @input=${(e: Event) => {
      const panel = e.target as HTMLElement & { value: string };
      panel.nextElementSibling!.textContent = panel.value;
    }}></bk-color-panel>
    <bk-text mono aria-live="polite">oklch(0.6 0.2 250)</bk-text>
  </bk-stack>`,
};

/** `format` sets how the value is written; the text field takes any CSS colour. `alpha` keeps opacity. */
export const Formats: Story = {
  render: () => html`<bk-stack>
    <bk-color-picker label="Hex (default)" value="#db2777"></bk-color-picker>
    <bk-color-picker label="RGB" format="rgb" value="#db2777"></bk-color-picker>
    <bk-color-picker label="OKLCH" format="oklch" value="#db2777"></bk-color-picker>
    <bk-color-picker label="OKLCH with opacity" format="oklch" alpha value="oklch(0.6 0.2 250 / 0.5)"></bk-color-picker>
  </bk-stack>`,
};

/**
 * `clearable` shows a clear button while there is a colour: it sets the value to "" (no colour),
 * for colours that are optional.
 */
export const Clearable: Story = {
  render: () => html`<bk-stack>
    <bk-color-picker label="Highlight" value="#f3a712" clearable hint="No colour uses the theme accent."></bk-color-picker>
    <bk-color-picker label="Border" clearable></bk-color-picker>
  </bk-stack>`,
};

/** Hover, keyboard focus, empty, invalid, disabled and required side by side. */
export const States: Story = {
  name: "States",
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="200px" class="demo-grid-start">
    <bk-color-picker label="Default" value="#4f46e5"></bk-color-picker>
    <bk-color-picker data-state="hover" label="Hover" value="#4f46e5"></bk-color-picker>
    <bk-color-picker data-state="focus" label="Focus" value="#4f46e5"></bk-color-picker>
    <bk-color-picker label="Empty"></bk-color-picker>
    <bk-color-picker label="Invalid" error="Pick a darker colour." value="#fde047"></bk-color-picker>
    <bk-color-picker label="Disabled" disabled value="#4f46e5"></bk-color-picker>
    <bk-color-picker label="Required" required value="#4f46e5"></bk-color-picker>
  </bk-grid>`,
};

/** In a form: required, submits the colour in the `format` of the field. */
export const InAForm: Story = {
  name: "In a form (required)",
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-input label="Label" name="label" value="Urgent"></bk-input>
      <bk-color-picker label="Colour" name="color" required .swatches=${swatches}
        hint="The form submits the hex value."></bk-color-picker>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};
