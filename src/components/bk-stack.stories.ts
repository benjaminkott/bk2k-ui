import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-stack.js";
import "./bk-card.js";
import "./bk-surface.js";
import "./bk-panel.js";
import "./bk-lines.js";
import "./bk-text.js";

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

/** Different containers share the component rhythm; their content keeps its own text rhythm. */
export const MixedContainers: StoryObj<Args> = {
  name: "Mixed containers",
  parameters: { width: "md" },
  argTypes: { align: { control: false } },
  render: () => html`<bk-stack>
    <bk-card heading="Project summary">
      <bk-lines><bk-text>Release preparation</bk-text><bk-text muted>Three documents are ready for review.</bk-text></bk-lines>
    </bk-card>
    <bk-surface>
      <bk-lines><bk-text>Review notes</bk-text><bk-text muted>Collect feedback before publishing the next version.</bk-text></bk-lines>
    </bk-surface>
    <bk-panel heading="Activity">
      <bk-lines><bk-text>Review requested</bk-text><bk-text muted>The project team can now inspect the documents.</bk-text></bk-lines>
    </bk-panel>
  </bk-stack>`,
};
