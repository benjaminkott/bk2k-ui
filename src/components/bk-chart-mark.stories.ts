import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-chart-line.js";
import "./bk-chart-mark.js";

const hourly = Array.from({ length: 24 }, (_, h) => ({ time: new Date(2026, 10, 2, h), ms: Math.round(180 + Math.sin(h / 3) * 60 + ((h * 37) % 40)) }));
const unit = '{"style":"unit","unit":"millisecond","unitDisplay":"short"}';

type Args = { value: number; label: string; tone: string } & { [control: string]: unknown };

const meta = {
  title: "Charts/Mark",
  component: "bk-chart-mark",
  parameters: { width: "xl" },
  args: { value: 250, label: "SLO", tone: "danger" },
  argTypes: {
    // short shows on an event line of a category axis: see the Linked marks story of Charts/Line.
    short: { control: false },
    tone: { control: "select", options: ["neutral", "accent", "info", "success", "warning", "danger", "attention"] },
    // A line needs no range, and the axis is the value axis here: the stories below show bands and the category axis.
    axis: { control: false }, from: { control: false }, to: { control: false },
  },
  render: (a) => html`<bk-chart-line heading="p95 latency" description="Today, per hour" x="time" x-label="Time" zero value-format=${unit}
    .data=${hourly} .series=${[{ key: "ms", label: "p95" }]}>
    <bk-chart-mark value=${a.value} label=${a.label} tone=${a.tone}></bk-chart-mark>
  </bk-chart-line>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A `bk-chart-mark` inside a chart draws a target line on the value axis; the axis grows to include it. */
export const Playground: Story = {};

/** `from` and `to` shade a band on the value axis, here the normal range. */
export const Band: Story = {
  render: () => html`<bk-chart-line heading="p95 latency" x="time" x-label="Time" zero value-format=${unit} .data=${hourly} .series=${[{ key: "ms", label: "p95" }]}>
    <bk-chart-mark from="150" to="230" label="Normal range" tone="success"></bk-chart-mark>
  </bk-chart-line>`,
};

/** `axis="category"` puts a mark on the x axis: a line for an event, a band for a window. */
export const Events: Story = {
  render: () => html`<bk-chart-line heading="p95 latency" x="time" x-label="Time" zero value-format=${unit} .data=${hourly} .series=${[{ key: "ms", label: "p95" }]}>
    <bk-chart-mark axis="category" value="2026-11-02T08:00" label="Release" tone="info"></bk-chart-mark>
    <bk-chart-mark axis="category" from="2026-11-02T14:00" to="2026-11-02T16:00" label="Maintenance" tone="warning"></bk-chart-mark>
  </bk-chart-line>`,
};
