import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { formatBytes, formatCompactNumber, formatDateRange, formatDateTime, formatDuration, formatNumber, formatRelative, formatTimecode, toDateTimeLocal } from "../format.js";
import "../components/bk-stack.js";
import "../components/bk-table.js";

const meta = {
  title: "Format/Functions",
  parameters: {
    docs: {
      description: {
        component: `\`@bk2k/ui/format.js\` contains the formatting of the library as functions, for texts that are not elements: a table that
code renders, a chart, an ARIA label. Each function uses \`Intl\`, keeps its formatters, and takes the \`locale\` in its options (default
\`<html lang>\`).

In HTML, use the elements of this group: \`bk-number\`, \`bk-time\`, \`bk-time-relative\` and \`bk-time-countdown\`.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

const MIN = 60_000;
const AT = "2026-12-16T12:48:08Z";
const zone = "Europe/Berlin";

const groups: [string, [string, (locale: string) => string][]][] = [
  ["Date and time", [
    ["formatDateTime(date)", (locale) => formatDateTime(AT, { locale })],
    ["formatDateTime(date, { dateStyle: \"long\" })", (locale) => formatDateTime(AT, { locale, dateStyle: "long" })],
    ["formatDateTime(date, { timeStyle: \"medium\", timeZone, timeZoneName: \"short\" })", (locale) => formatDateTime(AT, { locale, timeStyle: "medium", timeZone: zone, timeZoneName: "short" })],
    ["formatDateRange(start, end, { dateStyle: \"long\" })", (locale) => formatDateRange("2026-12-16", "2026-12-18", { locale, dateStyle: "long" })],
    ["formatRelative(date)", (locale) => formatRelative(Date.now() - 3 * MIN, { locale })],
    ["toDateTimeLocal(date, { timeZone })", () => toDateTimeLocal(AT, { timeZone: zone })],
  ]],
  ["Duration", [
    ["formatDuration(ms)", (locale) => formatDuration(135 * MIN, { locale })],
    ["formatDuration(ms, { style: \"narrow\" })", (locale) => formatDuration(135 * MIN, { locale, style: "narrow" })],
    ["formatDuration(ms, { style: \"digital\" })", (locale) => formatDuration(135 * MIN, { locale, style: "digital" })],
    ["formatTimecode(65.2)", (locale) => formatTimecode(65.2, { locale })],
    ["formatTimecode(1962, { rate: 30 })", (locale) => formatTimecode(1962, { locale, rate: 30 })],
  ]],
  ["Number and size", [
    ["formatNumber(12400)", (locale) => formatNumber(12400, { locale })],
    ["formatNumber(0.46, { style: \"percent\" })", (locale) => formatNumber(0.46, { locale, style: "percent" })],
    ["formatNumber(19.9, { style: \"currency\", currency: \"EUR\" })", (locale) => formatNumber(19.9, { locale, style: "currency", currency: "EUR" })],
    ["formatCompactNumber(12400)", (locale) => formatCompactNumber(12400, { locale })],
    ["formatCompactNumber(3200000)", (locale) => formatCompactNumber(3200000, { locale })],
    ["formatBytes(1500000)", (locale) => formatBytes(1500000, { locale })],
  ]],
];

/** Each function with its text in English and in German. */
export const Functions: Story = {
  render: () => html`<bk-stack>${groups.map(([name, rows]) => html`<bk-table><table>
    <caption>${name}</caption>
    <thead><tr><th scope="col">Call</th><th scope="col">English</th><th scope="col">Deutsch</th></tr></thead>
    <tbody>${rows.map(([call, text]) => html`<tr><td><code>${call}</code></td><td>${text("en")}</td><td lang="de">${text("de")}</td></tr>`)}</tbody>
  </table></bk-table>`)}</bk-stack>`,
};
