import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-number.js";
import "./bk-stack.js";
import "./bk-table.js";

type Args = { value: number; percent: boolean; currency?: string; unit?: string; digits?: number; notation: string; lang: string };

const meta = {
  title: "Format/Number",
  component: "bk-number",
  args: { value: 12400, percent: false, notation: "standard", lang: "en" },
  argTypes: {
    value: { control: "number" },
    currency: { control: "select", options: [undefined, "EUR", "USD", "JPY"] },
    unit: { control: "select", options: [undefined, "kilometer", "celsius", "liter"] },
    digits: { control: { type: "number", min: 0, max: 6 } },
    notation: { control: "inline-radio", options: ["standard", "compact"] },
    lang: { control: "inline-radio", options: ["en", "de", "fr", "ja"], description: "Story only: lang of the wrapper" },
  },
  render: (a) => html`<span lang=${a.lang} class="demo-text">
    <bk-number value=${a.value} ?percent=${a.percent} currency=${ifDefined(a.currency)} unit=${ifDefined(a.unit)} digits=${ifDefined(a.digits)} notation=${a.notation}></bk-number></span>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** The number, the share, the amount of money and the measure. `digits` sets the number of decimals. */
export const Formats: Story = {
  render: () => html`<table class="demo-table">
    <thead><tr><th scope="col">Attributes</th><th scope="col">English</th><th scope="col">Deutsch</th></tr></thead>
    <tbody>
      <tr><td><code>value="12400"</code></td><td><bk-number value="12400"></bk-number></td><td lang="de"><bk-number value="12400"></bk-number></td></tr>
      <tr><td><code>value="0.463" percent</code></td><td><bk-number value="0.463" percent></bk-number></td><td lang="de"><bk-number value="0.463" percent></bk-number></td></tr>
      <tr><td><code>value="0.463" percent digits="1"</code></td><td><bk-number value="0.463" percent digits="1"></bk-number></td><td lang="de"><bk-number value="0.463" percent digits="1"></bk-number></td></tr>
      <tr><td><code>value="19.9" currency="EUR"</code></td><td><bk-number value="19.9" currency="EUR"></bk-number></td><td lang="de"><bk-number value="19.9" currency="EUR"></bk-number></td></tr>
      <tr><td><code>value="1299" currency="EUR" digits="0"</code></td><td><bk-number value="1299" currency="EUR" digits="0"></bk-number></td><td lang="de"><bk-number value="1299" currency="EUR" digits="0"></bk-number></td></tr>
      <tr><td><code>value="12" unit="kilometer"</code></td><td><bk-number value="12" unit="kilometer"></bk-number></td><td lang="de"><bk-number value="12" unit="kilometer"></bk-number></td></tr>
    </tbody>
  </table>`,
};

/** `notation="compact"` shortens from 10,000. Hover shows the exact number. */
export const Compact: Story = {
  render: () => html`<bk-stack class="demo-text">
    <span><bk-number value="9800" notation="compact"></bk-number> downloads</span>
    <span><bk-number value="12400" notation="compact"></bk-number> downloads</span>
    <span lang="de"><bk-number value="3200000" notation="compact"></bk-number> Downloads</span>
  </bk-stack>`,
};

/** The default slot shows for a missing or invalid number. */
export const Fallback: Story = {
  render: () => html`<span class="demo-text">Visits: <bk-number>not counted</bk-number></span>`,
};

/** `data-type="number"` on the cell aligns the numbers at the end. The figures have one width. */
export const InATable: Story = {
  name: "In a table",
  parameters: { width: "lg" },
  render: () => html`<bk-table><table>
    <thead><tr><th scope="col">Page</th><th scope="col" data-type="number">Views</th><th scope="col" data-type="number">Share</th></tr></thead>
    <tbody>${[["Home", 128400, 0.614], ["Pricing", 61120, 0.292], ["Imprint", 19711, 0.094]].map(([page, views, share]) => html`<tr>
      <th scope="row">${page}</th>
      <td data-type="number"><bk-number value=${views}></bk-number></td>
      <td data-type="number"><bk-number value=${share} percent digits="1"></bk-number></td>
    </tr>`)}</tbody>
  </table></bk-table>`,
};
