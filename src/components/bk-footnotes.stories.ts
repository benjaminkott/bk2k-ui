import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-footnotes.js";
import "./bk-footnotes-item.js";
import "./bk-footnote.js";
import "./bk-stack.js";
import "./bk-table.js";
import "./bk-page-section.js";
import "./bk-grid.js";
import "./bk-stat.js";
import "./bk-facts.js";
import "./bk-facts-item.js";

type Args = { label?: string; note: string };

// The docs page shows all stories in one document: each story uses ids of its own.
const notes = (p: string) => html`<bk-footnotes>
  <bk-footnotes-item id="${p}-cpi" href="https://example.com/statistics/cpi" date="2026-11">Statistics office, consumer price index.</bk-footnotes-item>
  <bk-footnotes-item id="${p}-wages" href="https://example.com/statistics/wages" date="2026">Statistics office, survey of earnings.</bk-footnotes-item>
  <bk-footnotes-item id="${p}-price">Price for a yearly plan. Monthly plans cost more.</bk-footnotes-item>
</bk-footnotes>`;

const meta = {
  title: "Display/Footnotes",
  component: "bk-footnotes",
  subcomponents: { BkFootnote: "bk-footnote", BkFootnotesItem: "bk-footnotes-item" },
  parameters: { width: "lg" },
  args: { note: "pg-wages" },
  argTypes: {
    label: { control: "text" },
    note: { control: "inline-radio", options: ["pg-wages", "pg-cpi", "pg-note", "pg-missing"] },
  },
  render: (a) => html`<bk-stack>
    <p>The average salary is 4,100 €<bk-footnote note=${a.note}></bk-footnote> a month. Prices rose by 2.1 %<bk-footnote note="pg-cpi"></bk-footnote> in a year.</p>
    <bk-footnotes label=${a.label ?? ""}>
      <bk-footnotes-item id="pg-wages" href="https://example.com/statistics/wages" date="2026">Statistics office, survey of earnings.</bk-footnotes-item>
      <bk-footnotes-item id="pg-cpi" href="https://example.com/statistics/cpi" date="2026-11">Statistics office, consumer price index.</bk-footnotes-item>
      <bk-footnotes-item id="pg-note">All figures before tax.</bk-footnotes-item>
    </bk-footnotes>
  </bk-stack>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/**
 * A text with markers (`bk-footnote`) and its notes (`bk-footnotes` with `bk-footnotes-item`). The notes count in the
 * order of their first marker. A note shows the number, the source, a link, the date and a back link to the marker. A note
 * without a marker gets a number after the others. `note` sets the note of the first marker: `pg-missing` has no note,
 * and the marker shows nothing.
 */
export const Playground: Story = {};

/** The parts of a note: the text alone, the text with a link (`href`), the text with a date (`date` as `YYYY`, `YYYY-MM` or `YYYY-MM-DD`). Write a link with another text in the content. */
export const SourcesAndDates: Story = {
  argTypes: { label: { control: false }, note: { control: false } },
  render: () => html`<bk-footnotes>
    <bk-footnotes-item id="sd-text">Price for a yearly plan. Monthly plans cost more.</bk-footnotes-item>
    <bk-footnotes-item id="sd-link" href="https://example.com/statistics/cpi">Statistics office, consumer price index.</bk-footnotes-item>
    <bk-footnotes-item id="sd-year" date="2026">Statistics office, survey of earnings.</bk-footnotes-item>
    <bk-footnotes-item id="sd-day" href="https://example.com/statistics/rents" date="2026-11-30">Statistics office, rent index.</bk-footnotes-item>
    <bk-footnotes-item id="sd-own"><a href="https://example.com/report">Annual report on wages</a>, page 12.</bk-footnotes-item>
  </bk-footnotes>`,
};

/** A note with several markers shows an arrow and then a back link to each of them, with the letters a, b, c. The list shows the notes in the order of their numbers. */
export const SeveralReferences: Story = {
  argTypes: { label: { control: false }, note: { control: false } },
  render: () => html`<bk-stack>
    <p>Rents rose by 3.2 %<bk-footnote note="sr-rents"></bk-footnote>. Wages rose by 4.0 %<bk-footnote note="sr-wages"></bk-footnote>,
      and more in the north<bk-footnote note="sr-wages"></bk-footnote>. Prices rose by 2.1 %<bk-footnote note="sr-cpi"></bk-footnote>,
      less than wages<bk-footnote note="sr-wages"></bk-footnote>.</p>
    <bk-footnotes>
      <bk-footnotes-item id="sr-rents" href="https://example.com/statistics/rents" date="2026-11">Statistics office, rent index.</bk-footnotes-item>
      <bk-footnotes-item id="sr-wages" href="https://example.com/statistics/wages" date="2026">Statistics office, survey of earnings.</bk-footnotes-item>
      <bk-footnotes-item id="sr-cpi" href="https://example.com/statistics/cpi" date="2026-11">Statistics office, consumer price index.</bk-footnotes-item>
    </bk-footnotes>
  </bk-stack>`,
};

/** A click on the marker moves the focus to its note, marks the note and scrolls to it. The back link of the note moves the focus to the marker. */
export const Jump: Story = {
  argTypes: { label: { control: false }, note: { control: false } },
  render: () => html`<bk-stack>
    <p>The plan costs up to 155 €<bk-footnote note="jp-price"></bk-footnote> a month.</p>
    ${notes("jp")}
  </bk-stack>`,
};

/** Each list numbers its own notes: the notes of a table start again at 1 under the table. */
export const TableNotes: Story = {
  argTypes: { label: { control: false }, note: { control: false } },
  render: () => html`<bk-stack>
    <p>Salaries differ by region<bk-footnote note="tn-wages"></bk-footnote>.</p>
    <bk-table><table><caption>Salaries by region</caption>
      <thead><tr><th scope="col">Region</th><th scope="col" data-type="number">Salary</th></tr></thead>
      <tbody>
        <tr><th scope="row">North</th><td data-type="number">4,350 €<bk-footnote note="tn-north"></bk-footnote></td></tr>
        <tr><th scope="row">South</th><td data-type="number">3,900 €</td></tr>
      </tbody></table></bk-table>
    <bk-footnotes label="Notes to the table"><bk-footnotes-item id="tn-north">Without the islands.</bk-footnotes-item></bk-footnotes>
    <bk-footnotes><bk-footnotes-item id="tn-wages" href="https://example.com/statistics/wages" date="2026">Statistics office, survey of earnings.</bk-footnotes-item></bk-footnotes>
  </bk-stack>`,
};

/** The markers and the links of a note at rest, under the pointer and with keyboard focus: the source link and the back links. */
export const States: Story = {
  argTypes: { label: { control: false }, note: { control: false } },
  render: () => html`<bk-stack>
    <p>Marker at rest<bk-footnote note="st-a"></bk-footnote>, under the pointer<bk-footnote note="st-b" data-state="hover"></bk-footnote>,
      with focus<bk-footnote note="st-c" data-state="focus"></bk-footnote>. D<bk-footnote note="st-d"></bk-footnote> E<bk-footnote note="st-d"></bk-footnote></p>
    <bk-footnotes>
      <bk-footnotes-item id="st-a" href="https://example.com/statistics">At rest.</bk-footnotes-item>
      <bk-footnotes-item id="st-b" href="https://example.com/statistics" data-state="hover" data-state-part="a[part='source']">Source link under the pointer.</bk-footnotes-item>
      <bk-footnotes-item id="st-c" href="https://example.com/statistics" data-state="focus" data-state-part="a[part='source']">Source link with focus.</bk-footnotes-item>
      <bk-footnotes-item id="st-d" data-state="focus" data-state-part="a[part='back']">Back link with focus.</bk-footnotes-item>
    </bk-footnotes>
  </bk-stack>`,
};

/** In a `bk-stat`: a marker in the `label` and the `value` slot. With `order="value-first"` the value comes first, and so does its number. */
export const InAStat: Story = {
  argTypes: { label: { control: false }, note: { control: false } },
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
  argTypes: { label: { control: false }, note: { control: false } },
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
  argTypes: { label: { control: false }, note: { control: false } },
  render: () => html`<bk-stack>
    <bk-facts>
      <bk-facts-item label="Average salary">4,100 €<bk-footnote note="fc-wages"></bk-footnote></bk-facts-item>
      <bk-facts-item><span slot="label">Prices in a year<bk-footnote note="fc-cpi"></bk-footnote></span>+2.1 %</bk-facts-item>
    </bk-facts>
    ${notes("fc")}
  </bk-stack>`,
};

/** At the end of a page, in a `bk-page-section` with a heading. */
export const InAPageSection: Story = {
  argTypes: { label: { control: false }, note: { control: false } },
  parameters: { width: undefined },
  render: () => html`<bk-page-section heading="About the figures" level="2" size="sm">
    <bk-stack>
      <p>The average salary is 4,100 €<bk-footnote note="ps-wages"></bk-footnote> a month. Prices rose by 2.1 %<bk-footnote note="ps-cpi"></bk-footnote>.</p>
      <bk-footnotes label="Sources">
        <bk-footnotes-item id="ps-wages" href="https://example.com/statistics/wages" date="2026">Statistics office, survey of earnings.</bk-footnotes-item>
        <bk-footnotes-item id="ps-cpi" href="https://example.com/statistics/cpi" date="2026-11">Statistics office, consumer price index.</bk-footnotes-item>
      </bk-footnotes>
    </bk-stack>
  </bk-page-section>`,
};

/** The name of the markers, of the list and of the back links, and the dates, in German. */
export const Localized: Story = {
  argTypes: { label: { control: false }, note: { control: false } },
  render: () => html`<bk-stack lang="de">
    <p>Das Durchschnittsgehalt beträgt 4.100 €<bk-footnote note="de-wages"></bk-footnote>. Die Preise stiegen um 2,1 %<bk-footnote note="de-cpi"></bk-footnote>.</p>
    <bk-footnotes>
      <bk-footnotes-item id="de-wages" href="https://example.com/statistik/verdienste" date="2026">Statistikamt, Verdiensterhebung.</bk-footnotes-item>
      <bk-footnotes-item id="de-cpi" href="https://example.com/statistik/vpi" date="2026-11-30">Statistikamt, Verbraucherpreisindex.</bk-footnotes-item>
    </bk-footnotes>
  </bk-stack>`,
};
