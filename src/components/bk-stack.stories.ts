import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-stack.js";

const box = (t: string) => html`<div class="demo-box">${t}</div>`;
type Args = { align: string };

const meta = {
  title: "Layout/Stack",
  component: "bk-stack",
  args: { align: "stretch" },
  argTypes: {
    align: { control: "inline-radio", options: ["stretch", "start", "center", "end"] },
  },
  render: (a) => html`<bk-stack align=${a.align}>${box("One")}${box("Two")}${box("Three")}</bk-stack>`,
} satisfies Meta<Args>;
export default meta;

export const Playground: StoryObj<Args> = {};
