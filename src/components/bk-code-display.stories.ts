import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-cluster.js";
import "./bk-code-display.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { value: string; group: number; label: string; variant: "plain" | "boxes"; size: "sm" | "md" | "lg"; copyable: boolean };

const meta = {
  title: "Display/Code Display",
  component: "bk-code-display",
  args: { value: "123456", group: 3, label: "Pairing code", variant: "plain", size: "md", copyable: false },
  render: (a) => html`<bk-code-display value=${a.value} group=${a.group} label=${a.label} variant=${a.variant} size=${a.size} ?copyable=${a.copyable}></bk-code-display>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `plain` shows the characters as text. `boxes` shows one box for each character, as `bk-input-code` does. */
export const Variants: Story = {
  render: () => html`<bk-stack>
    <bk-code-display value="123456" label="Pairing code"></bk-code-display>
    <bk-code-display value="123456" label="Pairing code" variant="boxes"></bk-code-display>
  </bk-stack>`,
};

/** The three sizes. `lg` suits a touch screen that the user reads from a distance. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-code-display value="123456" size="sm"></bk-code-display>
    <bk-code-display value="123456"></bk-code-display>
    <bk-code-display value="123456" size="lg"></bk-code-display>
    <bk-code-display value="123456" size="lg" variant="boxes"></bk-code-display>
  </bk-stack>`,
};

/** `group` sets the number of characters in each group. `0` shows the code without groups. */
export const Groups: Story = {
  render: () => html`<bk-stack>
    <bk-code-display value="WDJBMJHT" group="4"></bk-code-display>
    <bk-code-display value="48213907" group="2"></bk-code-display>
    <bk-code-display value="4821" group="0"></bk-code-display>
  </bk-stack>`,
};

/** `copyable` adds a button that copies the code without the gaps. */
export const Copyable: Story = {
  render: () => html`<bk-stack>
    <bk-code-display value="WDJBMJHT" group="4" label="Device code" copyable></bk-code-display>
    <bk-code-display value="WDJBMJHT" group="4" label="Device code" variant="boxes" size="lg" copyable></bk-code-display>
  </bk-stack>`,
};

/** A pairing: the user compares the code with the code on the display of the device and confirms on the device. */
export const InACard: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-card heading="Pair the device" description="Make sure that the device shows the same code. Then confirm on the device.">
    <bk-code-display value="123456" label="Pairing code" size="lg"></bk-code-display>
    <bk-button slot="footer" variant="outline">Cancel</bk-button>
  </bk-card>`,
};
