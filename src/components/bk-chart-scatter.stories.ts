import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-scatter.js";

/** Deterministic pseudo-random numbers, so screenshots stay stable. */
function rand(seed: number) {
  let x = seed;
  return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
}
const r = rand(17);
const requests = Array.from({ length: 60 }, (_, i) => {
  const kb = Math.round(5 + r() * 480);
  return { name: `Request ${i + 1}`, kb, ms: Math.round(40 + kb * 0.45 + r() * 90), method: ["GET", "POST", "PUT"][i % 3] };
});
const names = ["Alex Rivera", "Sam Lee", "Kim Park", "Jo Chen", "Robin Das", "Maya Ortiz", "Lee Novak", "Ari Cohen", "Eli Stone", "Noa Weiss", "Tim Hall", "Zoe Reed"];
const customers = names.map((name, i) => ({ name, orders: Math.round(4 + r() * 60), spend: Math.round(300 + r() * 9000), revenue: Math.round(1000 + r() * 40000), plan: ["Free", "Pro", "Team"][i % 3] }));

type Args = { heading: string; description: string; xLabel: string; yLabel: string; bare: boolean; showSummary: boolean } & { [control: string]: unknown };

const meta = {
  title: "Charts/Scatter",
  component: "bk-chart-scatter",
  parameters: { width: "xl" },
  args: { heading: "Latency by payload size", description: "One dot per request", xLabel: "KB", yLabel: "ms", bare: false, showSummary: false },
  // x and y name fields of the rows; the Playground has no size, group or name field: the Bubbles story shows them.
  argTypes: { x: { control: false }, y: { control: false }, sizeLabel: { control: false }, summary: { control: false } },
  render: (a) => html`<bk-chart-scatter heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} x="kb" y="ms"
    x-label=${ifDefined(a.xLabel || undefined)} y-label=${ifDefined(a.yLabel || undefined)} ?bare=${a.bare} ?show-summary=${a.showSummary} .data=${requests}></bk-chart-scatter>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Two measures against each other: hover finds the nearest dot, the arrow keys move to the nearest dot in that direction. */
export const Playground: Story = {};

/** `size` turns dots into bubbles (area follows the value), `group` colours them with a legend, `name` titles the tooltip. */
export const Bubbles: Story = {
  render: () => html`<bk-chart-scatter heading="Customers" description="Bubble size is revenue" x="orders" y="spend" size="revenue" group="plan" name="name"
    x-label="Orders" y-label="Spend" size-label="Revenue" y-format='{"style":"currency","currency":"EUR","maximumFractionDigits":0}' show-summary .data=${customers}></bk-chart-scatter>`,
};

/** Groups without a size: a dot per row in the colour of its group. */
export const Groups: Story = {
  render: () => html`<bk-chart-scatter heading="Latency by method" x="kb" y="ms" group="method" x-label="KB" y-label="ms" .data=${requests}></bk-chart-scatter>`,
};

/** German locale: numbers, the summary and the built-in texts follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-scatter heading="Latenz nach Größe" x="kb" y="ms" x-label="KB" y-label="ms" show-summary .data=${requests}></bk-chart-scatter>
  </div>`,
};
