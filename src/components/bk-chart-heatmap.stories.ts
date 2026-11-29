import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-heatmap.js";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hours = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);
/** Load peaks around noon on weekdays. */
const load = days.flatMap((day, d) => hours.map((hour, h) => ({
  day, hour, requests: Math.round(Math.max(0, (d < 5 ? 900 : 250) * Math.exp(-(((h - 13) / 5) ** 2)) + ((d * 31 + h * 17) % 60))),
})));
const metrics = ["Latency", "Errors", "Traffic", "CPU", "Memory"];
const correlation = metrics.flatMap((a, i) => metrics.map((b, j) => ({ a, b, r: i === j ? 1 : Math.round((Math.sin((i + 1) * (j + 2)) * 0.8) * 100) / 100 })));

type Args = { heading: string; description: string; bare: boolean; showSummary: boolean } & { [control: string]: unknown };

const meta = {
  title: "Charts/Heatmap",
  component: "bk-chart-heatmap",
  parameters: { width: "xl" },
  args: { heading: "Requests by weekday and hour", description: "Last 7 days", bare: false, showSummary: false },
  // The Playground fixes the value range and the names: the Correlation story shows them.
  argTypes: { min: { control: false }, max: { control: false }, valueLabel: { control: false }, yLabel: { control: false }, summary: { control: false } },
  render: (a) => html`<bk-chart-heatmap heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} x="hour" y="day" value="requests"
    ?bare=${a.bare} ?show-summary=${a.showSummary} .data=${load}></bk-chart-heatmap>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Five steps of the sequential ramp in equal-width steps; the legend shows both ends. The keyboard moves between cells like a grid. */
export const Playground: Story = {};

/** `min` and `max` fix the range of the ramp, here a correlation from -1 to 1; a name on the axes and the value helps the table and the tooltip. */
export const Correlation: Story = {
  render: () => html`<bk-chart-heatmap heading="Correlation of metrics" x="a" y="b" value="r" min="-1" max="1" y-label="Metric" value-label="r" show-summary .data=${correlation}></bk-chart-heatmap>`,
  parameters: { width: "md" },
};

/** German locale: numbers, the summary and the built-in texts follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-heatmap heading="Anfragen nach Wochentag und Stunde" x="hour" y="day" value="requests" show-summary .data=${load}></bk-chart-heatmap>
  </div>`,
};
