import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-area.js";
import "./bk-chart-mark.js";

/** Deterministic pseudo-random walk, so screenshots stay stable. */
function walk(n: number, start: number, drift: number, noise: number, seed: number) {
  let x = seed, v = start;
  return Array.from({ length: n }, () => {
    x = (x * 9301 + 49297) % 233280;
    v = Math.max(0, v + drift + (x / 233280 - 0.5) * noise);
    return Math.round(v);
  });
}
const direct = walk(45, 4_000, 25, 700, 3), search = walk(45, 6_500, 60, 900, 7), referral = walk(45, 1_800, 12, 400, 13), social = walk(45, 900, 20, 300, 29);
const traffic = direct.map((d, i) => ({ date: new Date(2026, 8, 1 + i), direct: d, search: search[i], referral: referral[i], social: social[i] }));
const sources = [{ key: "direct", label: "Direct" }, { key: "search", label: "Search" }, { key: "referral", label: "Referral" }, { key: "social", label: "Social" }];

type Args = { heading: string; description: string; variant: "stacked" | "percent"; zero: boolean; bare: boolean; showSummary: boolean } & { [control: string]: unknown };

const meta = {
  title: "Charts/Area",
  component: "bk-chart-area",
  parameters: { width: "xl" },
  args: { heading: "Traffic by source", description: "Sessions per day, September and October 2026", variant: "stacked", zero: false, bare: false, showSummary: false },
  argTypes: {
    // a stacked area starts at 0: min acts on bk-chart-line.
    min: { control: false },
    variant: { control: "inline-radio", options: ["stacked", "percent"] },
    // A stack always starts at zero, and the area is always on: the Playground has nothing for them to change.
    zero: { control: false }, labels: { control: false },
    compareLabel: { control: false }, selectable: { control: false }, summary: { control: false }, seriesLabels: { control: false },
  },
  render: (a) => html`<bk-chart-area heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} x="date" x-label="Date"
    variant=${a.variant} ?bare=${a.bare} ?show-summary=${a.showSummary} .data=${traffic} .series=${sources}></bk-chart-area>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Four layers over time, the first at the bottom; the tooltip lists every layer and the total, the legend and direct labels name them. */
export const Playground: Story = {};

/** `variant="percent"` stacks to 100 %: the share of each source; values stay in tooltip and table. */
export const Percent: Story = {
  render: () => html`<bk-chart-area heading="Share of traffic" x="date" x-label="Date" variant="percent" .data=${traffic} .series=${sources}></bk-chart-area>`,
};

/** `bk-chart-mark` children work as in the line chart: a launch date over the layers. */
export const Marks: Story = {
  render: () => html`<bk-chart-area heading="Traffic by source" x="date" x-label="Date" show-summary .data=${traffic} .series=${sources}>
    <bk-chart-mark axis="category" value="2026-09-20" label="Campaign" tone="info"></bk-chart-mark>
  </bk-chart-area>`,
};

/** `selectable` works as in the line chart: drag, two clicks, or Shift + arrow keys and Enter. */
export const Selectable: Story = {
  render: () => html`<bk-chart-area heading="Traffic by source" description="Drag over the plot to zoom into a range" x="date" x-label="Date" selectable .data=${traffic} .series=${sources}></bk-chart-area>`,
};

/** German locale: dates, numbers, the summary and the built-in texts follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-area heading="Zugriffe nach Quelle" x="date" x-label="Datum" show-summary .data=${traffic}
      .series=${[{ key: "direct", label: "Direkt" }, { key: "search", label: "Suche" }, { key: "referral", label: "Verweise" }]}></bk-chart-area>
  </div>`,
};
