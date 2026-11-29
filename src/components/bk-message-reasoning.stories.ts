import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-message-reasoning.js";
import "./bk-message.js";
import "./bk-button.js";
import "./bk-message-tool.js";
import "./bk-prose.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { busy: boolean; duration: number; label: string; open?: boolean };

const thought = "First I list the tables that hold orders. The orders table has a status column, so a filter on it gives the open orders. Then I count them per day.";

const meta = {
  title: "Conversation/Message Reasoning",
  component: "bk-message-reasoning",
  parameters: { width: "lg" },
  args: { busy: false, duration: 12, label: "" },
  argTypes: { open: { control: false } },
  render: (a) => html`<bk-message-reasoning ?busy=${a.busy} duration=${a.duration} label=${a.label || undefined}>${thought}</bk-message-reasoning>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Done: "Thought for 12 s", closed. The user opens it to read the thoughts. */
export const Playground: Story = {};

/** `busy`: "Thinking…" with a shimmer (none with reduced motion), open while the thoughts come in. "Answer now" in `actions` skips the rest. */
export const Busy: Story = {
  render: () => html`<bk-message-reasoning busy>${thought}<bk-button slot="actions" size="sm" variant="ghost">Answer now</bk-button></bk-message-reasoning>`,
};

const markdown = "<p>The orders table has a <code>status</code> column.</p>\n<p>A filter on it gives the open orders; then I count them per day.</p>\n";

/** The thought as markdown in a `bk-prose`: the white space around it and between its paragraphs adds no empty lines. */
export const Markdown: Story = {
  render: () => html`<bk-message-reasoning open>
    <bk-prose .html=${markdown}></bk-prose>
  </bk-message-reasoning>`,
};

/** Between tool steps: the same full row, icon, text and chevron on the same lines. */
export const WithSteps: Story = {
  render: () => html`<bk-stack>
    <bk-message-reasoning>${thought}</bk-message-reasoning>
    <bk-message-tool name="list_tables" state="done"></bk-message-tool>
    <bk-message-tool name="count_orders" state="done"></bk-message-tool>
    <bk-message-reasoning open>${thought}</bk-message-reasoning>
    <bk-message-tool name="search_docs" state="running"><bk-text slot="end" variant="caption">12 s</bk-text></bk-message-tool>
  </bk-stack>`,
};

/** Before the answer in a message. */
export const InAMessage: Story = {
  render: () => html`<bk-message author="Assistant">
    <bk-message-reasoning duration="8">${thought}</bk-message-reasoning>
    <p>There are 14 open orders, most of them from Monday.</p>
  </bk-message>`,
};
