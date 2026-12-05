import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-footnotes.js";
import "./bk-footnotes-item.js";
import "./bk-footnote.js";
import "./bk-stack.js";
import "./bk-table.js";
import "./bk-page-section.js";

type Args = { label?: string };

const meta = {
  title: "Display/Footnotes",
  component: "bk-footnotes",
  subcomponents: { BkFootnotesItem: "bk-footnotes-item" },
  parameters: { width: "lg" },
  argTypes: { label: { control: "text" } },
  render: (a) => html`<bk-stack>
    <p>The average salary is 4,100 €<bk-footnote note="pg-wages"></bk-footnote> a month. Prices rose by 2.1 %<bk-footnote note="pg-cpi"></bk-footnote> in a year.</p>
    <bk-footnotes label=${a.label ?? ""}>
      <bk-footnotes-item id="pg-wages" href="https://example.com/statistics/wages" date="2026">Statistics office, survey of earnings.</bk-footnotes-item>
      <bk-footnotes-item id="pg-cpi" href="https://example.com/statistics/cpi" date="2026-11">Statistics office, consumer price index.</bk-footnotes-item>
      <bk-footnotes-item id="pg-note">All figures before tax.</bk-footnotes-item>
    </bk-footnotes>
  </bk-stack>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The notes of a text: the number, the source, a link, the date and a back link to the marker. A note without a marker gets a number after the others. */
export const Playground: Story = {};

/** The parts of a note: the text alone, the text with a link (`href`), the text with a date (`date` as `YYYY`, `YYYY-MM` or `YYYY-MM-DD`). Write a link with another text in the content. */
export const SourcesAndDates: Story = {
  argTypes: { label: { control: false } },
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
  argTypes: { label: { control: false } },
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

/** Each list numbers its own notes: the notes of a table start again at 1 under the table. */
export const TableNotes: Story = {
  argTypes: { label: { control: false } },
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

/** The links of a note at rest, under the pointer and with keyboard focus: the source link and the back links. */
export const States: Story = {
  argTypes: { label: { control: false } },
  render: () => html`<bk-stack>
    <p>A<bk-footnote note="st-a"></bk-footnote> B<bk-footnote note="st-b"></bk-footnote> C<bk-footnote note="st-c"></bk-footnote> D<bk-footnote note="st-d"></bk-footnote> E<bk-footnote note="st-d"></bk-footnote></p>
    <bk-footnotes>
      <bk-footnotes-item id="st-a" href="https://example.com/statistics">At rest.</bk-footnotes-item>
      <bk-footnotes-item id="st-b" href="https://example.com/statistics" data-state="hover" data-state-part="a[part='source']">Source link under the pointer.</bk-footnotes-item>
      <bk-footnotes-item id="st-c" href="https://example.com/statistics" data-state="focus" data-state-part="a[part='source']">Source link with focus.</bk-footnotes-item>
      <bk-footnotes-item id="st-d" data-state="focus" data-state-part="a[part='back']">Back link with focus.</bk-footnotes-item>
    </bk-footnotes>
  </bk-stack>`,
};

/** At the end of a page, in a `bk-page-section` with a heading. */
export const InAPageSection: Story = {
  argTypes: { label: { control: false } },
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

/** The name of the list and of the back links, and the dates, in German. */
export const Localized: Story = {
  argTypes: { label: { control: false } },
  render: () => html`<bk-stack lang="de">
    <p>Das Durchschnittsgehalt beträgt 4.100 €<bk-footnote note="de-wages"></bk-footnote>. Die Preise stiegen um 2,1 %<bk-footnote note="de-cpi"></bk-footnote>.</p>
    <bk-footnotes>
      <bk-footnotes-item id="de-wages" href="https://example.com/statistik/verdienste" date="2026">Statistikamt, Verdiensterhebung.</bk-footnotes-item>
      <bk-footnotes-item id="de-cpi" href="https://example.com/statistik/vpi" date="2026-11-30">Statistikamt, Verbraucherpreisindex.</bk-footnotes-item>
    </bk-footnotes>
  </bk-stack>`,
};
