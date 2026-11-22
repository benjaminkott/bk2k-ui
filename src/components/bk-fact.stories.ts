import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-facts.js";
import "./bk-fact.js";

type Args = { label: string; wide: boolean };

const meta = {
  title: "Display/Facts/Fact",
  component: "bk-fact",
  parameters: { width: "md" },
  args: { label: "Render time", wide: false },
  render: (a) => html`<bk-facts><bk-fact label=${a.label} ?wide=${a.wide}>7.4 s</bk-fact><bk-fact label="Quality">High</bk-fact></bk-facts>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};
