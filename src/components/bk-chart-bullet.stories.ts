import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-bullet.js";
import "./bk-stack.js";

const percent = '{"style":"percent","maximumFractionDigits":1}';
const decimal = '{"maximumFractionDigits":1}';

type Args = { label: string; value: number; reference: number; referenceLabel: string; bandFrom: number; bandTo: number; better: "higher" | "lower" | ""; neutral: number; max: number };

/**
 * One value against a reference in one row: the bar is the own value, the marker the reference
 * (a market median), the shaded band the usual range (p25 to p75). The row prints the value and
 * the deviation from the reference.
 */
const meta = {
  title: "Charts/Bullet",
  component: "bk-chart-bullet",
  args: { label: "Print rate", value: 0.12, reference: 0.087, referenceLabel: "market", bandFrom: 0.065, bandTo: 0.11, better: "higher", neutral: 0.1, max: 0.2 },
  argTypes: {
    better: { control: "select", options: ["", "higher", "lower"] },
  },
  parameters: { width: "lg" },
  render: (a) => html`<bk-chart-bullet label=${a.label} value=${a.value} reference=${a.reference} reference-label=${ifDefined(a.referenceLabel || undefined)}
    band-from=${a.bandFrom} band-to=${a.bandTo} better=${ifDefined(a.better || undefined)} neutral=${a.neutral} max=${a.max}
    value-format=${percent}></bk-chart-bullet>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The print rate against the market median, with the middle half of the market as the band. */
export const Playground: Story = {};

/**
 * The tone comes from `better`: green when the value is better than the reference, red when it is worse.
 * Inside the `neutral` range (here ±10 %) and without `better` the row has no verdict.
 */
export const Tones: Story = {
  render: () => html`<bk-stack>
    <bk-chart-bullet label="Better" value="0.12" reference="0.087" reference-label="market" better="higher" neutral="0.1" max="0.2" value-format=${percent}></bk-chart-bullet>
    <bk-chart-bullet label="Worse" value="0.06" reference="0.087" reference-label="market" better="higher" neutral="0.1" max="0.2" value-format=${percent}></bk-chart-bullet>
    <bk-chart-bullet label="Within ±10%" value="0.092" reference="0.087" reference-label="market" better="higher" neutral="0.1" max="0.2" value-format=${percent}></bk-chart-bullet>
    <bk-chart-bullet label="No verdict" value="0.12" reference="0.087" reference-label="market" max="0.2" value-format=${percent}></bk-chart-bullet>
  </bk-stack>`,
};

/**
 * An engagement profile: four rows that line up. The columns have fixed widths, and the rows of
 * one unit share one `max`, so their bars compare. Each marker is the market median, each band
 * the middle half of the market.
 */
export const Profile: Story = {
  render: () => html`<bk-stack>
    <bk-chart-bullet label="Print rate" value="0.12" reference="0.087" reference-label="market" band-from="0.065" band-to="0.11"
      better="higher" neutral="0.1" max="0.3" value-format=${percent}></bk-chart-bullet>
    <bk-chart-bullet label="Fetch rate" value="0.21" reference="0.24" reference-label="market" band-from="0.18" band-to="0.27"
      better="higher" neutral="0.1" max="0.3" value-format=${percent}></bk-chart-bullet>
    <bk-chart-bullet label="Boosts per 1,000" value="4.2" reference="6.8" reference-label="market" band-from="4.9" band-to="9.1"
      better="higher" neutral="0.1" max="12" value-format=${decimal}></bk-chart-bullet>
    <bk-chart-bullet label="Comments per 1,000" value="9.6" reference="6.1" reference-label="market" band-from="4.2" band-to="8"
      better="higher" neutral="0.1" max="12" value-format=${decimal}></bk-chart-bullet>
  </bk-stack>`,
};

/** A lower value is better (a response time with a unit): the value is below the target, so the row is green. */
export const LowerIsBetter: Story = {
  render: () => html`<bk-chart-bullet label="Response time" value="180" reference="250" reference-label="target" better="lower" unit="ms"></bk-chart-bullet>`,
};

/** German: numbers, the deviation and the summary follow the language of the page. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-chart-bullet label="Druckrate" value="0.12" reference="0.087" reference-label="Markt"
    band-from="0.065" band-to="0.11" better="higher" neutral="0.1" max="0.2" value-format=${percent}></bk-chart-bullet></div>`,
};
