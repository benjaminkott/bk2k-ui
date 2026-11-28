import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-facts.js";
import "./bk-fact.js";

type Args = { min: string };

const meta = {
  title: "Display/Facts",
  component: "bk-facts",
  subcomponents: { BkFact: "bk-fact" },
  parameters: { width: "md" },
  args: { min: "160px" },
  render: (a) => html`<bk-facts min=${a.min}>
    <bk-fact label="Material">PLA Basic</bk-fact>
    <bk-fact label="Weight">1000 g</bk-fact>
    <bk-fact label="Spool">Refill</bk-fact>
    <bk-fact label="Created">2026-11-02 18:00</bk-fact>
    <bk-fact label="Barcode" wide>6975337037385</bk-fact>
  </bk-facts>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A grid of facts: a label above a value, as many columns as fit the `min` width. */
export const Playground: Story = {};

/** `wide` on a `bk-fact` makes it span the whole row. */
export const Wide: Story = {
  argTypes: { min: { control: false } },
  render: () => html`<bk-facts><bk-fact label="Render time">7.4 s</bk-fact><bk-fact label="Quality">High</bk-fact><bk-fact label="Notes" wide>Printed with a 0.4 mm nozzle and a textured plate.</bk-fact></bk-facts>`,
};
