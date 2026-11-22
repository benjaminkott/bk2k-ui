import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-checkbox.js";
import "./bk-stack.js";
import "./bk-grid.js";

type Args = { label: string; hint: string; checked: boolean; indeterminate: boolean; disabled: boolean; required: boolean; size: string };

const meta = {
  title: "Forms/Checkbox",
  component: "bk-checkbox",
  args: { label: "I accept the terms", hint: "", checked: false, indeterminate: false, disabled: false, required: false, size: "md" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-checkbox label=${a.label} hint=${a.hint} ?checked=${a.checked} ?indeterminate=${a.indeterminate} ?disabled=${a.disabled} ?required=${a.required} size=${a.size}></bk-checkbox>`,
} satisfies Meta<Args>;
export default meta;

export const Playground: StoryObj<Args> = {};
/** `size` scales the box and the label. `<bk-radio>` in a `<bk-radio-group>` of the same size has the same box. */
export const Sizes: StoryObj<Args> = {
  render: () => html`<bk-stack>
    <bk-checkbox size="sm" checked>Small</bk-checkbox>
    <bk-checkbox checked>Medium</bk-checkbox>
    <bk-checkbox size="lg" checked>Large</bk-checkbox>
  </bk-stack>`,
};

/** Unchecked, checked and indeterminate; hover, pressed and keyboard focus; disabled, required, with a hint. */
export const States: StoryObj<Args> = {
  render: () => html`<bk-grid min="200px" class="demo-grid-start">
    <bk-checkbox>Unchecked</bk-checkbox>
    <bk-checkbox checked>Checked</bk-checkbox>
    <bk-checkbox indeterminate>Indeterminate</bk-checkbox>
    <bk-checkbox data-state="hover">Hover</bk-checkbox>
    <bk-checkbox data-state="active">Pressed</bk-checkbox>
    <bk-checkbox data-state="focus">Focus</bk-checkbox>
    <bk-checkbox checked data-state="hover">Checked, hover</bk-checkbox>
    <bk-checkbox checked data-state="focus">Checked, focus</bk-checkbox>
    <bk-checkbox disabled>Disabled</bk-checkbox>
    <bk-checkbox checked disabled>Checked, disabled</bk-checkbox>
    <bk-checkbox required>Required</bk-checkbox>
    <bk-checkbox checked hint="Applies to all projects.">With hint</bk-checkbox>
  </bk-grid>`,
};
