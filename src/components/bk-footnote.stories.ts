import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-footnote.js";
import "./bk-footnotes.js";
import "./bk-footnotes-item.js";
import "./bk-stack.js";
import "./bk-grid.js";
import "./bk-stat.js";
import "./bk-facts.js";
import "./bk-facts-item.js";
import "./bk-table.js";

type Args = { note: string };

// The docs page shows all stories in one document: each story uses ids of its own.
const notes = (p: string) => html`<bk-footnotes>
  <bk-footnotes-item id="${p}-cpi" href="https://example.com/statistics/cpi" date="2026-11">Statistics office, consumer price index.</bk-footnotes-item>
  <bk-footnotes-item id="${p}-wages" href="https://example.com/statistics/wages" date="2026">Statistics office, survey of earnings.</bk-footnotes-item>
  <bk-footnotes-item id="${p}-price">Price for a yearly plan. Monthly plans cost more.</bk-footnotes-item>
</bk-footnotes>`;

const meta = {
  title: "Display/Footnote",
  component: "bk-footnote",
  parameters: { width: "lg" },
  args: { note: "pg-wages" },
  argTypes: { note: { control: "inline-radio", options: ["pg-cpi", "pg-wages", "pg-price", "pg-missing"] } },
  render: (a) => html`<bk-stack>
    <p>Prices rose by 2.1 % in a year<bk-footnote note="pg-cpi"></bk-footnote>. Wages rose faster<bk-footnote note=${a.note}></bk-footnote>.</p>
    ${notes("pg")}
  </bk-stack>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A marker in a line of text. The number comes from the page: the notes count in the order of their first marker. `pg-missing` has no note, and the marker shows nothing. */
export const Playground: Story = {};

/** Several markers can refer to one note. They show the same number, and the note shows an arrow and a back link to each of them (a, b). */
export const SharedNote: Story = {
  argTypes: { note: { control: false } },
  render: () => html`<bk-stack>
    <p>The average salary is 4,100 €<bk-footnote note="sh-wages"></bk-footnote> a month. Prices rose by 2.1 %<bk-footnote note="sh-cpi"></bk-footnote>.</p>
    <p>After the rise in prices, the salary buys 1.4 % more than a year ago<bk-footnote note="sh-wages"></bk-footnote>.</p>
    ${notes("sh")}
  </bk-stack>`,
};

/** A click on the marker moves the focus to its note, marks the note and scrolls to it. The back link of the note moves the focus to the marker. */
export const Jump: Story = {
  argTypes: { note: { control: false } },
  render: () => html`<bk-stack>
    <p>The plan costs up to 155 €<bk-footnote note="jp-price"></bk-footnote> a month.</p>
    ${notes("jp")}
  </bk-stack>`,
};

/** The marker at rest, under the pointer and with keyboard focus. */
export const States: Story = {
  argTypes: { note: { control: false } },
  render: () => html`<bk-stack>
    <p>At rest<bk-footnote note="st-cpi"></bk-footnote>.</p>
    <p>Hover<bk-footnote note="st-wages" data-state="hover"></bk-footnote>.</p>
    <p>Focus<bk-footnote note="st-price" data-state="focus"></bk-footnote>.</p>
    ${notes("st")}
  </bk-stack>`,
};

/** In a `bk-stat`: a marker in the `label` and the `value` slot. With `order="value-first"` the value comes first, and so does its number. */
export const InAStat: Story = {
  argTypes: { note: { control: false } },
  render: () => html`<bk-stack>
    <bk-grid min="200px">
      <bk-stat order="value-first" value="155"><span slot="value">up to 155 €<bk-footnote note="ss-price"></bk-footnote></span><span slot="label">a month for the team plan</span></bk-stat>
      <bk-stat value="4100" value-format='{"style":"currency","currency":"EUR","maximumFractionDigits":0}'><span slot="label">Average salary<bk-footnote note="ss-wages"></bk-footnote></span></bk-stat>
      <bk-stat value="2.1" unit="%"><span slot="label">Prices in a year<bk-footnote note="ss-cpi"></bk-footnote></span></bk-stat>
    </bk-grid>
    ${notes("ss")}
  </bk-stack>`,
};

/** In a `bk-table`: a marker in a cell or a column header. The markers count in the order of the cells. */
export const InATable: Story = {
  argTypes: { note: { control: false } },
  render: () => html`<bk-stack>
    <bk-table><table><caption>Salaries by region</caption>
      <thead><tr><th scope="col">Region</th><th scope="col" data-type="number">Salary<bk-footnote note="tb-wages"></bk-footnote></th><th scope="col" data-type="number">Prices</th></tr></thead>
      <tbody>
        <tr><th scope="row">North</th><td data-type="number">4,350 €</td><td data-type="number">+2.4 %<bk-footnote note="tb-cpi"></bk-footnote></td></tr>
        <tr><th scope="row">South</th><td data-type="number">3,900 €</td><td data-type="number">+1.8 %<bk-footnote note="tb-cpi"></bk-footnote></td></tr>
      </tbody></table></bk-table>
    ${notes("tb")}
  </bk-stack>`,
};

/** In a `bk-facts-item`: a marker in the value or in the `label` slot. */
export const InFacts: Story = {
  argTypes: { note: { control: false } },
  render: () => html`<bk-stack>
    <bk-facts>
      <bk-facts-item label="Average salary">4,100 €<bk-footnote note="fc-wages"></bk-footnote></bk-facts-item>
      <bk-facts-item><span slot="label">Prices in a year<bk-footnote note="fc-cpi"></bk-footnote></span>+2.1 %</bk-facts-item>
    </bk-facts>
    ${notes("fc")}
  </bk-stack>`,
};

/** The name of the marker and of the back links, and the date of a note, in German. */
export const Localized: Story = {
  argTypes: { note: { control: false } },
  render: () => html`<bk-stack lang="de">
    <p>Die Preise stiegen in einem Jahr um 2,1 %<bk-footnote note="de-cpi"></bk-footnote>.</p>
    <bk-footnotes><bk-footnotes-item id="de-cpi" href="https://example.com/statistik/vpi" date="2026-11">Statistikamt, Verbraucherpreisindex.</bk-footnotes-item></bk-footnotes>
  </bk-stack>`,
};
