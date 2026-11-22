import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-chart-legend.js";
import "./bk-stack.js";

const items = [{ label: "Web" }, { label: "iOS" }, { label: "Android" }, { label: "Desktop" }];

const meta = {
  title: "Charts/Legend",
  component: "bk-chart-legend",
  parameters: { width: "lg" },
  args: { marker: "rect" },
  argTypes: { marker: { control: "inline-radio", options: ["rect", "line", "dot"] } },
  render: (a) => html`<bk-chart-legend marker=${a.marker} .items=${items}></bk-chart-legend>`,
} satisfies Meta<{ marker: string }>;
export default meta;
type Story = StoryObj<{ marker: string }>;

export const Playground: Story = {};

/** The swatch mirrors the mark: rect for bars and areas, line for lines, dot for points. Text stays in text ink. */
export const Markers: Story = {
  render: () => html`<bk-stack>
    <bk-chart-legend marker="rect" .items=${items}></bk-chart-legend>
    <bk-chart-legend marker="line" .items=${items}></bk-chart-legend>
    <bk-chart-legend marker="dot" .items=${items}></bk-chart-legend>
  </bk-stack>`,
};

/** Pinned slots and an emphasis series: colour follows the entity, context in the "other" grey. */
export const Pinned: Story = {
  render: () => html`<bk-chart-legend marker="line" .items=${[{ label: "Android", slot: 3 }, { label: "Rest", color: "var(--bk-chart-other)" }]}></bk-chart-legend>`,
};
