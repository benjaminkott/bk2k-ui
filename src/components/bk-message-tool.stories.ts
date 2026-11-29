import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-message-tool.js";
import "./bk-message.js";
import "./bk-code.js";
import "./bk-code-stack.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { name: string; state: string; open: boolean; stateText: string };

const meta = {
  title: "Conversation/Message Tool",
  component: "bk-message-tool",
  parameters: { width: "lg" },
  args: { name: "search_docs", state: "done", open: false, stateText: "" },
  argTypes: { state: { control: "inline-radio", options: ["pending", "running", "waiting", "done", "error", "denied"] } },
  render: (a) => html`<bk-message-tool name=${a.name} state=${a.state} ?open=${a.open} state-text=${a.stateText || undefined}>
    <bk-code slot="input" language="json">{ "query": "release notes" }</bk-code>
    <bk-code slot="output" verbatim>3 results: Release notes 2.4, Migration guide, Changelog</bk-code>
  </bk-message-tool>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One tool call: the line shows the state as an icon and a text; it opens to the input and the result. */
export const Playground: Story = {};

/** Every state: queued, running, waiting for the user, done, failed (open, so the reason shows), denied. */
export const Lifecycle: Story = {
  render: () => html`<bk-stack>
    <bk-message-tool name="read_file" state="pending"></bk-message-tool>
    <bk-message-tool name="search_docs" state="running"></bk-message-tool>
    <bk-message-tool name="run_command" state="waiting"></bk-message-tool>
    <bk-message-tool name="list_tables" state="done"></bk-message-tool>
    <bk-message-tool name="deploy" state="denied"></bk-message-tool>
    <bk-message-tool name="run_tests" state="error">
      <bk-code-stack slot="output" .trace=${`AssertionError: expected 3 to be 2
    at check (src/cart.test.ts:14:5)
    at run (node_modules/test-runner/index.js:10:1)
    at next (node_modules/test-runner/index.js:20:1)`}></bk-code-stack>
    </bk-message-tool>
  </bk-stack>`,
};

/** The `summary` slot says what the call did in words; the `end` slot adds a quiet detail, here the duration. */
export const Summary: Story = {
  render: () => html`<bk-message-tool name="search_docs" state="done">
    <span slot="summary">Searched the docs for <strong>release</strong></span>
    <bk-text slot="end" variant="caption">1.2 s</bk-text>
    <bk-code slot="input" language="json">{ "query": "release" }</bk-code>
  </bk-message-tool>`,
};

/** Running with the time it has run in `end`: the time takes the place of "Running", the pulse already says it runs. */
export const RunningWithTime: Story = {
  render: () => html`<bk-message-tool name="search_docs" state="running"><bk-text slot="end" variant="caption">12 s</bk-text></bk-message-tool>`,
};

/** Tool calls between the paragraphs of an answer. */
export const InAMessage: Story = {
  render: () => html`<bk-message author="Assistant">
    <p>I look the release up in the docs.</p>
    <bk-message-tool name="search_docs" state="done">
      <bk-code slot="input" language="json">{ "query": "release" }</bk-code>
      <bk-code slot="output" verbatim>3 results</bk-code>
    </bk-message-tool>
    <p>The latest release is 2.4.</p>
  </bk-message>`,
};
