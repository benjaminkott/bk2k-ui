import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-message-approval.js";
import "./bk-message.js";
import "./bk-message-tool.js";
import "./bk-code.js";
import "./bk-button.js";
import "./bk-stack.js";

type Args = { heading: string; tone: string; outcome: string; level?: number; outcomeText?: string };

const meta = {
  title: "Conversation/Message Approval",
  component: "bk-message-approval",
  parameters: { width: "lg" },
  args: { heading: "Run a command", tone: "attention", outcome: "" },
  argTypes: {
    tone: { control: "inline-radio", options: ["attention", "warning", "danger", "info", "neutral"] },
    outcome: { control: "inline-radio", options: ["", "approved", "denied"] },
    level: { control: false }, outcomeText: { control: false },
  },
  render: (a) => html`<bk-message-approval heading=${a.heading} tone=${a.tone} outcome=${a.outcome || undefined}>
    <bk-code verbatim>rm -rf dist/</bk-code>
  </bk-message-approval>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A request that waits for the user: the detail, then Allow and Deny. */
export const Playground: Story = {};

/** `tone`: `attention` waits for the user (default); `warning` and `danger` mark a risky action. The whole border and the tint show it. */
export const Tones: Story = {
  render: () => html`<bk-stack>
    ${(["attention", "warning", "danger", "info", "neutral"] as const).map((t) => html`<bk-message-approval heading=${`Write to the database (${t})`} tone=${t}>
      <bk-code verbatim>UPDATE orders SET status = 'paid' WHERE id = 42;</bk-code></bk-message-approval>`)}
  </bk-stack>`,
};

/** After the decision the buttons go and a line says who decided what. */
export const Decided: Story = {
  render: () => html`<bk-stack>
    <bk-message-approval heading="Run a command" outcome="approved"><bk-code verbatim>npm run build</bk-code></bk-message-approval>
    <bk-message-approval heading="Delete a branch" outcome="denied"><bk-code verbatim>git push origin --delete feature/old</bk-code></bk-message-approval>
  </bk-stack>`,
};

/** The `actions` slot: own buttons, here a third choice. Buttons with `data-decision` decide on click. */
export const Actions: Story = {
  render: () => html`<bk-message-approval heading="Send the email to 240 customers" tone="warning">
    <bk-button slot="actions" size="sm" variant="solid" tone="accent" data-decision="allow">Send</bk-button>
    <bk-button slot="actions" size="sm" data-decision="deny">Don't send</bk-button>
    <bk-button slot="actions" size="sm" variant="ghost">Show the list</bk-button>
  </bk-message-approval>`,
};

/** In a message, under the tool call that waits for it. */
export const InAMessage: Story = {
  render: () => html`<bk-message author="Assistant">
    <p>The build output is old. I remove it before the new build.</p>
    <bk-message-tool name="run_command" state="waiting"></bk-message-tool>
    <bk-message-approval heading="Run a command"><bk-code verbatim>rm -rf dist/</bk-code></bk-message-approval>
  </bk-message>`,
};
