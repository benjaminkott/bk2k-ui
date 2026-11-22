import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { formatCompactNumber, formatDuration, formatRelative } from "../format.js";
import "./bk-relative-time.js";
import "./bk-stack.js";

type Args = { offset: number; format: string; numeric: string; lang: string };

const MIN = 60_000;
const at = (ms: number) => new Date(Date.now() + ms).toISOString();

const meta = {
  title: "Display/Relative Time",
  component: "bk-relative-time",
  args: { offset: -3 * MIN, format: "relative", numeric: "auto", lang: "en" },
  argTypes: {
    offset: { control: { type: "number", step: 60_000 }, description: "Story only: ms from now" },
    format: { control: "inline-radio", options: ["relative", "duration", "datetime"] },
    numeric: { control: "inline-radio", options: ["auto", "always"] },
    lang: { control: "inline-radio", options: ["en", "de", "fr", "ja"], description: "Story only: lang of the wrapper" },
  },
  render: (a) => html`<span lang=${a.lang} class="demo-text">
    <bk-relative-time datetime=${at(a.offset)} format=${a.format} numeric=${a.numeric}></bk-relative-time></span>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

const offsets: [string, number][] = [
  ["10 seconds ago", -10_000], ["3 minutes ago", -3 * MIN], ["2 hours ago", -120 * MIN], ["yesterday", -26 * 60 * MIN],
  ["last week", -8 * 1440 * MIN], ["in 5 minutes", 5 * MIN], ["tomorrow", 25 * 60 * MIN], ["in 3 months", 92 * 1440 * MIN],
];

/** Hover a value for the absolute date. Every row updates itself, from one shared timer. */
export const Range: Story = {
  render: () => html`<table class="demo-table">
    <thead><tr><th scope="col" align="start">English</th><th scope="col" align="start">Deutsch</th><th scope="col" align="start">numeric="always"</th></tr></thead>
    <tbody>${offsets.map(([, ms]) => html`<tr>
      <td><bk-relative-time datetime=${at(ms)}></bk-relative-time></td>
      <td lang="de"><bk-relative-time datetime=${at(ms)}></bk-relative-time></td>
      <td><bk-relative-time datetime=${at(ms)} numeric="always"></bk-relative-time></td>
    </tr>`)}</tbody>
  </table>`,
};

/** `format="duration"` ticks every second: a running job. */
export const Duration: Story = {
  render: () => html`<bk-stack class="demo-text">
    <span>Running for <bk-relative-time datetime=${at(-(4 * MIN + 12_000))} format="duration"></bk-relative-time></span>
    <span lang="de">Läuft seit <bk-relative-time datetime=${at(-(135 * MIN))} format="duration"></bk-relative-time></span>
    <span>Absolute: <bk-relative-time datetime=${at(-(135 * MIN))} format="datetime"></bk-relative-time></span>
  </bk-stack>`,
};

/** The pure helpers from src/format.ts, for places that aren't elements (tables, charts, aria text). */
export const Helpers: Story = {
  render: () => {
    const rows: [string, string, string][] = [
      ["formatRelative(-3 min)", formatRelative(Date.now() - 3 * MIN, { locale: "en" }), formatRelative(Date.now() - 3 * MIN, { locale: "de" })],
      ["formatDuration(2 h 15 min)", formatDuration(135 * MIN, { locale: "en" }), formatDuration(135 * MIN, { locale: "de" })],
      ["formatDuration(…, narrow)", formatDuration(135 * MIN, { locale: "en", style: "narrow" }), formatDuration(135 * MIN, { locale: "de", style: "narrow" })],
      ["formatCompactNumber(12 400)", formatCompactNumber(12_400, { locale: "en" }), formatCompactNumber(12_400, { locale: "de" })],
      ["formatCompactNumber(3.2 M)", formatCompactNumber(3_200_000, { locale: "en" }), formatCompactNumber(3_200_000, { locale: "de" })],
    ];
    return html`<table class="demo-table">
      <thead><tr><th scope="col" align="start">call</th><th scope="col" align="start">en</th><th scope="col" align="start">de</th></tr></thead>
      <tbody>${rows.map(([c, en, de]) => html`<tr><td><code>${c}</code></td><td>${en}</td><td lang="de">${de}</td></tr>`)}</tbody>
    </table>`;
  },
};
