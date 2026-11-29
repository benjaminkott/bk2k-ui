import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-message-tool-group.js";
import "./bk-message-tool.js";
import "./bk-message-reasoning.js";
import "./bk-message.js";
import "./bk-code.js";
import "./bk-text.js";

type Args = { label: string; open: boolean };

const thought = "The tree is clean, so the failing test comes from the last commit. I run it alone to see the error.";

const meta = {
  title: "Conversation/Message Tool Group",
  component: "bk-message-tool-group",
  parameters: { width: "lg" },
  args: { label: "Ran 3 commands", open: true },
  render: (a) => html`<bk-message-tool-group label=${a.label} ?open=${a.open}>
    <bk-message-tool name="git status" state="done"><bk-code slot="output" verbatim>nothing to commit, working tree clean</bk-code></bk-message-tool>
    <bk-message-reasoning>${thought}</bk-message-reasoning>
    <bk-message-tool name="git log -1" state="done"></bk-message-tool>
    <bk-message-tool name="npm test" state="done"></bk-message-tool>
  </bk-message-tool-group>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A run of steps: the line says what it did; open, every step and thought is a task of its own, a row of one surface. */
export const Playground: Story = {};

/** A step runs: a pulse follows the text; closed, the `end` slot names the running step and its time. */
export const Running: Story = {
  render: () => html`<bk-message-tool-group label="Ran 2 commands">
    <bk-message-tool name="git status" state="done"></bk-message-tool>
    <bk-message-tool name="npm test" state="running"><bk-text slot="end" variant="caption">12 s</bk-text></bk-message-tool>
    <bk-text slot="end" variant="inherit" faint overflow="ellipsis">npm test · 12 s</bk-text>
  </bk-message-tool-group>`,
};

/** Steps failed: their count in the danger tone. A failed step opens by itself. */
export const Failed: Story = {
  render: () => html`<bk-message-tool-group label="Ran 3 commands" open>
    <bk-message-tool name="npm ci" state="done"></bk-message-tool>
    <bk-message-tool name="npm test" state="error"><bk-code slot="output" verbatim tone="danger">1 test failed: cart.test.ts</bk-code></bk-message-tool>
    <bk-message-tool name="npm run lint" state="error"><bk-code slot="output" verbatim tone="danger">2 problems</bk-code></bk-message-tool>
  </bk-message-tool-group>`,
};

/** Between the paragraphs of an answer. */
export const InAMessage: Story = {
  render: () => html`<bk-message author="Assistant">
    <p>I check the tree and run the tests.</p>
    <bk-message-tool-group label="Ran 2 commands">
      <bk-message-tool name="git status" state="done"></bk-message-tool>
      <bk-message-tool name="npm test" state="done"></bk-message-tool>
    </bk-message-tool-group>
    <p>All 42 tests pass.</p>
  </bk-message>`,
};
