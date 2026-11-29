import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { WaterfallSpan } from "./bk-chart-waterfall.js";
import "./bk-chart-waterfall.js";
import "./bk-card.js";

type Args = { selected: string; density: string; label?: string };

const run: WaterfallSpan[] = [
  { id: "turn", name: "Agent turn", start: 0, end: 6400 },
  { id: "plan", parent: "turn", name: "Plan", description: "large model", start: 0, end: 900 },
  { id: "tools", parent: "turn", name: "Tool calls", start: 950, end: 3900 },
  { id: "search", parent: "tools", name: "search_docs", start: 1000, end: 2200 },
  { id: "read", parent: "tools", name: "read_file", start: 1050, end: 1500 },
  { id: "query", parent: "tools", name: "run_query", start: 2300, end: 3900, tone: "danger", description: "timeout, retried" },
  { id: "answer", parent: "turn", name: "Answer", description: "large model", start: 4000, end: 6400 },
];

const meta = {
  title: "Charts/Waterfall",
  component: "bk-chart-waterfall",
  parameters: { width: "xl" },
  args: { selected: "", density: "default" },
  argTypes: { density: { control: "inline-radio", options: ["compact", "default", "comfortable"] }, label: { control: false } },
  render: (a) => html`<bk-chart-waterfall label="Agent turn" .spans=${run} selected=${a.selected || undefined} density=${a.density}></bk-chart-waterfall>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The steps of an agent turn: which step runs in which, when it starts, how long it takes. A failed step has the danger tone. */
export const Playground: Story = {};

/** `density` sets the row padding. */
export const Density: Story = {
  render: () => html`<bk-chart-waterfall label="Agent turn" density="compact" .spans=${run}></bk-chart-waterfall>`,
};

/** A request through services, in a card. */
export const InACard: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-card heading="GET /orders">
    <bk-chart-waterfall label="GET /orders" .spans=${[
      { id: "req", name: "api", start: 0, end: 340 },
      { id: "auth", parent: "req", name: "auth", start: 5, end: 40 },
      { id: "db", parent: "req", name: "db.query", start: 45, end: 290, tone: "warning" },
      { id: "render", parent: "req", name: "render", start: 292, end: 335 },
    ] satisfies WaterfallSpan[]}></bk-chart-waterfall>
  </bk-card>`,
};
