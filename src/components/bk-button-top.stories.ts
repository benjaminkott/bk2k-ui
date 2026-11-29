import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button-top.js";
import "./bk-stack.js";

type Args = { threshold: number; variant: string; size: string; label?: string };

const lines = Array.from({ length: 40 }, (_, i) => html`<p>Entry ${i + 1}: the log keeps growing while the user reads on.</p>`);

const meta = {
  title: "Actions/Button Top",
  component: "bk-button-top",
  args: { threshold: 200, variant: "outline", size: "md" },
  argTypes: {
    variant: { control: "inline-radio", options: ["ghost", "outline", "soft", "solid", "quiet"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    label: { control: false },
  },
  parameters: { width: "md" },
  render: (a) => html`<div class="demo-stage">
    <div id="top-log" class="demo-scroll" tabindex="0" role="region" aria-label="Log">${lines}</div>
    <bk-button-top for="top-log" threshold=${a.threshold} variant=${a.variant} size=${a.size}></bk-button-top>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Scroll the list down: the button shows at the end edge and takes the user back to the top. */
export const Playground: Story = {};
