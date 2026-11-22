import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-line-chart.js";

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

type Args = { heading: string; description: string; area: boolean; zero: boolean; labels: boolean; seriesLabels: "auto" | "none"; reference?: number; referenceLabel: string; bare: boolean };

const meta = {
  title: "Charts/Line",
  component: "bk-line-chart",
  parameters: { width: "xl" },
  args: { heading: "Daily requests", description: "September and October 2026", area: false, zero: false, labels: false, seriesLabels: "auto", reference: undefined, referenceLabel: "", bare: false },
  argTypes: { seriesLabels: { control: "inline-radio", options: ["auto", "none"] } },
  render: (a) => html`<bk-line-chart heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} x="date" x-label="Date"
    ?area=${a.area} ?zero=${a.zero} ?labels=${a.labels} series-labels=${a.seriesLabels} ?bare=${a.bare} reference=${ifDefined(a.reference)} reference-label=${ifDefined(a.referenceLabel || undefined)}
    .data=${traffic} .series=${trafficSeries}></bk-line-chart>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/**
 * Three series over time: direct labels at the line ends (dropped as a set when two would collide), legend, crosshair tooltip with every series.
 * `series-labels="none"` leaves the names to the legend and gives the plot their room.
 */
export const Playground: Story = {};

/** One series with a soft area wash and its last value at the end; no legend, the heading names it. */
export const Area: Story = {
  render: () => html`<bk-line-chart heading="Monthly revenue" description="2026, in euros" x="month" x-label="Month" area labels
    value-format='{"style":"currency","currency":"EUR","maximumFractionDigits":0}'
    .data=${revenue} .series=${[{ key: "revenue", label: "Revenue" }]}></bk-line-chart>`,
};

/** A reference line marks a target or limit; the axis extends to include it. */
export const Reference: Story = {
  name: "Reference line",
  render: () => html`<bk-line-chart heading="p95 latency" description="Today, per hour" x="time" x-label="Time" zero reference="250" reference-label="SLO"
    value-format='{"style":"unit","unit":"millisecond","unitDisplay":"short"}'
    .data=${hourly} .series=${[{ key: "ms", label: "p95" }]}></bk-line-chart>`,
};

/** Emphasis: one series in slot 1, the rest as grey context (`color: var(--bk-chart-other)`). */
export const Emphasis: Story = {
  render: () => html`<bk-line-chart heading="App requests against the rest" x="date" x-label="Date" .data=${traffic}
    .series=${[{ key: "app", label: "App", slot: 1 }, { key: "web", label: "Web", color: "var(--bk-chart-other)" }, { key: "api", label: "API", color: "var(--bk-chart-other)" }]}></bk-line-chart>`,
};

/** Gaps in the data break the line; a lone point between gaps is drawn as a dot. */
export const MissingValues: Story = {
  name: "Missing values",
  render: () => html`<bk-line-chart heading="Sensor readings" x="date" x-label="Date" .data=${traffic.slice(0, 30).map((r, i) => ({ date: r.date, temp: i > 8 && i < 13 ? null : i === 20 ? 18 : i > 18 && i < 23 ? null : 15 + Math.sin(i / 3) * 4 }))}
    .series=${[{ key: "temp", label: "Temperature" }]}></bk-line-chart>`,
};

/** German locale: dates, numbers and built-in texts follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-line-chart heading="Anfragen pro Tag" x="date" x-label="Datum" .data=${traffic} .series=${[{ key: "web", label: "Web" }, { key: "app", label: "App" }]}></bk-line-chart>
  </div>`,
};
