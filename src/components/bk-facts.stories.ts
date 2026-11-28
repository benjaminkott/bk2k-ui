import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-facts.js";
import "./bk-facts-item.js";

type Args = { min: string };

const meta = {
  title: "Display/Facts",
  component: "bk-facts",
  subcomponents: { BkFactsItem: "bk-facts-item" },
  parameters: { width: "md" },
  args: { min: "160px" },
  render: (a) => html`<bk-facts min=${a.min}>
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
  argTypes: { min: { control: false } },
  render: () => html`<bk-facts><bk-facts-item label="Render time">7.4 s</bk-facts-item><bk-facts-item label="Quality">High</bk-facts-item><bk-facts-item label="Notes" wide>Printed with a 0.4 mm nozzle and a textured plate.</bk-facts-item></bk-facts>`,
};
