import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-switch.js";

type Args = { label: string; description: string; checked: boolean; disabled: boolean; size: string; labelPosition: string; stateLabels: boolean };

const meta = {
  title: "Forms/Switch",
  component: "bk-switch",
  args: { label: "Email notifications", description: "", checked: true, disabled: false, size: "md", labelPosition: "end", stateLabels: false },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] }, labelPosition: { control: "inline-radio", options: ["end", "start"] } },
  render: (a) => html`<bk-switch label=${a.label} description=${a.description} ?checked=${a.checked} ?disabled=${a.disabled} size=${a.size} label-position=${a.labelPosition} ?state-labels=${a.stateLabels}></bk-switch>`,
} satisfies Meta<Args>;
export default meta;

/** A switch with a control for each property. */
export const Playground: StoryObj<Args> = {};

/** `size` scales the track and the label. */
export const Sizes: StoryObj<Args> = {
  render: () => html`<bk-stack>
    <bk-switch size="sm" checked>Small</bk-switch>
    <bk-switch checked>Medium</bk-switch>
    <bk-switch size="lg" checked>Large</bk-switch>
  </bk-stack>`,
};

/** `description` adds a second line under the label. */
export const WithDescription: StoryObj<Args> = { name: "With description", args: { description: "We send at most one digest per day." } };

/** Several switches in a list of settings. */
export const Settings: StoryObj<Args> = {
  render: () => html`<bk-stack>
    <bk-switch checked>Auto-save</bk-switch>
    <bk-switch>Compact mode</bk-switch>
    <bk-switch disabled>Beta features</bk-switch>
  </bk-stack>`,
};

/** `label-position="start"`: the label first, the switch at the end of the row. A list of options reads like a settings page. */
export const LabelFirst: StoryObj<Args> = {
  name: "Label first",
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-switch label-position="start" checked description="Keep the database between visits.">Persist changes</bk-switch>
    <bk-switch label-position="start" description="Load the demo pages on the first start.">Sample content</bk-switch>
    <bk-switch label-position="start" checked>Debug toolbar</bk-switch>
  </bk-stack>`,
};

/** `state-labels` writes "On" or "Off" in the track; the text follows the page language. */
export const StateLabels: StoryObj<Args> = {
  name: "State labels",
  render: () => html`<bk-stack>
    <bk-switch state-labels size="sm" checked>Small</bk-switch>
    <bk-switch state-labels checked>Medium, on</bk-switch>
    <bk-switch state-labels>Medium, off</bk-switch>
    <bk-switch state-labels size="lg" checked>Large</bk-switch>
    <bk-switch state-labels lang="de">Deutsch, aus</bk-switch>
  </bk-stack>`,
};

/** Every cell shows the state a real pointer or Tab gives. A pressed knob stretches toward the other end. */
export const States: StoryObj<Args> = {
  name: "States",
  render: () => html`<bk-grid min="200px">
    <bk-switch>Default</bk-switch>
    <bk-switch data-state="hover">Hover</bk-switch>
    <bk-switch data-state="active">Pressed</bk-switch>
    <bk-switch data-state="focus">Focus</bk-switch>
    <bk-switch checked data-state="hover">Checked, hover</bk-switch>
    <bk-switch checked data-state="active">Checked, pressed</bk-switch>
    <bk-switch checked data-state="focus">Checked, focus</bk-switch>
    <bk-switch disabled>Disabled</bk-switch>
    <bk-switch checked disabled>Checked, disabled</bk-switch>
    <bk-switch required>Required</bk-switch>
  </bk-grid>`,
};
