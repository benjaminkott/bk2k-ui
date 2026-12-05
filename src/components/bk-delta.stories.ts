import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-delta.js";

type Args = { value?: number; previous?: number; format?: unknown; variant: string; notation: string; inverted: boolean; new: boolean; label: string; tiers: string };

const meta = {
  title: "Display/Delta",
  component: "bk-delta",
  args: { value: 12, previous: undefined, variant: "change", notation: "standard", inverted: false, new: false, label: "", tiers: "" },
  argTypes: {
    variant: { control: "inline-radio", options: ["change", "count", "rank"] },
    notation: { control: "inline-radio", options: ["standard", "compact"] },
    format: { control: false },
  },
  render: (a) => html`<bk-delta value=${ifDefined(a.value)} previous=${ifDefined(a.previous)} variant=${a.variant} notation=${a.notation}
    ?inverted=${a.inverted} ?new=${a.new} label=${ifDefined(a.label || undefined)} tiers=${ifDefined(a.tiers || undefined)}></bk-delta>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One change: the mark gives the direction, the colour says whether it is good. */
export const Playground: Story = {};

/** A change up and down, a compact change, a figure that only grows, a new entry, no change, and ranks with tiers. */
export const Variants: Story = {
  parameters: { width: "md" },
  render: () => html`<table class="demo-table">
    <thead><tr><th scope="col">Case</th><th scope="col">Delta</th></tr></thead>
    <tbody>
      <tr><td>Up</td><td><bk-delta value="12"></bk-delta></td></tr>
      <tr><td>Down</td><td><bk-delta value="-3"></bk-delta></td></tr>
      <tr><td>Down is good</td><td><bk-delta value="-24" inverted></bk-delta></td></tr>
      <tr><td>Compact</td><td><bk-delta value="12345" notation="compact"></bk-delta></td></tr>
      <tr><td>Percent</td><td><bk-delta value="0.084" format='{"style":"percent","maximumFractionDigits":1}'></bk-delta></td></tr>
      <tr><td>Only growth</td><td><bk-delta variant="count" value="12" label="since midnight"></bk-delta></td></tr>
      <tr><td>New</td><td><bk-delta new></bk-delta></td></tr>
      <tr><td>No change</td><td><bk-delta value="0"></bk-delta></td></tr>
      <tr><td>Rank up, top 10</td><td><bk-delta variant="rank" value="5" previous="12" tiers="3 10 50"></bk-delta></td></tr>
      <tr><td>Rank up, top 3</td><td><bk-delta variant="rank" value="2" previous="4" tiers="3 10 50"></bk-delta></td></tr>
      <tr><td>Rank down, top 50</td><td><bk-delta variant="rank" value="31" previous="18" tiers="3 10 50"></bk-delta></td></tr>
      <tr><td>Rank down, rest</td><td><bk-delta variant="rank" value="128" previous="64" tiers="3 10 50"></bk-delta></td></tr>
      <tr><td>Rank, no change</td><td><bk-delta variant="rank" value="7" previous="7" tiers="3 10 50"></bk-delta></td></tr>
      <tr><td>Rank, new</td><td><bk-delta variant="rank" value="9" tiers="3 10 50"></bk-delta></td></tr>
    </tbody>
  </table>`,
};

/** `value-text` shows a change that the app has already formatted. `value` still sets the direction and the tone. */
export const ReadyText: Story = {
  name: "Ready text",
  parameters: { width: "md" },
  render: () => html`<table class="demo-table">
    <thead><tr><th scope="col">Case</th><th scope="col">Delta</th></tr></thead>
    <tbody>
      <tr><td>Change up</td><td><bk-delta value="1234" value-text="1.234"></bk-delta></td></tr>
      <tr><td>Change down, inverted</td><td><bk-delta value="-1234" value-text="1.234" inverted></bk-delta></td></tr>
      <tr><td>Count</td><td><bk-delta variant="count" value="1234" value-text="+1.234" label="since midnight"></bk-delta></td></tr>
    </tbody>
  </table>`,
};

/** In a sentence the change takes the size of the text around it. */
export const InText: Story = {
  name: "In running text",
  parameters: { width: "md" },
  render: () => html`<p class="demo-text demo-leading">
    The model has 1,284 downloads <bk-delta variant="count" value="12" label="since midnight"></bk-delta>.
    It moved to <bk-delta variant="rank" value="5" previous="12" tiers="3 10 50"></bk-delta> in its category,
    and the boosts went <bk-delta value="-3"></bk-delta> this week.
  </p>`,
};

/** In a table the figures are tabular, so the changes of a column line up. */
export const InATable: Story = {
  name: "In a table",
  parameters: { width: "lg" },
  render: () => html`<table class="demo-table">
    <thead><tr><th scope="col">Model</th><th scope="col">Downloads</th><th scope="col">Change</th><th scope="col">Rank</th></tr></thead>
    <tbody>
      <tr><td>Cable clip</td><td>48,210</td><td><bk-delta value="1240" notation="compact"></bk-delta></td><td><bk-delta variant="rank" value="2" previous="3" tiers="3 10 50"></bk-delta></td></tr>
      <tr><td>Desk organiser</td><td>12,940</td><td><bk-delta value="-38"></bk-delta></td><td><bk-delta variant="rank" value="14" previous="9" tiers="3 10 50"></bk-delta></td></tr>
      <tr><td>Plant pot</td><td>2,832</td><td><bk-delta value="0"></bk-delta></td><td><bk-delta variant="rank" value="40" previous="40" tiers="3 10 50"></bk-delta></td></tr>
      <tr><td>Phone stand</td><td>418</td><td><bk-delta new></bk-delta></td><td><bk-delta variant="rank" value="61" tiers="3 10 50"></bk-delta></td></tr>
    </tbody>
  </table>`,
};

/** The texts and the numbers follow the language of the page. */
export const Localized: Story = {
  parameters: { width: "md" },
  render: () => html`<table class="demo-table" lang="de">
    <thead><tr><th scope="col">Fall</th><th scope="col">Änderung</th></tr></thead>
    <tbody>
      <tr><td>Kompakt</td><td><bk-delta value="1234567" notation="compact"></bk-delta></td></tr>
      <tr><td>Prozent</td><td><bk-delta value="-0.021" format='{"style":"percent","maximumFractionDigits":1}'></bk-delta></td></tr>
      <tr><td>Nur Zuwachs</td><td><bk-delta variant="count" value="1240" label="seit Mitternacht"></bk-delta></td></tr>
      <tr><td>Neu</td><td><bk-delta new></bk-delta></td></tr>
      <tr><td>Platz</td><td><bk-delta variant="rank" value="5" previous="12" tiers="3 10 50"></bk-delta></td></tr>
    </tbody>
  </table>`,
};
