import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-funnel.js";
import "./bk-grid.js";
import "./bk-stack.js";

const signup = [
  { label: "Visits", value: 12400 }, { label: "Sign-up form", value: 4960 }, { label: "Accounts", value: 3100 },
  { label: "Trials", value: 1240 }, { label: "Purchases", value: 372 },
];

type Args = { heading: string; description: string; bare: boolean; table: boolean; showSummary: boolean } & { [control: string]: unknown };

/**
 * The stages of a process with the number that reaches each stage. The band between two bars gives the conversion
 * of the step; the end of each row gives the value and the share of the first stage.
 */
const meta = {
  title: "Charts/Funnel",
  component: "bk-chart-funnel",
  args: { heading: "Sign-up funnel", description: "Last 30 days", bare: false, table: false, showSummary: false },
  argTypes: { summary: { control: false } },
  parameters: { width: "lg" },
  render: (a) => html`<bk-chart-funnel heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)}
    ?bare=${a.bare} ?table=${a.table} ?show-summary=${a.showSummary} .data=${signup}></bk-chart-funnel>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Five stages from a visit to a purchase. */
export const Playground: Story = {};

/** `value-format` formats the values: here the amount of the open offers at each stage of a sales process. */
export const Amounts: Story = {
  render: () => html`<bk-chart-funnel heading="Sales pipeline" .valueFormat=${{ style: "currency", currency: "EUR", notation: "compact" }}
    .data=${[{ label: "Leads", value: 1_840_000 }, { label: "Qualified", value: 920_000 }, { label: "Offer", value: 410_000 }, { label: "Won", value: 160_000 }]}></bk-chart-funnel>`,
};

/** Every chart describes its data in one line for screen readers: the overall conversion and the largest drop. */
export const Summary: Story = {
  render: () => html`<bk-chart-funnel heading="Sign-up funnel" show-summary .data=${signup}></bk-chart-funnel>`,
};

/** Narrow containers: the names of the stages shorten, the numbers stay. */
export const Narrow: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="18rem">
    <bk-chart-funnel heading="Sign-up funnel" .data=${signup}></bk-chart-funnel>
    <bk-chart-funnel heading="Checkout" .data=${[{ label: "Cart", value: 860 }, { label: "Address", value: 610 }, { label: "Payment", value: 540 }, { label: "Paid", value: 498 }]}></bk-chart-funnel>
  </bk-grid>`,
};

/** At rest, a stage under the pointer and a stage with keyboard focus. The tooltip shows with the pointer and with focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-chart-funnel aria-label="Sign-up funnel, at rest" .data=${signup}></bk-chart-funnel>
    <bk-chart-funnel aria-label="Sign-up funnel, a stage under the pointer" data-state="hover" data-state-part="rect.hit[data-i='1']" .data=${signup}></bk-chart-funnel>
    <bk-chart-funnel aria-label="Sign-up funnel, a stage with keyboard focus" data-state="focus" data-state-part="rect.hit[data-i='2']" .data=${signup}></bk-chart-funnel>
  </bk-stack>`,
};

/** In German: numbers, percentages and the built-in texts follow the locale of the element. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-funnel heading="Registrierung" show-summary .data=${[
      { label: "Besuche", value: 12400 }, { label: "Formular", value: 4960 }, { label: "Konten", value: 3100 }, { label: "Käufe", value: 372 },
    ]}></bk-chart-funnel>
  </div>`,
};
