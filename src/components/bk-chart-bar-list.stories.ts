import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-bar-list.js";
import "./bk-card.js";

const usd = '{"style":"currency","currency":"USD"}';
const byModel = [
  { label: "Large", description: "Subagents", value: 970.61 },
  { label: "Large", description: "The session itself", value: 491.37 },
  { label: "Medium", description: "Subagents", value: 167.5 },
  { label: "Medium", description: "The session itself", value: 20.01 },
];
const pages = [
  { label: "/pricing", value: 18_420 }, { label: "/docs/getting-started", value: 12_960 }, { label: "/blog/release-14", value: 7_310 },
  { label: "/", value: 5_870 }, { label: "/changelog", value: 1_240 },
];

type Args = { label: string; share: boolean; density: string; labelHeader: string; barHeader: string; valueHeader: string };

/**
 * Ranked rows with a bar each: where something goes (cost by model, visits by page). The app
 * sorts the rows; the list keeps their order.
 */
const meta = {
  title: "Charts/Bar List",
  component: "bk-chart-bar-list",
  args: { label: "Cost by model", share: true, density: "default", labelHeader: "Model", barHeader: "Share of the cost", valueHeader: "Cost" },
  argTypes: {
    density: { control: "inline-radio", options: ["compact", "default", "comfortable"] },
    label: { control: false },
  },
  parameters: { width: "lg" },
  render: (a) => html`<bk-chart-bar-list label=${a.label} ?share=${a.share} density=${a.density} label-header=${ifDefined(a.labelHeader || undefined)}
    bar-header=${ifDefined(a.barHeader || undefined)} value-header=${ifDefined(a.valueHeader || undefined)} value-format=${usd} .data=${byModel}></bk-chart-bar-list>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Names with a second line, bars to the largest value, shares and amounts, with column heads. */
export const Playground: Story = {};

/** Without column heads and without shares: name, bar, value. */
export const Plain: Story = {
  render: () => html`<bk-chart-bar-list label="Visits by page" .data=${pages}></bk-chart-bar-list>`,
};

/** Narrow: the bar and the share give way, name and value stay. */
export const Narrow: Story = {
  parameters: { width: "xs" },
  render: () => html`<bk-chart-bar-list label="Cost by model" share value-format=${usd} .data=${byModel}></bk-chart-bar-list>`,
};

/** Rows with an icon, a colour of their own and a link: cost by project, each in its series colour, each name opens the project. */
export const IconsColorsLinks: Story = {
  name: "Icons, colours and links",
  render: () => html`<bk-chart-bar-list label="Cost by project" share value-format=${usd} .data=${[
    { label: "backoffice", description: "12 sessions", value: 412.5, icon: "folder", color: "var(--bk-chart-1)", href: "#backoffice" },
    { label: "bk2k-ui", description: "8 sessions", value: 260.1, icon: "folder", color: "var(--bk-chart-2)", href: "#bk2k-ui" },
    { label: "notes", description: "1 session", value: 12.4, icon: "description", color: "var(--bk-chart-3)", href: "#notes" },
  ]}></bk-chart-bar-list>`,
};

/** In a card: the card gives the surface and the heading, the list the rows. */
export const InACard: Story = {
  name: "In a card",
  render: () => html`<bk-card heading="By model">
    <bk-chart-bar-list label="Cost by model" share label-header="Model" bar-header="Share of the cost" value-header="Cost" value-format=${usd} .data=${byModel}></bk-chart-bar-list>
  </bk-card>`,
};
