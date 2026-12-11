import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-stack.js";
import "./bk-chart-bar.js";
import "./bk-chart-mark.js";
import "./bk-grid.js";

const week = [
  { day: "Mon", views: 980 }, { day: "Tue", views: 1240 }, { day: "Wed", views: 1130 }, { day: "Thu", views: 1420 },
  { day: "Fri", views: 1610 }, { day: "Sat", views: 720 }, { day: "Sun", views: 1312 },
];
const quarters = [
  { q: "Q1", web: 42_000, ios: 31_000, android: 18_500 },
  { q: "Q2", web: 46_500, ios: 33_800, android: 22_000 },
  { q: "Q3", web: 51_200, ios: 35_100, android: 27_400 },
  { q: "Q4", web: 58_900, ios: 38_600, android: 31_900 },
];
const platforms = [{ key: "web", label: "Web" }, { key: "ios", label: "iOS" }, { key: "android", label: "Android" }];
const endpoints = [
  { path: "/api/documents/search", ms: 412 }, { path: "/api/projects", ms: 188 }, { path: "/api/artifacts/:id/revisions", ms: 356 },
  { path: "/api/auth/session", ms: 64 }, { path: "/api/upload", ms: 921 }, { path: "/api/comments", ms: 143 },
].sort((a, b) => b.ms - a.ms);

type Args = { heading: string; description: string; orientation: string; mode: string; variant: string; labels: boolean; bare: boolean; table: boolean; showSummary: boolean } & { [control: string]: unknown };

const meta = {
  title: "Charts/Bar",
  component: "bk-chart-bar",
  parameters: { width: "xl" },
  args: { heading: "Active users by platform", description: "Per quarter, 2026", orientation: "vertical", mode: "grouped", variant: "default", labels: false, bare: false, table: false, showSummary: false },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    mode: { control: "inline-radio", options: ["grouped", "stacked", "percent"] },
    variant: { control: "inline-radio", options: ["default", "minimal"] },
    // Only stacked columns name their series beside the plot: the Stacked story shows it.
    seriesLabels: { control: false },
    // Without a compared period, a range selection or a replacement text these do nothing in the Playground: the Compare, Selectable and Summary stories show them.
    tooltipFields: { control: false }, compareLabel: { control: false }, selectable: { control: false }, summary: { control: false },
    // Links and buttons of the categories change behaviour, not the look: the Clickable days story shows them.
    href: { control: false }, target: { control: false }, rel: { control: false }, clickable: { control: false }, current: { control: false },
    // The quarters have no second label: the Links story shows it.
    detail: { control: false }, detailLabel: { control: false },
  },
  render: (a) => html`<bk-chart-bar heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} x="q" x-label="Quarter"
    orientation=${a.orientation} mode=${a.mode} variant=${a.variant} ?labels=${a.labels} ?bare=${a.bare} ?table=${a.table} ?show-summary=${a.showSummary}
    .data=${quarters} .series=${platforms}></bk-chart-bar>`,
} satisfies Meta<Args & { seriesLabels?: string }>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** One series: the bars wear the app's accent (--bk-chart-single) and there is no legend box, the heading names the series. */
export const SingleSeries: Story = {
  name: "Single series",
  render: () => html`<bk-chart-bar heading="Views per day" description="This week" x="day" x-label="Day" labels
    .data=${week} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>`,
  parameters: { width: "lg" },
};

/**
 * `variant="minimal"`: the quiet form for small charts inside an app's own layout. Baseline and
 * category labels only, values printed on the bars; tooltip, keyboard and table stay.
 */
export const Minimal: Story = {
  render: () => html`<bk-grid min="md">
    <bk-chart-bar variant="minimal" labels aria-label="Views per day" x="day" style="--bk-chart-height: 140px"
      .data=${week} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
    <bk-chart-bar variant="minimal" labels orientation="horizontal" aria-label="p95 latency by endpoint" x="path"
      .data=${endpoints.slice(0, 4)} .series=${[{ key: "ms", label: "p95 (ms)" }]}></bk-chart-bar>
  </bk-grid>`,
};

/**
 * Stacked: segments separated by the 2px surface gap, only the outer end rounded; up to four series also get direct labels.
 * The second chart has `series-labels="none"`: only the legend names the series, and the columns get the room.
 */
export const Stacked: Story = {
  render: () => html`<bk-stack>
    <bk-chart-bar heading="Active users by platform" description="Stacked, per quarter" x="q" mode="stacked" labels
      .data=${quarters} .series=${platforms}></bk-chart-bar>
    <bk-chart-bar heading="Active users by platform" description="Stacked, the legend names the series" x="q" mode="stacked" labels series-labels="none"
      .data=${quarters} .series=${platforms}></bk-chart-bar>
  </bk-stack>`,
};

/** Stacked to 100 %: the share per category; values stay in tooltip and table. */
export const Percent: Story = {
  render: () => html`<bk-chart-bar heading="Platform share" x="q" mode="percent" .data=${quarters} .series=${platforms}></bk-chart-bar>`,
};

/** Horizontal bars for long category names, ranked largest first; values at the bar tips. */
export const Horizontal: Story = {
  render: () => html`<bk-chart-bar heading="Slowest endpoints" description="p95 latency, last 24 hours" orientation="horizontal" x="path" x-label="Endpoint" labels
    value-format='{"style":"unit","unit":"millisecond","unitDisplay":"short"}'
    .data=${endpoints} .series=${[{ key: "ms", label: "p95 latency" }]}></bk-chart-bar>`,
  parameters: { width: "lg" },
};

/** Negative values grow down from the zero baseline. */
export const Negative: Story = {
  render: () => html`<bk-chart-bar heading="Net change in subscribers" x="month" labels
    .data=${[{ month: "Jan", net: 120 }, { month: "Feb", net: -40 }, { month: "Mar", net: 75 }, { month: "Apr", net: -90 }, { month: "May", net: 160 }, { month: "Jun", net: 30 }]}
    .series=${[{ key: "net", label: "Net change" }]}></bk-chart-bar>`,
  parameters: { width: "lg" },
};

/** `bk-chart-mark` children draw a target line on the value axis and shade or mark categories; the axis grows to show the target. */
export const Marks: Story = {
  render: () => html`<bk-chart-bar heading="Views per day" x="day" x-label="Day" show-summary .data=${week} .series=${[{ key: "views", label: "Views" }]}>
    <bk-chart-mark value="1500" label="Goal" tone="success"></bk-chart-mark>
    <bk-chart-mark axis="category" from="Sat" to="Sun" label="Weekend"></bk-chart-mark>
  </bk-chart-bar>`,
};

/** `compare` gives each bar a narrow outlined ghost bar of the previous period; tooltip and table list both values and the change. */
export const Compare: Story = {
  name: "Compare with the previous period",
  render: () => html`<bk-chart-bar heading="Views per day" description="This week against last week" x="day" x-label="Day" compare-label="Last week" show-summary
    .data=${week} .compare=${week.map((w, i) => ({ views: Math.round(w.views * (0.7 + (i % 3) * 0.17)) }))} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>`,
};

const months = [
  { month: "Jan", revenue: 42_000, margin: 0.18 }, { month: "Feb", revenue: 46_500, margin: 0.21 }, { month: "Mar", revenue: 51_200, margin: 0.19 },
  { month: "Apr", revenue: 48_900, margin: 0.24 }, { month: "May", revenue: 55_300, margin: 0.27 }, { month: "Jun", revenue: 58_900, margin: 0.26 },
];

/**
 * Bars and a line: a series with `type: "line"` draws a line over the bars. With `axis: "end"` it has its own value
 * axis at the end, and `format` gives it its own number format (here a percentage).
 */
export const BarsAndLine: Story = {
  name: "Bars and a line",
  render: () => html`<bk-chart-bar heading="Revenue and margin" description="Per month, 2026" x="month" x-label="Month"
    .valueFormat=${{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }} .data=${months}
    .series=${[{ key: "revenue", label: "Revenue" }, { key: "margin", label: "Margin", type: "line", axis: "end", format: { style: "percent", maximumFractionDigits: 1 } }]}></bk-chart-bar>`,
};

/**
 * `tooltip-fields` lists more fields of the row in the tooltip, in the data table and in the name of each bar. The chart does not draw them.
 * Give `{ key, label, format }` objects to name a field and to set its number format.
 */
export const TooltipFields: Story = {
  name: "Tooltip fields",
  render: () => html`<bk-chart-bar heading="Downloads per day" description="Hover a bar for the other counts" x="day" x-label="Day"
    .data=${week.map((w, i) => ({ ...w, downloads: w.views, prints: Math.round(w.views / 9), collections: 12 + i * 3, likes: 1_200 + i * 310, rate: 0.31 + i * 0.02 }))}
    .series=${[{ key: "downloads", label: "Downloads" }]}
    .tooltipFields=${[{ key: "prints", label: "Prints" }, { key: "collections", label: "Collections" }, { key: "likes", label: "Likes" }, { key: "rate", label: "Print rate", format: { style: "percent" } }]}></bk-chart-bar>`,
  parameters: { width: "lg" },
};

/** `selectable`: drag over the bars, click twice, or press Shift + arrow keys and Enter; the chart zooms to the categories and "Reset zoom" brings the rest back. */
export const Selectable: Story = {
  render: () => html`<bk-chart-bar heading="Views per day" description="Drag over the bars to zoom into a range" x="day" x-label="Day" selectable
    .data=${Array.from({ length: 21 }, (_, i) => ({ day: `Day ${i + 1}`, views: 900 + ((i * 7919) % 700) }))} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>`,
};

/** A week of days with a date under each day. The days after today have no value yet. */
const days = week.map((d, i) => ({ ...d, date: `2026-11-${String(23 + i).padStart(2, "0")}`, when: `Nov ${23 + i}`, views: i < 5 ? d.views : null }));

/**
 * A week strip of links. `href="?day={date}"` makes each day a real link (the field `date` of the row), in the tab order.
 * `detail="when"` shows the date under each day. `current` marks the chosen day: its bar keeps the colour, and a mark
 * stands under its label. The days without a value show an outline at the baseline and have no link.
 */
export const Links: Story = {
  render: () => html`<bk-chart-bar heading="Views per day" description="Choose a day" x="day" x-label="Day" detail="when" detail-label="Date"
    variant="minimal" labels href="?day={date}" current="Wed" .data=${days} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>`,
  parameters: { width: "lg" },
};

/**
 * With `clickable` each day is a button that fires `select`; the chosen day becomes `current`. `current` keeps the
 * colour of the chosen day, and the other days rest. A day without a value has no button.
 */
export const ClickableDays: Story = {
  name: "Clickable days",
  render: () => html`<bk-chart-bar heading="Views per day" description="Each day is a button" x="day" x-label="Day" detail="when" variant="minimal" labels
    clickable current="Tue" .data=${days} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>`,
  parameters: { width: "lg" },
};

/** Every chart describes its data in one line for screen readers; `show-summary` shows it and `summary` replaces it. */
export const Summary: Story = {
  render: () => html`<bk-chart-bar heading="Active users by platform" x="q" x-label="Quarter" show-summary .data=${quarters} .series=${[{ key: "web", label: "Web" }]}></bk-chart-bar>`,
};

/** The table view: the accessible twin of every chart ("Show as table"). */
export const TableView: Story = {
  name: "Table view",
  render: () => html`<bk-chart-bar heading="Active users by platform" x="q" x-label="Quarter" table .data=${quarters} .series=${platforms}></bk-chart-bar>`,
};

/** Narrow containers: the category labels do not collide. */
export const Narrow: Story = {
  render: () => html`<bk-grid min="md">
    <bk-chart-bar heading="Views per day" x="day" .data=${week} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
    <bk-chart-bar heading="By platform" x="q" .data=${quarters} .series=${platforms}></bk-chart-bar>
  </bk-grid>`,
};

const month = Array.from({ length: 30 }, (_, i) => ({
  day: new Date(Date.UTC(2026, 10, 12 + i)).toISOString().slice(0, 10),
  requests: Math.round(120 + 80 * Math.sin(i / 3) + i * 6),
}));
const reports = [
  { name: "invoice-export", scheduled: 12, manual: 9 }, { name: "customer-onboarding-summary", scheduled: 4, manual: 11 },
  { name: "inventory-audit", scheduled: 7, manual: 3 }, { name: "quarterly-revenue-forecast", scheduled: 2, manual: 6 },
  { name: "support-backlog", scheduled: 5, manual: 5 }, { name: "access-review", scheduled: 1, manual: 4 },
  { name: "shipping-delays-by-region", scheduled: 3, manual: 2 }, { name: "payroll-check", scheduled: 2, manual: 1 },
  { name: "vendor-contract-renewals", scheduled: 1, manual: 1 },
];

/**
 * Category labels that do not fit level. The days show every n-th label at an even step. The names tilt, so that each
 * column keeps its name. The tooltip and the table show a shortened name in full.
 */
export const CategoryLabels: Story = {
  render: () => html`<bk-grid min="md">
    <bk-chart-bar heading="Requests per day" x="day" .data=${month} .series=${[{ key: "requests", label: "Requests" }]}></bk-chart-bar>
    <bk-chart-bar heading="Reports run" x="name" .data=${reports} .series=${[{ key: "scheduled", label: "Scheduled" }, { key: "manual", label: "Manual" }]}></bk-chart-bar>
  </bk-grid>`,
};

/** The links of the days at rest, under the pointer and with keyboard focus. The tooltip shows with the pointer and with focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-chart-bar aria-label="Views per day, at rest" x="day" detail="when" variant="minimal" labels href="?day={date}" current="Wed"
      .data=${days} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
    <bk-chart-bar aria-label="Views per day, a day under the pointer" x="day" detail="when" variant="minimal" labels href="?day={date}" current="Wed"
      data-state="hover" data-state-part="a.cat[data-i='1']" .data=${days} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
    <bk-chart-bar aria-label="Views per day, a day with keyboard focus" x="day" detail="when" variant="minimal" labels href="?day={date}" current="Wed"
      data-state="focus" data-state-part="a.cat[data-i='3']" .data=${days} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
  </bk-stack>`,
  parameters: { width: "lg" },
};

/** In German: numbers, ticks and the built-in texts follow the element's locale. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-bar heading="Aktive Nutzer nach Plattform" x="q" x-label="Quartal" mode="stacked"
      .data=${quarters} .series=${[{ key: "web", label: "Web" }, { key: "ios", label: "iOS" }, { key: "android", label: "Android" }]}></bk-chart-bar>
  </div>`,
};
