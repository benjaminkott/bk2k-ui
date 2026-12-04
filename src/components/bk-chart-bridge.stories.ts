import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-bridge.js";
import "./bk-chart-mark.js";
import "./bk-stack.js";

const salary = [{ label: "Old salary", value: 4200 }, { label: "Value retention", value: 180 }, { label: "Real raise", value: 120 }];
const euro = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

type Args = { heading: string; description: string; endLabel: string; variant: string; bare: boolean; showSummary: boolean };

/** From a start value over steps up and down to an end value: a bridge (in finance often called a waterfall). */
const meta = {
  title: "Charts/Bridge",
  component: "bk-chart-bridge",
  args: { heading: "New salary", description: "Monthly, before tax", endLabel: "New salary", variant: "default", bare: false, showSummary: false },
  argTypes: { variant: { control: "inline-radio", options: ["default", "change"] } },
  parameters: { width: "lg" },
  render: (a) => html`<bk-chart-bridge heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)}
    end-label=${ifDefined(a.endLabel || undefined)} variant=${a.variant} ?bare=${a.bare} ?show-summary=${a.showSummary} .valueFormat=${euro} .data=${salary}></bk-chart-bridge>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The old salary, two steps up, the new salary at the end. Each step has its own colour; the totals are neutral. */
export const Playground: Story = {};

/** `variant="change"` colours by direction: a step up in success, a step down in danger. `kind: "total"` shows a subtotal. */
export const StepsDown: Story = {
  name: "Steps down",
  render: () => html`<bk-chart-bridge heading="Net income" end-label="Net" variant="change" .valueFormat=${euro} .data=${[
    { label: "Gross", value: 4500 }, { label: "Tax", value: -820 }, { label: "Social security", value: -910 },
    { label: "After deductions", kind: "total" }, { label: "Bonus", value: 250 }]}></bk-chart-bridge>`,
};

/** Below value retention: a step down is larger than the raise, and the end stays under the start. */
export const BelowTheStart: Story = {
  name: "Below the start",
  render: () => html`<bk-chart-bridge heading="Purchasing power" end-label="Today" show-summary .valueFormat=${euro} .data=${[
    { label: "Then", value: 4200 }, { label: "Inflation", value: -380 }, { label: "Raise", value: 150 }]}></bk-chart-bridge>`,
};

/**
 * `min` starts the scale at a value: the small steps on a large salary get room. The totals become level lines, a break
 * mark at the baseline names the start of the scale, and a `bk-chart-mark` draws the purchasing power of then. The
 * steps take the colours that the app uses for them (`slot`).
 */
export const ScaleStart: Story = {
  name: "Scale start",
  render: () => html`<bk-chart-bridge heading="New salary" end-label="New salary" .min=${4000} .valueFormat=${euro} .data=${[
    { label: "Old salary", value: 4200 }, { label: "Value retention", value: 180, slot: 1 }, { label: "Bonus", value: 120, slot: 2 }]}>
    <bk-chart-mark value="4380" label="Purchasing power of then"></bk-chart-mark>
  </bk-chart-bridge>`,
};

/** The built-in texts in German. */
export const Localized: Story = {
  render: () => html`<bk-chart-bridge lang="de" heading="Neues Gehalt" end-label="Neues Gehalt" show-summary .valueFormat=${euro} .data=${[
    { label: "Altes Gehalt", value: 4200 }, { label: "Werterhalt", value: 180 }, { label: "Erhöhung", value: 120 }]}></bk-chart-bridge>`,
};
