import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-input-number.js";
import "./bk-stack.js";

type Args = { label: string; hint: string; error: string; placeholder: string; value: string; min?: number; max?: number; step: string; size: string; required: boolean; disabled: boolean; readonly: boolean };

const meta = {
  title: "Forms/Input Number",
  component: "bk-input-number",
  parameters: { width: "xs" },
  args: { label: "Guests", hint: "Up to 12 per table.", error: "", placeholder: "", value: "4", min: 1, max: 12, step: "1", size: "md", required: false, disabled: false, readonly: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (a) => html`<bk-input-number label=${a.label} hint=${a.hint} error=${a.error} placeholder=${a.placeholder}
    value=${a.value} min=${ifDefined(a.min)} max=${ifDefined(a.max)} step=${a.step} size=${a.size}
    ?required=${a.required} ?disabled=${a.disabled} ?readonly=${a.readonly}></bk-input-number>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A number field with steppers, with a control for each property. */
export const Playground: Story = {};

/** `size` sets the height of the field. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-input-number size="sm" aria-label="Small" value="1"></bk-input-number>
    <bk-input-number aria-label="Medium" value="2"></bk-input-number>
    <bk-input-number size="lg" aria-label="Large" value="3"></bk-input-number>
  </bk-stack>`,
};

/** Decimal steps print with the step's precision, in the locale's format (German: comma). */
export const Decimals: Story = {
  render: () => html`<bk-stack>
    <bk-input-number label="Layer height" min="0.04" max="0.4" step="0.02" value="0.2" suffix="mm"></bk-input-number>
    <bk-input-number lang="de" label="Schichthöhe" min="0.04" max="0.4" step="0.02" value="0.2" suffix="mm"></bk-input-number>
  </bk-stack>`,
};

/**
 * `prefix` and `suffix` show a unit or a currency next to the number. The text is not part of the
 * value (the form gets the plain number); screen readers get it in the field description. With a
 * suffix the number moves next to its unit at the end, with only a prefix to the start.
 */
export const Units: Story = {
  render: () => html`<bk-stack>
    <bk-input-number label="Price" min="0" step="0.01" value="1250" prefix="€" .formatOptions=${{ useGrouping: true }}></bk-input-number>
    <bk-input-number label="Width" min="10" max="400" value="120" suffix="mm"></bk-input-number>
    <bk-input-number label="Weight" min="0" step="any" value="750" suffix="g"></bk-input-number>
    <bk-input-number lang="de" label="Preis" min="0" step="0.01" value="49.9" suffix="€"></bk-input-number>
  </bk-stack>`,
};

/** `start` and `end` slots hold an icon or a button inside the box; `icon` is the shorthand for a leading icon. */
export const Slots: Story = {
  render: () => html`<bk-stack>
    <bk-input-number label="Duration" min="5" max="240" step="5" value="45" icon="schedule" suffix="min"></bk-input-number>
    <bk-input-number label="Copies" min="1" max="99" value="3"><bk-icon slot="start" name="person"></bk-icon></bk-input-number>
  </bk-stack>`,
};

/**
 * `clearable` shows a clear button while the field has a value, for numbers that may stay empty.
 * It is not in the tab order; Backspace and Delete empty the field from the keyboard.
 */
export const Clearable: Story = {
  render: () => html`<bk-stack>
    <bk-input-number label="Budget" min="0" step="10" value="500" prefix="€" clearable hint="Leave empty for no limit."></bk-input-number>
    <bk-input-number label="Seed" min="0" value="42" clearable></bk-input-number>
  </bk-stack>`,
};

/** A compact stepper for counts in a row: a small field without a label, named with `aria-label`. */
export const Stepper: Story = {
  render: () => html`<bk-input-number class="demo-w-number" size="sm" aria-label="Spools" min="0" value="2"></bk-input-number>`,
};

/** `scrub` changes the value by dragging the label sideways, like in a design tool. The arrow keys and the buttons stay. */
export const Scrub: Story = {
  parameters: { width: "xs" },
  render: () => html`<bk-stack>
    <bk-input-number label="Width" scrub value="120" step="1" min="0" suffix="px"></bk-input-number>
    <bk-input-number label="Opacity" scrub value="0.5" step="0.05" min="0" max="1"></bk-input-number>
  </bk-stack>`,
};

/** `steppers="none"` hides the − and + buttons for a dense panel. The arrow keys, PageUp/PageDown and `scrub` stay. */
export const NoSteppers: Story = {
  name: "No steppers",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-input-number steppers="none" label-position="start" scrub label="X" value="120" suffix="px"></bk-input-number>
    <bk-input-number steppers="none" label-position="start" scrub label="Y" value="48" suffix="px"></bk-input-number>
    <bk-input-number steppers="none" label-position="start" scrub label="Scale" value="1" step="0.1" min="0"></bk-input-number>
  </bk-stack>`,
};

/** `label-position="start"` puts the label before the box on one row, centred on the box. Hint and error stay below the box. */
export const LabelPosition: Story = {
  name: "Label position",
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-input-number label-position="start" label="Guests" value="4" min="1" max="12" hint="Up to 12 per table."></bk-input-number>
    <bk-input-number label-position="start" label="Tables" value="2" min="1"></bk-input-number>
  </bk-stack>`,
};

/** Hover and keyboard focus land on the field, as a real pointer or Tab does. */
export const States: Story = {
  name: "States",
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="200px" class="demo-grid-start">
    <bk-input-number label="Default" value="4"></bk-input-number>
    <bk-input-number data-state="hover" data-state-part="input" label="Hover" value="4"></bk-input-number>
    <bk-input-number data-state="focus" data-state-part="input" label="Focus" value="4"></bk-input-number>
    <bk-input-number data-state="hover" data-state-part="[part=increment]" label="Button hover" value="4"></bk-input-number>
    <bk-input-number label="At the minimum" min="0" value="0"></bk-input-number>
    <bk-input-number label="Invalid" error="Pick at least one." value="0"></bk-input-number>
    <bk-input-number label="Disabled" disabled value="4"></bk-input-number>
    <bk-input-number label="Read only" readonly value="4"></bk-input-number>
    <bk-input-number label="Required" required></bk-input-number>
  </bk-grid>`,
};
