import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-card.js";
import "./bk-stat.js";
import "./bk-stat-group.js";

type Args = { divided: boolean; min: string };

const kpis = [["Models", 242118], ["Creators", 18342], ["Downloads", 408775], ["Boosts", 2832], ["Comments", 9120]] as const;

const meta = {
  title: "Display/Stat Group",
  component: "bk-stat-group",
  args: { divided: true, min: "" },
  argTypes: { min: { control: "select", options: ["", "120px", "150px", "200px"] } },
  parameters: { width: "2xl" },
  render: (a) => html`<bk-stat-group ?divided=${a.divided} min=${ifDefined(a.min || undefined)}>
    ${kpis.map(([l, v]) => html`<bk-stat label=${l} value=${v}></bk-stat>`)}
  </bk-stat-group>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** When the row is too narrow, the stats wrap; the hairlines follow, also between the rows. */
export const Wrapping: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-card>
    <bk-stat-group divided>${kpis.map(([l, v]) => html`<bk-stat label=${l} value=${v} size="sm" delta="12" delta-label="24 h"></bk-stat>`)}</bk-stat-group>
  </bk-card>`,
};

/** Without `divided` the stats share the row with the components gap. */
export const Plain: Story = {
  render: () => html`<bk-stat-group>${kpis.slice(0, 4).map(([l, v]) => html`<bk-stat label=${l} value=${v} order="value-first"></bk-stat>`)}</bk-stat-group>`,
};

/** A KPI strip in a card: hairlines between the stats, none on the outer edges. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card>
    <bk-stat-group divided>${kpis.map(([l, v]) => html`<bk-stat label=${l} value=${v}></bk-stat>`)}</bk-stat-group>
  </bk-card>`,
};
