import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-stack.js";
import "./bk-bar-chart.js";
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

type Args = { heading: string; description: string; orientation: string; mode: string; variant: string; labels: boolean; bare: boolean; table: boolean };

const meta = {
  title: "Charts/Bar",
  component: "bk-bar-chart",
  parameters: { width: "xl" },
  args: { heading: "Active users by platform", description: "Per quarter, 2026", orientation: "vertical", mode: "grouped", variant: "default", labels: false, bare: false, table: false },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    mode: { control: "inline-radio", options: ["grouped", "stacked", "percent"] },
    variant: { control: "inline-radio", options: ["default", "minimal"] },
    // Only stacked columns name their series beside the plot: the Stacked story shows it.
    seriesLabels: { control: false },
  },
  render: (a) => html`<bk-bar-chart heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} x="q" x-label="Quarter"
    orientation=${a.orientation} mode=${a.mode} variant=${a.variant} ?labels=${a.labels} ?bare=${a.bare} ?table=${a.table}
    .data=${quarters} .series=${platforms}></bk-bar-chart>`,
} satisfies Meta<Args & { seriesLabels?: string }>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** One series: the bars wear the app's accent (--bk-chart-single) and there is no legend box, the heading names the series. */
export const SingleSeries: Story = {
  name: "Single series",
  render: () => html`<bk-bar-chart heading="Views per day" description="This week" x="day" x-label="Day" labels
    .data=${week} .series=${[{ key: "views", label: "Views" }]}></bk-bar-chart>`,
  parameters: { width: "lg" },
};

/**
 * `variant="minimal"`: the quiet form for small charts inside an app's own layout. Baseline and
 * category labels only, values printed on the bars; tooltip, keyboard and table stay.
 */
export const Minimal: Story = {
  render: () => html`<bk-grid min="280px">
    <bk-bar-chart variant="minimal" labels aria-label="Views per day" x="day" style="--bk-chart-height: 140px"
      .data=${week} .series=${[{ key: "views", label: "Views" }]}></bk-bar-chart>
    <bk-bar-chart variant="minimal" labels orientation="horizontal" aria-label="p95 latency by endpoint" x="path"
      .data=${endpoints.slice(0, 4)} .series=${[{ key: "ms", label: "p95 (ms)" }]}></bk-bar-chart>
  </bk-grid>`,
};

/**
 * Stacked: segments separated by the 2px surface gap, only the outer end rounded; up to four series also get direct labels.
 * The second chart has `series-labels="none"`: only the legend names the series, and the columns get the room.
 */
export const Stacked: Story = {
  render: () => html`<bk-stack>
    <bk-bar-chart heading="Active users by platform" description="Stacked, per quarter" x="q" mode="stacked" labels
      .data=${quarters} .series=${platforms}></bk-bar-chart>
    <bk-bar-chart heading="Active users by platform" description="Stacked, the legend names the series" x="q" mode="stacked" labels series-labels="none"
      .data=${quarters} .series=${platforms}></bk-bar-chart>
  </bk-stack>`,
};

/** Stacked to 100 %: the share per category; values stay in tooltip and table. */
export const Percent: Story = {
  render: () => html`<bk-bar-chart heading="Platform share" x="q" mode="percent" .data=${quarters} .series=${platforms}></bk-bar-chart>`,
};

/** Horizontal bars for long category names, ranked largest first; values at the bar tips. */
export const Horizontal: Story = {
  render: () => html`<bk-bar-chart heading="Slowest endpoints" description="p95 latency, last 24 hours" orientation="horizontal" x="path" x-label="Endpoint" labels
    value-format='{"style":"unit","unit":"millisecond","unitDisplay":"short"}'
    .data=${endpoints} .series=${[{ key: "ms", label: "p95 latency" }]}></bk-bar-chart>`,
  parameters: { width: "lg" },
};

/** Negative values grow down from the zero baseline. */
export const Negative: Story = {
  render: () => html`<bk-bar-chart heading="Net change in subscribers" x="month" labels
    .data=${[{ month: "Jan", net: 120 }, { month: "Feb", net: -40 }, { month: "Mar", net: 75 }, { month: "Apr", net: -90 }, { month: "May", net: 160 }, { month: "Jun", net: 30 }]}
    .series=${[{ key: "net", label: "Net change" }]}></bk-bar-chart>`,
  parameters: { width: "lg" },
};

/** The table view: the accessible twin of every chart ("Show as table"). */
export const TableView: Story = {
  name: "Table view",
  render: () => html`<bk-bar-chart heading="Active users by platform" x="q" x-label="Quarter" table .data=${quarters} .series=${platforms}></bk-bar-chart>`,
};

/** Narrow containers: category labels thin out instead of colliding. */
export const Narrow: Story = {
  render: () => html`<bk-grid min="260px">
    <bk-bar-chart heading="Views per day" x="day" .data=${week} .series=${[{ key: "views", label: "Views" }]}></bk-bar-chart>
    <bk-bar-chart heading="By platform" x="q" .data=${quarters} .series=${platforms}></bk-bar-chart>
  </bk-grid>`,
};

/** In German: numbers, ticks and the built-in texts follow the element's locale. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-bar-chart heading="Aktive Nutzer nach Plattform" x="q" x-label="Quartal" mode="stacked"
      .data=${quarters} .series=${[{ key: "web", label: "Web" }, { key: "ios", label: "iOS" }, { key: "android", label: "Android" }]}></bk-bar-chart>
  </div>`,
};
