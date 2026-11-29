import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-calendar.js";

/** About a year of commits, fewer at weekends, some days without data. */
const commits = Array.from({ length: 330 }, (_, i) => {
  const day = new Date(2026, 0, 1 + i);
  const weekend = day.getDay() === 0 || day.getDay() === 6;
  const n = ((i * 7919) % 23) + ((i * 31) % 7);
  return { day, commits: i % 11 === 4 ? null : weekend ? Math.round(n / 5) : n };
});

type Args = { heading: string; description: string; bare: boolean; showSummary: boolean } & { [control: string]: unknown };

const meta = {
  title: "Charts/Calendar",
  component: "bk-chart-calendar",
  parameters: { width: "xl" },
  args: { heading: "Commits per day", description: "January to November 2026", bare: false, showSummary: false },
  // The Playground takes the range and the week start from the data and the language: the stories below show them.
  argTypes: { from: { control: false }, to: { control: false }, firstDay: { control: false }, min: { control: false }, max: { control: false }, valueLabel: { control: false }, summary: { control: false } },
  render: (a) => html`<bk-chart-calendar heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} x="day" value="commits"
    ?bare=${a.bare} ?show-summary=${a.showSummary} .data=${commits}></bk-chart-calendar>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One cell per day in whole-week columns; an empty (outlined) cell has no data, a lowest-step cell has the value 0. Arrow keys move a week or a day. */
export const Playground: Story = {};

/** `from`, `to` and `first-day` choose the range and the first weekday (here a quarter, weeks starting on Sunday). */
export const Range: Story = {
  render: () => html`<bk-chart-calendar heading="Commits in the third quarter" x="day" value="commits" from="2026-07-01" to="2026-09-30" first-day="7" value-label="Commits" show-summary .data=${commits}></bk-chart-calendar>`,
  parameters: { width: "lg" },
};

/** German locale: month and weekday names, the week start and the built-in texts follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-calendar heading="Commits pro Tag" x="day" value="commits" value-label="Commits" show-summary .data=${commits}></bk-chart-calendar>
  </div>`,
};
