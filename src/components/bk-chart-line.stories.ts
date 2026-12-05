import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chart-line.js";
import "./bk-chart-mark.js";
import "./bk-stack.js";
import "./bk-table.js";
import type { ChartMarkDetail } from "./bk-chart-line.js";

/** Deterministic pseudo-random walk, so screenshots stay stable. */
function walk(n: number, start: number, drift: number, noise: number, seed: number) {
  let x = seed, v = start;
  return Array.from({ length: n }, () => {
    x = (x * 9301 + 49297) % 233280;
    v = Math.max(0, v + drift + (x / 233280 - 0.5) * noise);
    return Math.round(v);
  });
}
const day = (i: number) => new Date(2026, 8, 1 + i);
const web = walk(61, 12_000, 60, 1_800, 7), app = walk(61, 8_000, 90, 1_400, 11), api = walk(61, 3_000, 15, 700, 23);
const traffic = web.map((w, i) => ({ date: day(i), web: w, app: app[i], api: api[i] }));
const trafficSeries = [{ key: "web", label: "Web" }, { key: "app", label: "App" }, { key: "api", label: "API" }];
const hourly = walk(24, 180, 4, 60, 5).map((v, h) => ({ time: new Date(2026, 10, 2, h), ms: v }));
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const revenue = walk(12, 42_000, 2_400, 6_000, 3).map((v, i) => ({ month: months[i], revenue: v }));
/** Search ranks: position 1 is the best, a larger number is lower on the page. */
const rank = (n: number, start: number, drift: number, seed: number) => walk(n, start, drift, 4, seed).map((v) => Math.max(1, v));
const shelf = rank(30, 24, -0.7, 3), hook = rank(30, 9, -0.2, 17);
const ranks = shelf.map((v, i) => ({ date: day(i), shelf: v, hook: hook[i] }));

type Args = { heading: string; description: string; variant: "line" | "area"; zero: boolean; labels: boolean; seriesLabels: "auto" | "none"; bare: boolean; showSummary: boolean; yDirection: "up" | "down"; toggleable: boolean; gaps: "break" | "connect"; min?: number } & { [control: string]: unknown };

const meta = {
  title: "Charts/Line",
  component: "bk-chart-line",
  parameters: { width: "xl" },
  args: { heading: "Daily requests", description: "September and October 2026", variant: "line", zero: false, labels: false, seriesLabels: "auto", bare: false, showSummary: false, yDirection: "up", toggleable: false, gaps: "break" },
  // Without a compared period, a range selection or a replacement text these do nothing in the Playground: the Compare, Selectable and Summary stories show them.
  argTypes: { variant: { control: "inline-radio", options: ["line", "area"] }, seriesLabels: { control: "inline-radio", options: ["auto", "none"] }, compareLabel: { control: false }, selectable: { control: false }, summary: { control: false }, yDirection: { control: "inline-radio", options: ["up", "down"] }, gaps: { control: "inline-radio", options: ["break", "connect"] }, persistKey: { control: false } },
  render: (a) => html`<bk-chart-line heading=${ifDefined(a.heading || undefined)} description=${ifDefined(a.description || undefined)} x="date" x-label="Date"
    variant=${a.variant} ?zero=${a.zero} ?labels=${a.labels} series-labels=${a.seriesLabels} ?bare=${a.bare} ?show-summary=${a.showSummary}
    y-direction=${a.yDirection} ?toggleable=${a.toggleable} gaps=${a.gaps} min=${ifDefined(a.min)}
    .data=${traffic.map((r, i) => (i % 9 === 4 ? { ...r, api: null } : r))} .series=${trafficSeries}></bk-chart-line>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/**
 * Three series over time: direct labels at the line ends (the chart drops all labels when two would collide), legend, crosshair tooltip with every series.
 * `series-labels="none"` leaves the names to the legend and gives the plot their room.
 */
export const Playground: Story = {};

/** One series with a soft area wash and its last value at the end; no legend, the heading names it. */
export const Area: Story = {
  render: () => html`<bk-chart-line heading="Monthly revenue" description="2026, in euros" x="month" x-label="Month" variant="area" labels
    value-format='{"style":"currency","currency":"EUR","maximumFractionDigits":0}'
    .data=${revenue} .series=${[{ key: "revenue", label: "Revenue" }]}></bk-chart-line>`,
};

/** `bk-chart-mark` children draw a target line, a shaded band and a labelled event; the axis grows to show them and the summary names them. */
export const Marks: Story = {
  render: () => html`<bk-chart-line heading="p95 latency" description="Today, per hour" x="time" x-label="Time" zero show-summary
    value-format='{"style":"unit","unit":"millisecond","unitDisplay":"short"}'
    .data=${hourly} .series=${[{ key: "ms", label: "p95" }]}>
    <bk-chart-mark value="250" label="SLO" tone="danger"></bk-chart-mark>
    <bk-chart-mark from="140" to="200" label="Normal range"></bk-chart-mark>
    <bk-chart-mark axis="category" value="2026-11-02T09:00" label="Release" tone="info"></bk-chart-mark>
    <bk-chart-mark axis="category" from="2026-11-02T14:00" to="2026-11-02T16:00" label="Maintenance" tone="warning"></bk-chart-mark>
  </bk-chart-line>`,
};

/** The daily history of an item with numbered changes: the data has a gap of three days without values. */
const history = walk(60, 40, 0.5, 12, 13).map((v, i) => ({ date: day(i), downloads: i >= 30 && i <= 32 ? null : v }));
const changes = [
  { id: "change-1", short: "1", at: 6, label: "New cover image" },
  { id: "change-2", short: "2", at: 18, label: "Shorter title" },
  { id: "change-3", short: "3", at: 19, label: "More tags" },
  { id: "change-4", short: "4", at: 20, label: "Lower price" },
  { id: "change-5", short: "5", at: 44, label: "New print profile" },
];
const iso = (i: number) => { const d = day(i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/**
 * Event marks with a `short` number link the chart with a table of the changes. Pointing at a row sets `active` on its mark.
 * Pointing at a mark, or focusing it, fires `mark`: the story selects the row of the mark. A click or Enter scrolls the row into view.
 * Close marks put their numbers into rows. The gap in the data breaks the line.
 */
export const LinkedMarks: Story = {
  name: "Linked marks",
  render: () => {
    const root = (e: Event) => (e.currentTarget as HTMLElement).closest("bk-stack")!;
    const onRow = (e: Event, on: boolean) => {
      const id = (e.currentTarget as HTMLElement).dataset.mark;
      const mark = root(e).querySelector<HTMLElement & { active: boolean }>(`bk-chart-mark[id="${id}"]`);
      if (mark) mark.active = on;
    };
    const onMark = (e: CustomEvent<ChartMarkDetail>) => {
      const row = root(e).querySelector(`tr[data-mark="${e.detail.id}"]`);
      if (!row) return;
      if (e.detail.kind === "enter") row.setAttribute("data-selected", "");
      else if (e.detail.kind === "leave") row.removeAttribute("data-selected");
      else row.scrollIntoView({ block: "nearest" });
    };
    return html`<bk-stack>
      <bk-chart-line heading="Downloads per day" description="September and October 2026, with the changes to the item" x="date" x-label="Date"
        .data=${history} .series=${[{ key: "downloads", label: "Downloads" }]} @mark=${onMark}>
        ${changes.map((c) => html`<bk-chart-mark id=${c.id} axis="category" value=${iso(c.at)} short=${c.short} label=${c.label}></bk-chart-mark>`)}
      </bk-chart-line>
      <bk-table hover-rows>
        <table>
          <caption>Changes</caption>
          <thead><tr><th scope="col" data-type="number">No.</th><th scope="col">Date</th><th scope="col">Change</th></tr></thead>
          <tbody>${changes.map((c) => html`<tr data-mark=${c.id} @pointerenter=${(e: Event) => onRow(e, true)} @pointerleave=${(e: Event) => onRow(e, false)}>
            <td data-type="number">${c.short}</td><td>${day(c.at).toLocaleDateString("en", { dateStyle: "medium" })}</td><td>${c.label}</td></tr>`)}</tbody>
        </table>
      </bk-table>
    </bk-stack>`;
  },
};

/** `compare` takes the rows of the previous period: a dashed line behind the current one, both values and the change in tooltip and table. */
export const Compare: Story = {
  name: "Compare with the previous period",
  render: () => html`<bk-chart-line heading="Monthly revenue" description="2026 against 2025, in euros" x="month" x-label="Month" compare-label="2025" show-summary
    value-format='{"style":"currency","currency":"EUR","maximumFractionDigits":0}'
    .data=${revenue} .compare=${revenue.map((r, i) => ({ revenue: Math.round(r.revenue * (0.78 + (i % 4) * 0.05)) }))} .series=${[{ key: "revenue", label: "Revenue" }]}></bk-chart-line>`,
};

/** `selectable`: drag over the plot, click twice, or press Shift + arrow keys and Enter; the chart zooms to the range and "Reset zoom" brings the rest back. */
export const Selectable: Story = {
  render: () => html`<bk-chart-line heading="Daily requests" description="Drag over the plot to zoom into a range" x="date" x-label="Date" selectable
    .data=${traffic} .series=${[{ key: "web", label: "Web" }]}></bk-chart-line>`,
};

/** Every chart describes its data in one line for screen readers; `show-summary` shows it and `summary` replaces it. */
export const Summary: Story = {
  render: () => html`<bk-chart-line heading="Daily requests" x="date" x-label="Date" show-summary .data=${traffic} .series=${[{ key: "web", label: "Web" }]}></bk-chart-line>`,
};

/** Emphasis: one series in slot 1, the rest as grey context (`color: var(--bk-chart-other)`). */
export const Emphasis: Story = {
  render: () => html`<bk-chart-line heading="App requests against the rest" x="date" x-label="Date" .data=${traffic}
    .series=${[{ key: "app", label: "App", slot: 1 }, { key: "web", label: "Web", color: "var(--bk-chart-other)" }, { key: "api", label: "API", color: "var(--bk-chart-other)" }]}></bk-chart-line>`,
};

/** Gaps in the data break the line; the chart draws a lone point between gaps as a dot. */
export const MissingValues: Story = {
  name: "Missing values",
  render: () => html`<bk-chart-line heading="Sensor readings" x="date" x-label="Date" .data=${traffic.slice(0, 30).map((r, i) => ({ date: r.date, temp: i > 8 && i < 13 ? null : i === 20 ? 18 : i > 18 && i < 23 ? null : 15 + Math.sin(i / 3) * 4 }))}
    .series=${[{ key: "temp", label: "Temperature" }]}></bk-chart-line>`,
};

/** Two sensors that the app reads at different times: one row per reading, and each series has a value only in its own rows. */
const readings = Array.from({ length: 28 }, (_, i) => {
  const t = new Date(2026, 10, 2, 6 + Math.floor(i / 2), (i % 2) * 30 + (i % 3) * 7);
  return i % 3 === 0 ? { time: t, indoor: null, outdoor: Math.round(80 + Math.sin(i / 5) * 40) / 10 }
    : { time: t, indoor: Math.round(200 + Math.sin(i / 6) * 15) / 10, outdoor: null };
});

/**
 * `gaps: "connect"` in a series bridges its missing values: a straight dashed segment goes from one real point to the next.
 * The outdoor series keeps the default `break`: its readings are single dots. `gaps="connect"` on the chart sets the mode of all series.
 * The tooltip says "no value" for a series without a reading at that time.
 */
export const Gaps: Story = {
  render: () => html`<bk-chart-line heading="Temperature" description="Two sensors, read at different times" x="time" x-label="Time"
    value-format='{"style":"unit","unit":"celsius"}'
    .data=${readings} .series=${[{ key: "indoor", label: "Indoor", gaps: "connect" }, { key: "outdoor", label: "Outdoor" }]}></bk-chart-line>`,
};

/**
 * `y-direction="down"` for a rank: position 1 at the top, larger numbers lower. The ticks are whole numbers and `min="1"` starts the axis at rank 1.
 * The summary and the tooltip read a smaller rank as better. A mark sits at its rank.
 */
export const Ranks: Story = {
  render: () => html`<bk-chart-line heading="Search rank" description="Position in the search results, September 2026" x="date" x-label="Date"
    y-direction="down" min="1" show-summary .data=${ranks} .series=${[{ key: "shelf", label: "Wall shelf" }, { key: "hook", label: "Cable hook" }]}>
    <bk-chart-mark value="5" label="Top"></bk-chart-mark>
  </bk-chart-line>`,
};

/**
 * `toggleable`: the legend entries are toggle buttons. The user shows and hides the series, and the value axis fits the visible series.
 * A series with `hidden: true` starts hidden. The last visible series stays on. The table lists every series.
 */
export const ToggleSeries: Story = {
  name: "Toggle series",
  render: () => html`<bk-chart-line heading="Daily requests" description="Select an entry of the legend to show or hide its series" x="date" x-label="Date" toggleable
    .data=${traffic} .series=${[{ key: "web", label: "Web" }, { key: "app", label: "App" }, { key: "api", label: "API", hidden: true }]}></bk-chart-line>`,
};

/** German locale: dates, numbers and built-in texts follow `lang`. */
export const Localized: Story = {
  render: () => html`<div lang="de">
    <bk-chart-line heading="Anfragen pro Tag" x="date" x-label="Datum" .data=${traffic} .series=${[{ key: "web", label: "Web" }, { key: "app", label: "App" }]}></bk-chart-line>
  </div>`,
};
