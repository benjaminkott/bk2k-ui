import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-message-feedback.js";
import "./bk-message-branches.js";
import "./bk-message.js";
import "./bk-button.js";
import "./bk-cluster.js";

type Args = { value: string; disabled: boolean; label?: string };

const meta = {
  title: "Conversation/Message Feedback",
  component: "bk-message-feedback",
  args: { value: "", disabled: false },
  argTypes: { value: { control: "inline-radio", options: ["", "up", "down"] }, label: { control: false } },
  render: (a) => html`<bk-message-feedback value=${a.value} ?disabled=${a.disabled}></bk-message-feedback>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Two buttons in a radio group: one Tab stop, ← and → choose. A second click takes the rating back. */
export const Playground: Story = {};

/** The `comment` slot shows after a rating: a button that asks for more. */
export const Comment: Story = {
  render: () => html`<bk-message-feedback value="down">
    <bk-button slot="comment" size="sm" variant="ghost">Tell us more</bk-button>
  </bk-message-feedback>`,
};

/** A rating button at rest, under the pointer, pressed and with keyboard focus; then a chosen rating and a disabled group. */
export const States: Story = {
  render: () => html`<bk-cluster>
    <bk-message-feedback label="At rest"></bk-message-feedback>
    <bk-message-feedback label="Hover" data-state="hover" data-state-part="button[part='good']"></bk-message-feedback>
    <bk-message-feedback label="Pressed" data-state="active" data-state-part="button[part='good']"></bk-message-feedback>
    <bk-message-feedback label="Focus" data-state="focus" data-state-part="button[part='good']"></bk-message-feedback>
    <bk-message-feedback label="Chosen" value="up"></bk-message-feedback>
    <bk-message-feedback label="Disabled, hover" disabled data-state="hover" data-state-part="button[part='good']" data-state-still></bk-message-feedback>
  </bk-cluster>`,
};

/** In the actions of a message, with copy and the versions of the answer. A rating stays in view. */
export const InAMessage: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-message author="Assistant">
    How about "Northwind" as the name of the project?
    <bk-button slot="actions" variant="ghost" size="sm" icon="copy" label="Copy" data-reveal="false"></bk-button>
    <bk-message-feedback slot="actions" value="up"></bk-message-feedback>
    <bk-message-branches slot="actions" data-reveal="false" index="2" count="3"></bk-message-branches>
  </bk-message>`,
};
