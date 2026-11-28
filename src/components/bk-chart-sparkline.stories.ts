import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-chart-sparkline.js";
import "./bk-stack.js";
import "./bk-table.js";

const trend = [11800, 11870, 11920, 12010, 11980, 12140, 12230, 12300, 12280, 12410, 12443, 12480];
const rows = [
  { model: "Cable organiser", downloads: 1284, trend: [40, 52, 48, 61, 70, 66, 82, 90, 88, 97, 104, 118] },
  { model: "Desk hook", downloads: 912, trend: [90, 84, 80, 76, 79, 72, 70, 66, 69, 61, 58, 55] },
  { model: "Plant pot, self-watering", downloads: 2410, trend: [120, 160, 150, 210, 240, 230, 260, 300, 280, 310, 330, 355] },
];

type Args = { variant: string; label: string; values: string };

const meta = {
  title: "Charts/Sparkline",
  component: "bk-chart-sparkline",
  args: { variant: "line", label: "Followers", values: trend.join(" ") },
  argTypes: { variant: { control: "inline-radio", options: ["line", "bar"] } },
  parameters: { width: "xs" },
  render: (a) => html`<div>
    <bk-chart-sparkline variant=${a.variant} label=${a.label} values=${a.values}></bk-chart-sparkline>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** The line (always over its fill) for a level over time, bars for counts per period. Both start at the lowest value. */
export const Variants: Story = {
  render: () => html`<div>
    <bk-stack>
      <bk-chart-sparkline label="Line" .values=${trend}></bk-chart-sparkline>
      <bk-chart-sparkline label="Signups per day" variant="bar" .values=${[12, 18, 21, 19, 24, 9, 6, 15, 22, 26, 23, 29, 11, 8]}></bk-chart-sparkline>
    </bk-stack>
  </div>`,
};

/** In a table: one sparkline per row; the numbers stay in their own column. */
export const InTable: Story = {
  name: "In a table",
  parameters: { width: "lg" },
  render: () => html`<div>
    <bk-table>
      <table>
        <thead><tr><th scope="col">Model</th><th scope="col" data-type="number">Downloads</th><th scope="col">Last 12 weeks</th></tr></thead>
        <tbody>${rows.map((r) => html`<tr>
          <td>${r.model}</td>
          <td data-type="number">${r.downloads.toLocaleString("en")}</td>
          <td class="demo-fw-3xs"><bk-chart-sparkline label="${r.model} downloads per week" .values=${r.trend}></bk-chart-sparkline></td>
        </tr>`)}</tbody>
      </table>
    </bk-table>
  </div>`,
};
