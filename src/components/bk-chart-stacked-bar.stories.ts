import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-stacked-bar.js";
import "./bk-bar.js";
import "./bk-stack.js";
import "./bk-lines.js";

const storage = [
  { label: "Images", value: 413 }, { label: "Video", value: 268 }, { label: "Documents", value: 121 },
  { label: "Backups", value: 64 }, { label: "Other", value: 22 },
];
const coverage = [{ label: "Fresh", value: 1180 }, { label: "Stale", value: 420 }, { label: "Never crawled", value: 160 }];

type Args = { heading: string; description: string; variant: string; show: string; bare: boolean; max: number };

/**
 * One whole split into ≤ 6 parts. Built instead of a donut: the dataviz references deprioritise
 * donuts and pies (angles and arcs compare worse than lengths) and answer part-to-whole with a
 * segmented bar, ranked bars or a stacked bar chart.
 */
const meta = {
  title: "Charts/Stacked Bar",
  component: "bk-chart-stacked-bar",
  args: { heading: "Storage by type", description: "888 GB of 1 TB used", variant: "tall", show: "share", bare: false, max: 1000 },
  argTypes: {
    variant: { control: "inline-radio", options: ["tall", "thin"] },
    show: { control: "inline-radio", options: ["share", "amount"] },
  },
  parameters: { width: "lg" },
  render: (a) => html`<div>
    <bk-chart-stacked-bar heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} variant=${a.variant} show=${a.show} .max=${a.max} ?bare=${a.bare}
      value-format='{"style":"unit","unit":"gigabyte"}' .data=${storage}></bk-chart-stacked-bar>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Tall: shares printed inside where they fit, a legend of names only. Narrow parts print nothing; hover, focus and the table give their values. */
export const Playground: Story = {};

const tones = ["neutral", "accent", "info", "success", "warning", "danger", "attention"] as const;

/** `tone` colours a part by its meaning. `color` and `slot` win over `tone` when a part has them. */
export const Tones: Story = {
  render: () => html`<bk-chart-stacked-bar heading="Tones" show="amount"
    .data=${tones.map((tone) => ({ label: tone[0].toUpperCase() + tone.slice(1), value: 10, tone }))}></bk-chart-stacked-bar>`,
};

/** Amounts instead of shares. */
export const Amounts: Story = {
  render: () => html`<div>
    <bk-chart-stacked-bar heading="Storage by type" show="amount" value-format='{"style":"unit","unit":"gigabyte"}' .data=${storage}></bk-chart-stacked-bar>
  </div>`,
};

/** Thin, beside the figures it summarises: the text carries the numbers, the bar the proportion. */
export const Thin: Story = {
  parameters: { width: "md" },
  render: () => html`<div>
    <bk-stack>
      <bk-bar class="demo-small">
        Keyword coverage<span slot="end" class="demo-muted demo-tabular">1,180 / 1,760 · 67%</span>
      </bk-bar>
      <bk-chart-stacked-bar variant="thin" aria-label="Keyword coverage" .data=${coverage}></bk-chart-stacked-bar>
    </bk-stack>
  </div>`,
};

/** Rows of thin bars sharing one legend, bare. */
export const Rows: Story = {
  parameters: { width: "md" },
  render: () => html`<div>
    <bk-stack>
      ${[["Project Alpha", [5, 3, 2]], ["Project Beta", [2, 6, 1]], ["Project Gamma", [7, 1, 0]]].map(([name, v]) => html`<bk-lines>
        <span class="demo-small">${name}</span>
        <bk-chart-stacked-bar variant="thin" bare aria-label="${name} tasks"
          .data=${[{ label: "Done", value: (v as number[])[0] }, { label: "In progress", value: (v as number[])[1] }, { label: "Blocked", value: (v as number[])[2] }]}></bk-chart-stacked-bar>
      </bk-lines>`)}
    </bk-stack>
  </div>`,
};

/**
 * `rest-label` names the rest up to `max`: here what a new salary still lacks to keep its value. It reads like a part.
 * `show-total` prints the sum after the bar; the raise is too small for its number, so the legend carries it.
 */
export const NamedRest: Story = {
  name: "Named rest",
  render: () => html`<bk-chart-stacked-bar heading="New salary" show="amount" show-total rest-label="Missing to keep the value" .max=${4800}
    .valueFormat=${{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
    .data=${[{ label: "Old salary", value: 4200 }, { label: "Raise", value: 300 }]}></bk-chart-stacked-bar>`,
};

/** `max`: the parts don't fill the whole, so the rest stays empty. A `hatched` part is a reserve: here the buffer a context window keeps free. */
export const PartOfAWhole: Story = {
  name: "Part of a whole",
  render: () => html`<bk-chart-stacked-bar heading="Context window" variant="thin" .max=${200000} .data=${[
    { label: "Messages", value: 61000 }, { label: "System prompt", value: 18000 }, { label: "Tools", value: 12000 },
    { label: "Auto-compact buffer", value: 33000, pattern: "hatched", color: "var(--bk-line-hover)" }]}></bk-chart-stacked-bar>`,
};

/**
 * A segmented progress bar: each part has a `tone` and a `caption`, and the parts fill up to `max`. The legend shows the
 * caption as a second, quieter line under the label.
 */
export const SegmentedProgress: Story = {
  name: "Segmented progress",
  render: () => html`<bk-chart-stacked-bar heading="Tasks of the release" show="amount" .max=${40} rest-label="Not started"
    .data=${[
      { label: "Done", value: 22, tone: "success", caption: "Closed this week: 5" },
      { label: "In review", value: 7, tone: "info", caption: "Two reviewers" },
      { label: "Waiting for approval", value: 3, tone: "attention", caption: "Since Monday" },
      { label: "Blocked", value: 2, tone: "danger", caption: "Waits for the API" },
    ]}></bk-chart-stacked-bar>`,
};
