import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-line.js";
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
const day = (i: number) => new Date(2026, 8, 1 + i);
const web = walk(61, 12_000, 60, 1_800, 7), app = walk(61, 8_000, 90, 1_400, 11), api = walk(61, 3_000, 15, 700, 23);
const traffic = web.map((w, i) => ({ date: day(i), web: w, app: app[i], api: api[i] }));
const trafficSeries = [{ key: "web", label: "Web" }, { key: "app", label: "App" }, { key: "api", label: "API" }];
const hourly = walk(24, 180, 4, 60, 5).map((v, h) => ({ time: new Date(2026, 10, 2, h), ms: v }));
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const revenue = walk(12, 42_000, 2_400, 6_000, 3).map((v, i) => ({ month: months[i], revenue: v }));

type Args = { heading: string; description: string; variant: "line" | "area"; zero: boolean; labels: boolean; seriesLabels: "auto" | "none"; bare: boolean; showSummary: boolean } & { [control: string]: unknown };

const meta = {
  title: "Charts/Line",
  component: "bk-chart-line",
  parameters: { width: "xl" },
  args: { heading: "Daily requests", description: "September and October 2026", variant: "line", zero: false, labels: false, seriesLabels: "auto", bare: false, showSummary: false },
  // Without a compared period, a range selection or a replacement text these do nothing in the Playground: the Compare, Selectable and Summary stories show them.
  argTypes: { variant: { control: "inline-radio", options: ["line", "area"] }, seriesLabels: { control: "inline-radio", options: ["auto", "none"] }, compareLabel: { control: false }, selectable: { control: false }, summary: { control: false } },
  render: (a) => html`<bk-chart-line heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} x="date" x-label="Date"
    variant=${a.variant} ?zero=${a.zero} ?labels=${a.labels} series-labels=${a.seriesLabels} ?bare=${a.bare} ?show-summary=${a.showSummary}
    .data=${traffic} .series=${trafficSeries}></bk-chart-line>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/**
 * Three series over time: direct labels at the line ends (the chart drops all labels when two would collide), legend, crosshair tooltip with every series.
 * `series-labels="none"` leaves the names to the legend and gives the plot their room.
 */
export const Playground: Story = {};

/** One series with a soft area wash and its last value at the end; no legend, the heading names it. */
export const Area: Story = {
  render: () => html`<bk-chart-line heading="Monthly revenue" description="2026, in euros" x="month" x-label="Month" variant="area" labels
    value-format='{"style":"currency","currency":"EUR","maximumFractionDigits":0}'
    .data=${revenue} .series=${[{ key: "revenue", label: "Revenue" }]}></bk-chart-line>`,
};

/** `bk-chart-mark` children draw a target line, a shaded band and a labelled event; the axis grows to show them and the summary names them. */
export const Marks: Story = {
  render: () => html`<bk-chart-line heading="p95 latency" description="Today, per hour" x="time" x-label="Time" zero show-summary
    value-format='{"style":"unit","unit":"millisecond","unitDisplay":"short"}'
    .data=${hourly} .series=${[{ key: "ms", label: "p95" }]}>
    <bk-chart-mark value="250" label="SLO" tone="danger"></bk-chart-mark>
    <bk-chart-mark from="140" to="200" label="Normal range"></bk-chart-mark>
    <bk-chart-mark axis="category" value="2026-11-02T09:00" label="Release" tone="info"></bk-chart-mark>
    <bk-chart-mark axis="category" from="2026-11-02T14:00" to="2026-11-02T16:00" label="Maintenance" tone="warning"></bk-chart-mark>
  </bk-chart-line>`,
};

/** `compare` takes the rows of the previous period: a dashed line behind the current one, both values and the change in tooltip and table. */
export const Compare: Story = {
  name: "Compare with the previous period",
  render: () => html`<bk-chart-line heading="Monthly revenue" description="2026 against 2025, in euros" x="month" x-label="Month" compare-label="2025" show-summary
    value-format='{"style":"currency","currency":"EUR","maximumFractionDigits":0}'
    .data=${revenue} .compare=${revenue.map((r, i) => ({ revenue: Math.round(r.revenue * (0.78 + (i % 4) * 0.05)) }))} .series=${[{ key: "revenue", label: "Revenue" }]}></bk-chart-line>`,
};

/** `selectable`: drag over the plot, click twice, or press Shift + arrow keys and Enter; the chart zooms to the range and "Reset zoom" brings the rest back. */
export const Selectable: Story = {
  render: () => html`<bk-chart-line heading="Daily requests" description="Drag over the plot to zoom into a range" x="date" x-label="Date" selectable
    .data=${traffic} .series=${[{ key: "web", label: "Web" }]}></bk-chart-line>`,
};

/** Every chart describes its data in one line for screen readers; `show-summary` shows it and `summary` replaces it. */
export const Summary: Story = {
  render: () => html`<bk-chart-line heading="Daily requests" x="date" x-label="Date" show-summary .data=${traffic} .series=${[{ key: "web", label: "Web" }]}></bk-chart-line>`,
};

/** Emphasis: one series in slot 1, the rest as grey context (`color: var(--bk-chart-other)`). */
export const Emphasis: Story = {
  render: () => html`<bk-chart-line heading="App requests against the rest" x="date" x-label="Date" .data=${traffic}
    .series=${[{ key: "app", label: "App", slot: 1 }, { key: "web", label: "Web", color: "var(--bk-chart-other)" }, { key: "api", label: "API", color: "var(--bk-chart-other)" }]}></bk-chart-line>`,
};

/** Gaps in the data break the line; the chart draws a lone point between gaps as a dot. */
export const MissingValues: Story = {
  name: "Missing values",
  render: () => html`<bk-chart-line heading="Sensor readings" x="date" x-label="Date" .data=${traffic.slice(0, 30).map((r, i) => ({ date: r.date, temp: i > 8 && i < 13 ? null : i === 20 ? 18 : i > 18 && i < 23 ? null : 15 + Math.sin(i / 3) * 4 }))}
    .series=${[{ key: "temp", label: "Temperature" }]}></bk-chart-line>`,
};

/** German locale: dates, numbers and built-in texts follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-line heading="Anfragen pro Tag" x="date" x-label="Datum" .data=${traffic} .series=${[{ key: "web", label: "Web" }, { key: "app", label: "App" }]}></bk-chart-line>
  </div>`,
};
