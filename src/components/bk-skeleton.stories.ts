import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-avatar.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-skeleton.js";
import "./bk-stack.js";
import "./bk-table.js";
import "./bk-text.js";

const img = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#6d7cff"/><stop offset="1" stop-color="#c86dff"/></linearGradient></defs><rect width="640" height="320" fill="url(#g)"/></svg>`);

type Args = { variant: string; lines: number; size: string };

const meta = {
  title: "Feedback/Skeleton",
  component: "bk-skeleton",
  args: { variant: "text", lines: 3, size: "md" },
  argTypes: {
    variant: { control: "inline-radio", options: ["text", "block", "circle"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    lines: { control: { type: "number", min: 1, max: 8 } },
  },
  parameters: { width: "md" },
  render: (a) => html`<bk-skeleton variant=${a.variant} lines=${a.lines} size=${a.size}></bk-skeleton>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A placeholder shape while content loads. */
export const Playground: Story = {};

/**
 * Lines of text. Without `size` the lines take the line height of the text around them, so a
 * skeleton in a heading is as tall as the heading. The last of several lines is shorter.
 */
export const Text: Story = {
  render: () => html`<bk-stack>
    <bk-skeleton size="lg" style="--bk-skeleton-width: 40%"></bk-skeleton>
    <bk-skeleton lines="4"></bk-skeleton>
    <bk-skeleton size="sm" lines="2"></bk-skeleton>
  </bk-stack>`,
};

/** The three shapes, each in `sm`, `md` and `lg`. A circle is as big as a `bk-avatar` of that size. */
export const Shapes: Story = {
  render: () => html`<bk-stack>
    <bk-cluster>${["sm", "md", "lg"].map((s) => html`<bk-skeleton variant="circle" size=${s}></bk-skeleton>`)}</bk-cluster>
    ${["sm", "md", "lg"].map((s) => html`<bk-skeleton variant="block" size=${s}></bk-skeleton>`)}
  </bk-stack>`,
};

const card = (loading: boolean) => loading
  ? html`<bk-card aria-busy="true">
      <bk-skeleton slot="media" variant="block" style="--bk-skeleton-radius: 0; --bk-skeleton-height: auto; --bk-skeleton-aspect-ratio: 2 / 1"></bk-skeleton>
      <bk-skeleton slot="header" size="lg" style="--bk-skeleton-width: 50%"></bk-skeleton>
      <bk-skeleton slot="actions" variant="circle"></bk-skeleton>
      <span role="status" class="demo-sr-only">Loading project…</span>
      <bk-skeleton lines="3"></bk-skeleton>
    </bk-card>`
  : html`<bk-card heading="Atlas redesign">
      <img slot="media" src=${img} alt="" class="demo-media" />
      <bk-avatar slot="actions" name="Ada Lindholm" size="md"></bk-avatar>
      New navigation, a calmer palette and the component set for all apps. Review on Friday.
    </bk-card>`;

/**
 * A card that loads: the same frame with skeletons in its regions, so nothing jumps when the
 * content arrives. The card has `aria-busy="true"` and one hidden status text; the skeletons are
 * hidden from assistive tech.
 */
export const CardPlaceholder: Story = {
  name: "Card placeholder",
  parameters: { width: "lg" },
  render: () => html`<bk-grid>${card(true)}${card(false)}</bk-grid>`,
};

/** Rows of a table while the data loads: one skeleton per cell, the header stays. */
export const TableRows: Story = {
  name: "Table rows",
  parameters: { width: "lg" },
  render: () => html`<bk-table aria-busy="true">
    <table>
      <caption>Endpoints</caption>
      <thead><tr><th>Endpoint</th><th>Owner</th><th>Requests</th><th>Latency</th></tr></thead>
      <tbody>${[0, 1, 2, 3].map(() => html`<tr>
        <td><bk-skeleton></bk-skeleton></td>
        <td><bk-cluster><bk-skeleton variant="circle" size="sm"></bk-skeleton><bk-skeleton style="--bk-skeleton-width: 60%"></bk-skeleton></bk-cluster></td>
        <td><bk-skeleton style="--bk-skeleton-width: 50%"></bk-skeleton></td>
        <td><bk-skeleton style="--bk-skeleton-width: 40%"></bk-skeleton></td>
      </tr>`)}</tbody>
    </table>
  </bk-table>
  <span role="status" class="demo-sr-only">Loading endpoints…</span>`,
};

/**
 * With reduced motion (`prefers-reduced-motion: reduce`, or `--bk-motion: 0` from the app) the
 * shimmer stops and the shapes are static. In forced colours they show in `GrayText`.
 */
export const ReducedMotion: Story = {
  name: "Reduced motion",
  render: () => html`<bk-stack style="--bk-motion: 0">
    <bk-cluster align="center"><bk-skeleton variant="circle"></bk-skeleton><bk-skeleton style="--bk-skeleton-width: 30%"></bk-skeleton></bk-cluster>
    <bk-skeleton lines="3"></bk-skeleton>
  </bk-stack>`,
};

/** The tokens: colour, shine, radius and line geometry. */
export const Tokens: Story = {
  render: () => html`<bk-stack style="--bk-skeleton-bg: var(--bk-accent-soft); --bk-skeleton-radius: var(--bk-radius-full); --bk-skeleton-line-thickness: 0.5em">
    <bk-skeleton lines="3"></bk-skeleton>
    <bk-skeleton variant="block" size="sm"></bk-skeleton>
  </bk-stack>`,
};
