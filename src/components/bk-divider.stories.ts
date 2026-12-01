import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-divider.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { orientation: string; label: string };

const meta = {
  title: "Layout/Divider",
  component: "bk-divider",
  parameters: { width: "md" },
  args: { orientation: "horizontal", label: "" },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    label: { control: "text", description: "Demo: text in the default slot." },
  },
  // Vertical runs between inline items, horizontal between blocks.
  render: (a) => a.orientation === "vertical"
    ? html`<bk-cluster><bk-text>Before</bk-text><bk-divider orientation="vertical">${a.label}</bk-divider><bk-text>After</bk-text></bk-cluster>`
    : html`<bk-stack><bk-text>Before</bk-text><bk-divider>${a.label}</bk-divider><bk-text>After</bk-text></bk-stack>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** A label in the middle, for example between two ways to sign in. */
export const WithLabel: Story = {
  name: "With label",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-button block variant="solid" tone="accent">Sign in with a passkey</bk-button>
    <bk-divider>or</bk-divider>
    <bk-button block>Sign in with email</bk-button>
  </bk-stack>`,
};

/** `orientation="vertical"` between inline items; it fills the height of the row. */
export const Vertical: Story = {
  render: () => html`<bk-cluster>
    <bk-text variant="small" muted>12 files</bk-text>
    <bk-divider orientation="vertical"></bk-divider>
    <bk-text variant="small" muted>3.4 MB</bk-text>
    <bk-divider orientation="vertical"></bk-divider>
    <bk-text variant="small" muted>Updated today</bk-text>
  </bk-cluster>`,
};

/** Between groups of a form: in a stack the gap of the stack spaces it. */
export const InAStack: Story = {
  name: "In a stack",
  render: () => html`<bk-stack>
    <bk-input-text label="Name" value="Ada Lindholm"></bk-input-text>
    <bk-input-text label="Email" type="email" value="ada@example.com"></bk-input-text>
    <bk-divider></bk-divider>
    <bk-text level="3" variant="h3">Delete account</bk-text>
    <bk-text muted>Deleting your account is permanent.</bk-text>
  </bk-stack>`,
};

/** Outside a layout primitive it spaces itself with --bk-divider-spacing; the colour comes from --bk-divider-color. */
export const Tokens: Story = {
  render: () => html`<div>
    <bk-text>Default spacing (--bk-space-flow)</bk-text>
    <bk-divider></bk-divider>
    <bk-text>Tighter, stronger line</bk-text>
    <bk-divider style="--bk-divider-spacing: var(--bk-space-2); --bk-divider-color: var(--bk-line-strong)"></bk-divider>
    <bk-text>End</bk-text>
  </div>`,
};
