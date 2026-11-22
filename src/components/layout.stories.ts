import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-bar.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-stack.js";


const meta = {
  title: "Layout/Overview",
  parameters: {
    docs: { description: { component: "Three primitives cover almost every layout: `bk-stack` (column), `bk-cluster` (wrapping row) and `bk-grid` (responsive columns). Spacing is global, not per element: a stack is spaced by `--bk-space-flow`, a cluster by `--bk-space-cluster`, a grid by `--bk-space-components` (retheme them in `tokens.ts` or with `--bk-stack-gap`/`--bk-cluster-gap`/`--bk-grid-gap`)." } },
  },
} satisfies Meta;
export default meta;

export const Composition: StoryObj = {
  render: () => html`<bk-stack>
    <bk-bar>
      <h2 class="demo-heading">Projects</h2>
      <bk-button slot="end">Import</bk-button><bk-button slot="end" variant="solid" tone="accent" icon="add">New</bk-button>
    </bk-bar>
    <bk-grid min="200px">
      ${["Alpha", "Beta", "Gamma", "Delta", "Epsilon"].map((n) => html`<bk-card><strong slot="header">${n}</strong>Updated 2 days ago</bk-card>`)}
    </bk-grid>
  </bk-stack>`,
};
