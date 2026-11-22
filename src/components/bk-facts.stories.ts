import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-facts.js";
import "./bk-fact.js";

type Args = { min: string };

const meta = {
  title: "Display/Facts",
  component: "bk-facts",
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

export const Playground: Story = {};
