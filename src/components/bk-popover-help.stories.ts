import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-cluster.js";
import "./bk-input-text.js";
import "./bk-popover-help.js";
import "./bk-stack.js";

type Args = { heading: string; label: string; placement: string; size: string };

const meta = {
  title: "Overlays/Popover Help",
  component: "bk-popover-help",
  args: { heading: "Retention", label: "", placement: "bottom-start", size: "sm" },
  argTypes: {
    placement: { control: "select", options: ["bottom-start", "bottom", "bottom-end", "top-start", "top", "top-end"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
  render: (a) => html`<div class="demo-stage">
    <bk-popover-help heading=${a.heading} label=${a.label || "More information"} placement=${a.placement} size=${a.size}>
      Backups are kept for 30 days. Older backups are deleted every night.
    </bk-popover-help>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A small info button opens a short note on click. */
export const Playground: Story = {};

/** Next to a term in a line of text. */
export const NextToText: Story = {
  name: "Next to text",
  render: () => html`<div class="demo-stage">
    <bk-cluster>
      <span>Monthly recurring revenue</span>
      <bk-popover-help label="About monthly recurring revenue">The normalised revenue of all active plans in one month.</bk-popover-help>
    </bk-cluster>
  </div>`,
};

/** The button in its interaction states. Open the panel with the button in the other stories. */
export const States: Story = {
  render: () => html`<bk-cluster>
    <bk-popover-help data-state="hover" data-state-part="button[part='control']" label="Hover">Note</bk-popover-help>
    <bk-popover-help data-state="focus" data-state-part="button[part='control']" label="Focus">Note</bk-popover-help>
    <bk-popover-help data-state="active" data-state-part="button[part='control']" label="Pressed">Note</bk-popover-help>
  </bk-cluster>`,
};

/** In the `label-end` slot of a field: the help stands beside the label, and the field keeps its height. */
export const InAForm: Story = {
  name: "In a form",
  parameters: { width: "sm" },
  render: () => html`<div class="demo-stage">
    <bk-stack>
      <bk-input-text label="API token" type="password" value="example-token">
        <bk-popover-help slot="label-end" heading="API token">Create a token in your account settings. Treat it like a password.</bk-popover-help>
      </bk-input-text>
      <bk-input-text label="Name" value="Backoffice"></bk-input-text>
    </bk-stack>
  </div>`,
};

/** Button name and panel come from the page language; `label` overrides the name. */
export const Localized: Story = {
  render: () => html`<div class="demo-stage" lang="de">
    <bk-popover-help heading="Aufbewahrung">Sicherungen bleiben 30 Tage erhalten.</bk-popover-help>
  </div>`,
};
