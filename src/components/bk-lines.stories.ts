import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-code.js";
import "./bk-lines.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { align: string };

const meta = {
  title: "Layout/Lines",
  component: "bk-lines",
  args: { align: "stretch" },
  argTypes: {
    align: { control: "inline-radio", options: ["stretch", "start", "center", "end"] },
  },
  parameters: { width: "sm" },
  render: (a) => html`<bk-lines align=${a.align}>
    <bk-text variant="eyebrow" faint>Last reply · 2 min ago</bk-text>
    <bk-text>The tests pass. I pushed the branch.</bk-text>
  </bk-lines>`,
} satisfies Meta<Args>;
export default meta;

export const Playground: StoryObj<Args> = {};

/** A caption over its content. */
export const CaptionAndContent: StoryObj<Args> = {
  name: "Caption and content",
  argTypes: { align: { control: false } },
  render: () => html`<bk-lines>
    <bk-text variant="caption" mono muted>npm run build-storybook</bk-text>
    <bk-code wrap>info => Output directory: storybook-static</bk-code>
  </bk-lines>`,
};

/** Lines sit close; the parts of a stack keep the flow gap. */
export const InAStack: StoryObj<Args> = {
  name: "In a stack",
  argTypes: { align: { control: false } },
  render: () => html`<bk-stack>
    <bk-lines>
      <bk-text variant="eyebrow" faint>Prices</bk-text>
      <bk-text variant="small" muted>Loaded 3 hours ago.</bk-text>
      <bk-text variant="small" muted>Read 412 transcripts in 0.8 s.</bk-text>
    </bk-lines>
    <bk-lines>
      <bk-text variant="eyebrow" faint>Missing</bk-text>
      <bk-text variant="small" muted>No transcripts found for Codex on Windows.</bk-text>
    </bk-lines>
  </bk-stack>`,
};
