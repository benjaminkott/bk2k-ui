import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-link.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { variant: "standalone" | "inline"; text: string };

const meta = {
  title: "Navigation/Link",
  component: "bk-link",
  args: { variant: "standalone", text: "See all usage" },
  argTypes: { variant: { control: "inline-radio", options: ["standalone", "inline"] } },
  render: (a) => html`<bk-link href="#" variant=${a.variant}>${a.text}</bk-link>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `standalone` at the end of a row; `inline` inside a sentence, in the colour of the text around it. */
export const Variants: Story = {
  parameters: { width: "sm" },
  argTypes: { variant: { control: false }, text: { control: false } },
  render: () => html`<bk-stack>
    <bk-item-group label="Environment">
      <bk-item icon="devices">Remote Control<bk-link slot="end" href="#" target="_blank">Open in Assistant</bk-link></bk-item>
    </bk-item-group>
    <bk-text variant="small" muted>412 requests at API prices, subagents included. <bk-link variant="inline" href="#">See all usage</bk-link></bk-text>
  </bk-stack>`,
};

/** Interaction states: hover makes the underline of a standalone link full, keyboard focus shows the ring. */
export const States: Story = {
  argTypes: { variant: { control: false }, text: { control: false } },
  render: () => html`<bk-stack>
    <bk-link href="#">Rest</bk-link>
    <bk-link href="#" data-state="hover">Hover</bk-link>
    <bk-link href="#" data-state="focus">Focus</bk-link>
    <bk-link href="#" variant="inline" data-state="focus">Inline focus</bk-link>
  </bk-stack>`,
};
