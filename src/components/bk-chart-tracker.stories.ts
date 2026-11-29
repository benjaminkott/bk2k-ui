import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-tracker.js";
import type { ChartTrackerItem } from "./bk-chart-tracker.js";

const uptime: ChartTrackerItem[] = Array.from({ length: 90 }, (_, i) => {
  const date = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(2026, 7, 31 + i));
  if (i === 23 || i === 61) return { label: date, status: "danger", detail: "Outage, 12 minutes" };
  if (i === 40 || i === 41 || i === 77) return { label: date, status: "warning", detail: "Slow responses" };
  if (i < 3) return { label: date, status: "neutral", detail: "No checks yet" };
  return { label: date, status: "success" };
});
const runs: ChartTrackerItem[] = Array.from({ length: 30 }, (_, i) => ({ label: `Run ${200 + i}`, status: i === 8 || i === 9 ? "danger" : i === 17 ? "warning" : "success", detail: i === 8 ? "Timeout in step 3" : undefined }));

type Args = { heading: string; description: string; startLabel: string; endLabel: string; bare: boolean; showSummary: boolean } & { [control: string]: unknown };

const meta = {
  title: "Charts/Tracker",
  component: "bk-chart-tracker",
  parameters: { width: "xl" },
  args: { heading: "API uptime", description: "Last 90 days", startLabel: "90 days ago", endLabel: "Today", bare: false, showSummary: true },
  argTypes: { summary: { control: false } },
  render: (a) => html`<bk-chart-tracker heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)}
    start-label=${ifDefined(a.startLabel || undefined)} end-label=${ifDefined(a.endLabel || undefined)} ?bare=${a.bare} ?show-summary=${a.showSummary} .data=${uptime}></bk-chart-tracker>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One cell per day: colour, height and name tell the status; one tab stop, the arrow keys move between cells and a tooltip names the day. */
export const Playground: Story = {};

/** A short history gets wide cells: the last 30 job runs. */
export const Runs: Story = {
  render: () => html`<bk-chart-tracker heading="Nightly build" description="Last 30 runs" start-label="Run 200" end-label="Run 229" show-summary .data=${runs}></bk-chart-tracker>`,
  parameters: { width: "lg" },
};

/** German locale: status names, the summary and the built-in texts follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-tracker heading="Verfügbarkeit" start-label="Vor 30 Tagen" end-label="Heute" show-summary .data=${runs.map((r, i) => ({ ...r, label: `Lauf ${200 + i}` }))}></bk-chart-tracker>
  </div>`,
};
