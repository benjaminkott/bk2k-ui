import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-cluster.js";
import "./bk-presence-cursor.js";

type Args = { name: string };

const meta = {
  title: "Display/Presence Cursor",
  component: "bk-presence-cursor",
  args: { name: "Alex Rivera" },
  render: (a) => html`<bk-presence-cursor name=${a.name}></bk-presence-cursor>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** The colour comes from the name: the same name always has the same colour. */
export const Colours: Story = {
  argTypes: { name: { control: false } },
  render: () => html`<bk-cluster>${["Alex Rivera", "Sam Okafor", "Jo Lindqvist", "Mina Takeda"].map((n) => html`<bk-presence-cursor name=${n}></bk-presence-cursor>`)}</bk-cluster>`,
};
