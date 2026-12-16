import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-time.js";
import "./bk-stack.js";
import "./bk-table.js";

type Args = { datetime: string; dateStyle?: string; timeStyle?: string; timeZone?: string; zoned: boolean; lang: string };

const WINTER = "2026-12-16T12:48:08Z";
const SUMMER = "2026-07-16T12:48:08Z";
const STYLES = [undefined, "short", "medium", "long", "full"];

const meta = {
  title: "Format/Time",
  component: "bk-time",
  args: { datetime: WINTER, zoned: false, lang: "en-GB" },
  argTypes: {
    datetime: { control: "text" },
    dateStyle: { control: "select", options: STYLES },
    timeStyle: { control: "select", options: STYLES },
    timeZone: { control: "select", options: [undefined, "UTC", "Europe/Berlin", "America/New_York", "Asia/Tokyo"] },
    lang: { control: "inline-radio", options: ["en", "en-GB", "de", "fr", "ja"], description: "Story only: lang of the wrapper" },
  },
  render: (a) => html`<span lang=${a.lang} class="demo-text">
    <bk-time datetime=${a.datetime} date-style=${ifDefined(a.dateStyle)} time-style=${ifDefined(a.timeStyle)} time-zone=${ifDefined(a.timeZone)} ?zoned=${a.zoned}></bk-time></span>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `date-style` alone shows the date, `time-style` alone the time. `time-style="medium"` has the seconds. */
export const Formats: Story = {
  render: () => html`<table class="demo-table" lang="en-GB">
    <thead><tr><th scope="col">Attributes</th><th scope="col">Text</th></tr></thead>
    <tbody>
      <tr><td><code>(none)</code></td><td><bk-time datetime=${WINTER}></bk-time></td></tr>
      <tr><td><code>date-style="short"</code></td><td><bk-time datetime=${WINTER} date-style="short"></bk-time></td></tr>
      <tr><td><code>date-style="medium"</code></td><td><bk-time datetime=${WINTER} date-style="medium"></bk-time></td></tr>
      <tr><td><code>date-style="full"</code></td><td><bk-time datetime=${WINTER} date-style="full"></bk-time></td></tr>
      <tr><td><code>time-style="short"</code></td><td><bk-time datetime=${WINTER} time-style="short"></bk-time></td></tr>
      <tr><td><code>time-style="medium"</code></td><td><bk-time datetime=${WINTER} time-style="medium"></bk-time></td></tr>
      <tr><td><code>date-style="long" time-style="medium"</code></td><td><bk-time datetime=${WINTER} date-style="long" time-style="medium"></bk-time></td></tr>
      <tr><td><code>zoned</code></td><td><bk-time datetime=${WINTER} zoned></bk-time></td></tr>
      <tr><td><code>time-style="medium" zoned</code></td><td><bk-time datetime=${WINTER} time-style="medium" zoned></bk-time></td></tr>
    </tbody>
  </table>`,
};

/** `time-zone` writes the time in an IANA zone, `zoned` adds its name. The name follows daylight saving time. */
export const TimeZones: Story = {
  name: "Time zones",
  render: () => html`<table class="demo-table" lang="en-GB">
    <thead><tr><th scope="col">Zone</th><th scope="col">Winter</th><th scope="col">Summer</th></tr></thead>
    <tbody>${[undefined, "UTC", "Europe/Berlin", "America/New_York", "Asia/Tokyo"].map((zone) => html`<tr>
      <td>${zone ?? "Browser"}</td>
      <td><bk-time datetime=${WINTER} time-zone=${ifDefined(zone)} zoned></bk-time></td>
      <td><bk-time datetime=${SUMMER} time-zone=${ifDefined(zone)} zoned></bk-time></td>
    </tr>`)}</tbody>
  </table>`,
};

/** A value without a time is a calendar day: the same day in every zone. */
export const CalendarDay: Story = {
  name: "Calendar day",
  render: () => html`<bk-stack class="demo-text" lang="en-GB">
    <span>New York: <bk-time datetime="2026-12-16" time-zone="America/New_York"></bk-time></span>
    <span>Tokyo: <bk-time datetime="2026-12-16" time-zone="Asia/Tokyo"></bk-time></span>
  </bk-stack>`,
};

/** The default slot shows for a missing or invalid date. A server writes its own text there. */
export const Fallback: Story = {
  render: () => html`<bk-stack class="demo-text">
    <span>Last login: <bk-time>never</bk-time></span>
    <span>Last backup: <bk-time datetime="not a date">unknown</bk-time></span>
  </bk-stack>`,
};

/** In a table, `data-overflow="nowrap"` on the cell keeps the time on one line. */
export const InATable: Story = {
  name: "In a table",
  parameters: { width: "lg" },
  render: () => html`<bk-table lang="en-GB"><table>
    <thead><tr><th scope="col">Report</th><th scope="col">Created</th></tr></thead>
    <tbody>
      <tr><td>Visits by country</td><td data-overflow="nowrap"><bk-time datetime=${WINTER}></bk-time></td></tr>
      <tr><td>Visits by device</td><td data-overflow="nowrap"><bk-time datetime=${SUMMER}></bk-time></td></tr>
    </tbody>
  </table></bk-table>`,
};

/** The text, the order and the name of the zone follow the closest `lang`. */
export const Localized: Story = {
  render: () => html`<bk-stack class="demo-text">${["en", "en-GB", "de", "fr", "ja", "zh", "ar"].map((lang) => html`
    <span>${lang}: <bk-time lang=${lang} datetime=${WINTER} time-zone="Europe/Berlin" zoned></bk-time></span>`)}</bk-stack>`,
};
