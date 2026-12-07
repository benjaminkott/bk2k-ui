import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-donut.js";
import "./bk-grid.js";
import "./bk-stack.js";

const channels = [
  { label: "Search", value: 4820 }, { label: "Direct", value: 2310 }, { label: "Social", value: 1240 }, { label: "Email", value: 690 },
];
const many = [
  { label: "Germany", value: 31 }, { label: "France", value: 18 }, { label: "Spain", value: 12 }, { label: "Italy", value: 11 },
  { label: "Austria", value: 8 }, { label: "Poland", value: 7 }, { label: "Belgium", value: 5 }, { label: "Sweden", value: 4 },
  { label: "Denmark", value: 3 }, { label: "Norway", value: 1 },
];

type Args = { heading: string; description: string; variant: string; show: string; bare: boolean; table: boolean; showTotal: boolean; showSummary: boolean } & { [control: string]: unknown };

/**
 * One whole of a few parts as a ring. The legend beside the ring gives the share of each part, because an angle is
 * harder to read than a number.
 */
const meta = {
  title: "Charts/Donut",
  component: "bk-chart-donut",
  args: { heading: "Visits by channel", description: "Last 30 days", variant: "default", show: "share", bare: false, table: false, showTotal: true, showSummary: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["default", "thin", "pie"] },
    show: { control: "inline-radio", options: ["share", "amount"] },
    // A whole that the parts fill: the Part of a whole and Progress ring stories show `max` and `rest-label`.
    max: { control: false }, restLabel: { control: false }, summary: { control: false },
  },
  parameters: { width: "lg" },
  render: (a) => html`<bk-chart-donut heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)}
    variant=${a.variant} show=${a.show} ?bare=${a.bare} ?table=${a.table} ?show-total=${a.showTotal} ?show-summary=${a.showSummary} .data=${channels}></bk-chart-donut>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Four channels with the sum in the centre and the shares in the legend. */
export const Playground: Story = {};

/** `default` is a ring, `thin` a thin ring with round ends, `pie` a full disc without a centre. */
export const Variants: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="16rem">
    <bk-chart-donut heading="Default" show-total .data=${channels}></bk-chart-donut>
    <bk-chart-donut heading="Thin" variant="thin" show-total .data=${channels}></bk-chart-donut>
    <bk-chart-donut heading="Pie" variant="pie" .data=${channels}></bk-chart-donut>
  </bk-grid>`,
};

/** `tone` colours a part by its meaning: the status of the tasks of a release. */
export const Tones: Story = {
  render: () => html`<bk-chart-donut heading="Tasks of the release" show="amount" show-total .data=${[
    { label: "Done", value: 22, tone: "success" }, { label: "In review", value: 7, tone: "info" },
    { label: "Waiting for approval", value: 3, tone: "attention" }, { label: "Blocked", value: 2, tone: "danger" },
  ]}></bk-chart-donut>`,
};

/** A thin ring with one part and `max` is a progress ring. The slot puts the share into the centre. */
export const ProgressRing: Story = {
  name: "Progress ring",
  parameters: { width: "sm" },
  render: () => html`<bk-chart-donut variant="thin" bare aria-label="Storage used" .max=${100} .data=${[{ label: "Used", value: 64 }]}>64%</bk-chart-donut>`,
};

/** The default slot is the centre: a figure and a short label of the app. */
export const Centre: Story = {
  render: () => html`<bk-chart-donut heading="Visits by channel" .data=${channels}>
    9,060<span class="demo-caption">visits</span>
  </bk-chart-donut>`,
};

/** `max` leaves the rest of the ring on the track, and `rest-label` names it: it then reads like a part. */
export const PartOfAWhole: Story = {
  name: "Part of a whole",
  render: () => html`<bk-chart-donut heading="Budget" show="amount" rest-label="Not spent" .max=${50000}
    .valueFormat=${{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
    .data=${[{ label: "Staff", value: 21000 }, { label: "Travel", value: 6400 }, { label: "Equipment", value: 9800, caption: "Two orders open" }]}></bk-chart-donut>`,
};

/** Use a donut for a few parts, where the whole matters. */
export const DoParts: Story = {
  name: "Do: a few parts",
  render: () => html`<bk-chart-donut heading="Visits by channel" show-total .data=${channels}></bk-chart-donut>`,
};

/** Do not use a donut for many parts: the small ones are slivers. Combine them into "Other", or use ranked bars. */
export const DontParts: Story = {
  name: "Don't: many parts",
  render: () => html`<bk-chart-donut heading="Orders by country" .data=${many}></bk-chart-donut>`,
};

/** Every chart describes its data in one line for screen readers; `show-summary` shows it. */
export const Summary: Story = {
  render: () => html`<bk-chart-donut heading="Visits by channel" show-summary .data=${channels}></bk-chart-donut>`,
};

/** The table view: the accessible twin of the chart ("Show as table"). */
export const TableView: Story = {
  name: "Table view",
  render: () => html`<bk-chart-donut heading="Visits by channel" table .data=${channels}></bk-chart-donut>`,
};

/** At rest, and a part with keyboard focus. The tooltip shows with focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-chart-donut aria-label="Visits by channel, at rest" show-total .data=${channels}></bk-chart-donut>
    <bk-chart-donut aria-label="Visits by channel, a part with keyboard focus" show-total data-state="focus" data-state-part="path.hit[data-i='1']" .data=${channels}></bk-chart-donut>
  </bk-stack>`,
};

/** In German: numbers, shares and the built-in texts follow the locale of the element. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-donut heading="Besuche nach Kanal" show-total .data=${[
      { label: "Suche", value: 4820 }, { label: "Direkt", value: 2310 }, { label: "Soziale Medien", value: 1240 }, { label: "E-Mail", value: 690 },
    ]}></bk-chart-donut>
  </div>`,
};
