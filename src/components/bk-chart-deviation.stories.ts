import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-deviation.js";
import "./bk-stack.js";
import "./bk-table.js";

type Args = { value: number; max: number; better: "higher" | "lower" | ""; neutral: number };

/**
 * One deviation as a small bar around a line in the middle, with its number. It is made for a column of a
 * table: the eye finds the rows that are behind or ahead.
 */
const meta = {
  title: "Charts/Deviation",
  component: "bk-chart-deviation",
  args: { value: -0.27, max: 0.5, better: "higher", neutral: 0.15 },
  argTypes: { better: { control: "select", options: ["", "higher", "lower"] } },
  parameters: { width: "xs" },
  render: (a) => html`<bk-chart-deviation value=${a.value} max=${a.max} better=${ifDefined(a.better || undefined)} neutral=${a.neutral}></bk-chart-deviation>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** 27 % below the line, on a scale that ends at 50 %. */
export const Playground: Story = {};

/**
 * `better` sets which side is good. Inside `neutral` (here ±15 %) and without `better` there is no verdict. The last
 * row has no value.
 */
export const Tones: Story = {
  render: () => html`<bk-stack>
    <bk-chart-deviation value="0.36" max="0.5" better="higher" neutral="0.15"></bk-chart-deviation>
    <bk-chart-deviation value="-0.27" max="0.5" better="higher" neutral="0.15"></bk-chart-deviation>
    <bk-chart-deviation value="-0.27" max="0.5" better="lower" neutral="0.15"></bk-chart-deviation>
    <bk-chart-deviation value="0.09" max="0.5" better="higher" neutral="0.15"></bk-chart-deviation>
    <bk-chart-deviation value="0.36" max="0.5"></bk-chart-deviation>
    <bk-chart-deviation value="0" max="0.5" better="higher"></bk-chart-deviation>
    <bk-chart-deviation max="0.5"></bk-chart-deviation>
  </bk-stack>`,
};

/** A deviation above `max` fills its side, and a slit near the end shows that the bar is cut. The number tells the value. */
export const LongerThanTheScale: Story = {
  name: "Longer than the scale",
  render: () => html`<bk-stack>
    <bk-chart-deviation value="0.5" max="0.5" better="higher"></bk-chart-deviation>
    <bk-chart-deviation value="2.59" max="0.5" better="higher"></bk-chart-deviation>
    <bk-chart-deviation value="-0.78" max="0.5" better="higher"></bk-chart-deviation>
  </bk-stack>`,
};

/** `value-format` shows other units. `max` and `neutral` are in the unit of `value`. */
export const OtherUnits: Story = {
  name: "Other units",
  render: () => html`<bk-stack>
    <bk-chart-deviation value="-12" max="20" better="lower" value-format='{"style":"unit","unit":"minute"}'></bk-chart-deviation>
    <bk-chart-deviation value="7.5" max="20" better="lower" value-format='{"style":"unit","unit":"minute","maximumFractionDigits":1}'></bk-chart-deviation>
  </bk-stack>`,
};

const models: [string, string, number | undefined][] = [
  ["Cable clip", "212.9", 0.52], ["Desk organiser", "124.3", 0.18], ["Plant pot", "75.9", 0.09], ["Phone stand", "21.7", -0.07],
  ["Wall hook", "4.5", -0.27], ["Drawer divider", "2.7", -0.4], ["Key tray", "–", undefined],
];

/** All rows have the same `max`, so the bars compare. On a narrow screen, `data-card="meta"` puts the bar into the head of the card. */
export const InATable: Story = {
  name: "In a table",
  parameters: { width: "lg" },
  render: () => html`<bk-table surface responsive="cards" label="Downloads against the market">
    <table>
      <thead><tr><th scope="col">Model</th><th scope="col" data-type="number">Downloads a day</th><th scope="col" data-type="number" data-card="meta">Against the market</th></tr></thead>
      <tbody>${models.map(([name, perDay, value]) => html`<tr>
        <th scope="row">${name}</th><td data-type="number">${perDay}</td>
        <td data-type="number"><bk-chart-deviation value=${ifDefined(value)} max="0.5" better="higher" neutral="0.15"></bk-chart-deviation></td>
      </tr>`)}</tbody>
    </table>
  </bk-table>`,
};

/** German: the number follows the language of the page. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-chart-deviation value="-0.275" max="0.5" better="higher" value-format='{"style":"percent","maximumFractionDigits":1}'></bk-chart-deviation></div>`,
};
