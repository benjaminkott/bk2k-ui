import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-facts.js";
import "./bk-facts-item.js";
import "./bk-button.js";

type Args = { min: string; layout: "columns" | "rows" };

const meta = {
  title: "Display/Facts",
  component: "bk-facts",
  subcomponents: { BkFactsItem: "bk-facts-item" },
  parameters: { width: "md" },
  args: { min: "160px", layout: "columns" },
  argTypes: { min: { control: "text" }, layout: { control: "inline-radio", options: ["columns", "rows"] } },
  render: (a) => html`<bk-facts min=${a.min} layout=${a.layout}>
    <bk-facts-item label="Material">PLA Basic</bk-facts-item>
    <bk-facts-item label="Weight">1000 g</bk-facts-item>
    <bk-facts-item label="Spool">Refill</bk-facts-item>
    <bk-facts-item label="Created">2026-11-02 18:00</bk-facts-item>
    <bk-facts-item label="Barcode" wide>6975337037385</bk-facts-item>
  </bk-facts>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A grid of facts: a label above a value, as many columns as fit the `min` width. */
export const Playground: Story = {};

/** `wide` on a `bk-facts-item` makes it span the whole row. */
export const Wide: Story = {
  argTypes: { min: { control: false }, layout: { control: false } },
  render: () => html`<bk-facts><bk-facts-item label="Render time">7.4 s</bk-facts-item><bk-facts-item label="Quality">High</bk-facts-item><bk-facts-item label="Notes" wide>Printed with a 0.4 mm nozzle and a textured plate.</bk-facts-item></bk-facts>`,
};

/** `layout="rows"` puts label, value and the `actions` of each fact on one line, for a summary before a submit. */
export const Rows: Story = {
  argTypes: { min: { control: false }, layout: { control: false } },
  render: () => html`<bk-facts layout="rows">
    <bk-facts-item label="Name">Alex Rivera<bk-button slot="actions" variant="link" size="sm" label="Change name">Change</bk-button></bk-facts-item>
    <bk-facts-item label="Email">alex@example.com<bk-button slot="actions" variant="link" size="sm" label="Change email">Change</bk-button></bk-facts-item>
    <bk-facts-item label="Plan">Team, billed yearly<bk-button slot="actions" variant="link" size="sm" label="Change plan">Change</bk-button></bk-facts-item>
  </bk-facts>`,
};

/** In `layout="rows"` all labels share one column, as wide as the widest label up to `--bk-facts-label-width`. `data-type="number"` aligns the values at the end with tabular figures. */
export const RowsWithNumbers: Story = {
  argTypes: { min: { control: false }, layout: { control: false } },
  render: () => html`<bk-facts layout="rows">
    <bk-facts-item data-type="number" label="Orders until the next tier">+2,319</bk-facts-item>
    <bk-facts-item data-type="number" label="Returns">48</bk-facts-item>
    <bk-facts-item data-type="number" label="Average rating over the last twelve months">4.8</bk-facts-item>
  </bk-facts>`,
};
