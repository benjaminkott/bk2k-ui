import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkMessageBranches } from "./bk-message-branches.js";
import "./bk-message-branches.js";
import "./bk-message.js";
import "./bk-button.js";

type Args = { index: number; count: number; label?: string };

const answers = ["How about \"Northwind\"?", "How about \"Harbor\"?", "How about \"Lantern\"?"];

const meta = {
  title: "Conversation/Message Branches",
  component: "bk-message-branches",
  args: { index: 2, count: 3 },
  argTypes: { label: { control: false } },
  render: (a) => html`<bk-message-branches index=${a.index} count=${a.count}></bk-message-branches>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The position between two buttons. At the ends a button is off and says why. */
export const Playground: Story = {};

/** In the actions of a message: a step shows the other version of the answer. */
export const InAMessage: Story = {
  parameters: { width: "lg" },
  render: () => {
    const onChange = (e: Event) => {
      const branches = e.target as BkMessageBranches;
      const text = branches.closest("bk-message")!.querySelector("span:not([slot])")!;
      text.textContent = answers[branches.index - 1];
    };
    return html`<bk-message author="Assistant">
      <span>${answers[1]}</span>
      <bk-button slot="actions" variant="ghost" size="sm" icon="refresh" label="Regenerate" data-reveal="false"></bk-button>
      <bk-message-branches slot="actions" data-reveal="false" index="2" count="3" @change=${onChange}></bk-message-branches>
    </bk-message>`;
  },
};
