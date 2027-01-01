import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-color-panel.js";
import "./bk-input-color.js";
import "./bk-grid.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = {
  label: string; hint: string; error: string; value: string; format: string; formats: string; placeholder: string;
  size: string; alpha: boolean; editable: boolean; required: boolean; disabled: boolean; open?: boolean;
};

const swatches = ["#e4572e", "#f3a712", "#a8c686", "#669bbc", "#7c3aed", "#db2777", "#111827", "#ffffff"];

const meta = {
  title: "Forms/Input Color",
  component: "bk-input-color",
  subcomponents: { BkColorPanel: "bk-color-panel" },
  parameters: { width: "sm" },
  args: {
    label: "Brand colour", hint: "Pick a colour or type any CSS colour.", error: "", value: "#4f46e5", format: "hex", formats: "", placeholder: "",
    size: "md", alpha: false, editable: false, required: false, disabled: false,
  },
  argTypes: {
    format: { control: "inline-radio", options: ["hex", "rgb", "hsl", "oklch"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    open: { control: false },
  },
  render: (a) => html`<bk-input-color label=${a.label} hint=${a.hint} error=${a.error} value=${a.value} format=${a.format}
    formats=${ifDefined(a.formats || undefined)}
    placeholder=${ifDefined(a.placeholder || undefined)} size=${a.size} ?alpha=${a.alpha} ?editable=${a.editable} ?required=${a.required}
    ?disabled=${a.disabled}></bk-input-color>`,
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
    <bk-input-color size="sm" aria-label="Small" value="#4f46e5"></bk-input-color>
    <bk-input-color aria-label="Medium" value="#4f46e5"></bk-input-color>
    <bk-input-color size="lg" aria-label="Large" value="#4f46e5"></bk-input-color>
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
  render: () => html`<bk-input-color label="Label colour" value="#669bbc" .swatches=${[
    { color: "#e4572e", label: "Signal red" }, { color: "#f3a712", label: "Amber" }, { color: "#a8c686", label: "Sage" },
    { color: "#669bbc", label: "Steel blue" }, { color: "#29335c", label: "Navy" },
  ]}></bk-input-color>`,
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

/**
 * `format` sets how the field writes the value: `hex` (default), `rgb`, `hsl` or `oklch`. The text field
 * takes any CSS colour. `alpha` keeps the opacity.
 */
export const Formats: Story = {
  render: () => html`<bk-stack>
    <bk-input-color label="Hex (default)" value="#db2777"></bk-input-color>
    <bk-input-color label="RGB" format="rgb" value="#db2777"></bk-input-color>
    <bk-input-color label="HSL" format="hsl" value="#db2777"></bk-input-color>
    <bk-input-color label="OKLCH" format="oklch" value="#db2777"></bk-input-color>
    <bk-input-color label="OKLCH with opacity" format="oklch" alpha value="oklch(0.6 0.2 250 / 0.5)"></bk-input-color>
  </bk-stack>`,
};

/**
 * `formats` sets the formats that the user can select in the panel. Without `formats` every format is
 * free, and the value is a CSS colour in the selected format. `formats="hex"` keeps the value in hex
 * and shows no switch.
 */
export const AllowedFormats: Story = {
  name: "Allowed formats",
  render: () => html`<bk-stack>
    <bk-input-color label="Every format (default)" value="#669bbc" hint="The value is a CSS colour in the selected format."></bk-input-color>
    <bk-input-color label="Hex or RGB" formats="hex rgb" value="#669bbc"></bk-input-color>
    <bk-input-color label="Hex only" formats="hex" value="#669bbc" hint="The value is always hex."></bk-input-color>
  </bk-stack>`,
};

/** On the panel, `formats="hex"` removes the format switch. */
export const PanelOneFormat: Story = {
  parameters: { width: "xs" },
  name: "Panel with one format",
  render: () => html`<bk-color-panel formats="hex" value="#669bbc"></bk-color-panel>`,
};

/**
 * `clearable` shows a clear button while there is a colour: it sets the value to "" (no colour),
 * for colours that are optional.
 */
/** `editable` puts a text field into the box: type a colour there. The swatch opens the panel. Text that is not a colour shows an error. */
export const Editable: Story = {
  render: () => html`<bk-stack>
    <bk-input-color label="Accent" value="#4f46e5" editable hint="Type a hex value or any CSS colour."></bk-input-color>
    <bk-input-color label="Border" format="rgb" editable clearable></bk-input-color>
  </bk-stack>`,
};

export const Clearable: Story = {
  render: () => html`<bk-stack>
    <bk-input-color label="Highlight" value="#f3a712" clearable hint="No colour uses the theme accent."></bk-input-color>
    <bk-input-color label="Border" clearable></bk-input-color>
  </bk-stack>`,
};

/**
 * `reference` is the colour that the user starts from. While the value differs, the button at the end goes back to it.
 * `reference=""` starts without a colour.
 */
export const Reference: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-input-color label="Background" reference="#4f46e5" value="#0891b2"></bk-input-color>
    <bk-input-color label="Text" reference="#4f46e5" value="#4f46e5"></bk-input-color>
    <bk-input-color label="Tint" reference="" placeholder="As shot" value="#f59e0b"></bk-input-color>
    <bk-input-color label="Line" editable clearable reference="#4f46e5" value="#16a34a"></bk-input-color>
  </bk-stack>`,
};

/** Hover, keyboard focus, empty, invalid, disabled and required side by side. */
export const States: Story = {
  name: "States",
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="sm" align="start">
    <bk-input-color label="Default" value="#4f46e5"></bk-input-color>
    <bk-input-color data-state="hover" label="Hover" value="#4f46e5"></bk-input-color>
    <bk-input-color data-state="focus" label="Focus" value="#4f46e5"></bk-input-color>
    <bk-input-color label="Empty"></bk-input-color>
    <bk-input-color label="Invalid" error="Pick a darker colour." value="#fde047"></bk-input-color>
    <bk-input-color label="Disabled" disabled value="#4f46e5"></bk-input-color>
    <bk-input-color label="Required" required value="#4f46e5"></bk-input-color>
  </bk-grid>`,
};

/** In a form: required, submits the colour in the `format` of the field. */
export const InAForm: Story = {
  name: "In a form (required)",
  render: () => html`<form @submit=${submit}>
    <bk-stack>
      <bk-input-text label="Label" name="label" value="Urgent"></bk-input-text>
      <bk-input-color label="Colour" name="color" required .swatches=${swatches}
        hint="The form submits the hex value."></bk-input-color>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};
