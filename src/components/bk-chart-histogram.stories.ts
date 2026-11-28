import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-histogram.js";

const scoreBins = [
  { from: 0, to: 1, count: 2 }, { from: 1, to: 2, count: 3 }, { from: 2, to: 3, count: 6 }, { from: 3, to: 4, count: 9 },
  { from: 4, to: 5, count: 14 }, { from: 5, to: 6, count: 21 }, { from: 6, to: 7, count: 18 }, { from: 7, to: 8, count: 12 },
  { from: 8, to: 9, count: 7 }, { from: 9, to: 10, count: 3 },
];
let seed = 42;
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
const latencies = Array.from({ length: 600 }, () => Math.round(80 + -Math.log(1 - rnd()) * 120));

type Args = { heading: string; description: string; labels: boolean; binCount: number };

const meta = {
  title: "Charts/Histogram",
  component: "bk-chart-histogram",
  parameters: { width: "lg" },
  args: { heading: "Design Score distribution", description: "Your 87 models", labels: true },
  // Ready-made bins win over values: the bin count only matters in "From values".
  argTypes: { binCount: { control: false } },
  render: (a) => html`<bk-chart-histogram heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} ?labels=${a.labels}
    count-label="Models" range-label="Design Score" .bins=${scoreBins}></bk-chart-histogram>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Ready-made bins: contiguous bars separated by the 2px surface gap, counts above when they fit. */
export const Playground: Story = {};

/** Raw values binned on round edges (`values` + `bin-count`). */
export const FromValues: Story = {
  name: "From values",
  args: { binCount: 12 },
  argTypes: { binCount: { control: { type: "number", min: 2, max: 40 } } },
  render: (a) => html`<bk-chart-histogram heading="Response time" description="600 requests, ms" count-label="Requests" range-label="Milliseconds"
    bin-count=${a.binCount} .values=${latencies}></bk-chart-histogram>`,
};
