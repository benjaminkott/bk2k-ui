import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-text.js";
import "./bk-cluster.js";
import "./bk-stack.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-status-dot.js";

type Args = { variant: string; tone: string; muted: boolean; faint: boolean; mono: boolean; tabular: boolean; truncate: boolean; ellipsis: string; lines: number; text: string };

const variants = ["display", "h1", "h2", "h3", "page", "lead", "body", "small", "caption", "eyebrow"];
const tones = ["neutral", "accent", "info", "success", "warning", "danger", "attention"];

const meta = {
  title: "Display/Text",
  component: "bk-text",
  parameters: { width: "xs" },
  args: { variant: "body", tone: "neutral", muted: false, faint: false, mono: false, tabular: false, truncate: true, ellipsis: "end", lines: 0, text: "The quick brown fox jumps over the lazy dog, and then it does that again to fill a second line of text." },
  argTypes: { ellipsis: { control: "inline-radio", options: ["end", "start"] }, variant: { control: "select", options: variants }, tone: { control: "inline-radio", options: tones } },
  render: (a) => html`<bk-text variant=${a.variant} tone=${a.tone} ?muted=${a.muted} ?faint=${a.faint} ?mono=${a.mono} ?tabular=${a.tabular} ?truncate=${a.truncate} ellipsis=${a.ellipsis} .lines=${a.lines || undefined}>${a.text}</bk-text>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** One register per line. */
export const Variants: Story = {
  render: () => html`<bk-stack>${variants.map((v) => html`<bk-text variant=${v} truncate>${v}: The quick brown fox</bk-text>`)}</bk-stack>`,
};

export const Tones: Story = {
  render: () => html`<bk-stack>${tones.map((t) => html`<bk-text tone=${t}>${t}</bk-text>`)}<bk-text muted>muted</bk-text><bk-text faint>faint</bk-text><bk-text mono>mono 0123456789</bk-text></bk-stack>`,
};

/** `tabular` gives every digit the same width: the numbers line up in a column. */
export const Tabular: Story = {
  render: () => html`<bk-cluster align="start">
    ${[false, true].map((t) => html`<bk-stack>
      <bk-text variant="caption">${t ? "tabular" : "default"}</bk-text>
      ${["1,111.11", "8,808.80", "4,170.07"].map((n) => html`<bk-text ?tabular=${t}>${n} €</bk-text>`)}
    </bk-stack>`)}
  </bk-cluster>`,
};

/** `shimmer`: a light band sweeps along the text in its own colour, for work in progress. With reduced motion it stands still. */
export const Shimmer: Story = {
  render: () => html`<bk-stack>
    <bk-text tone="info" shimmer><bk-icon slot="start" name="neurology"></bk-icon>Percolating…</bk-text>
    <bk-text muted shimmer>Compacting the conversation…</bk-text>
  </bk-stack>`,
};

/** `truncate` keeps one line, `lines` a number of lines. */
export const Clamp: Story = {
  render: (a) => html`<bk-stack><bk-text truncate>${a.text} ${a.text}</bk-text><bk-text lines="2">${a.text} ${a.text} ${a.text}</bk-text></bk-stack>`,
};

/** `verbatim` keeps the line breaks and spaces of a text as a person typed it; a long word still breaks. `nowrap` keeps a short label on one line and does not cut it. */
export const Verbatim: Story = {
  parameters: { width: "xs" },
  render: () => html`<bk-stack>
    <bk-text verbatim>${"Please check three things:\n  1. the build\n  2. the tests\n\nThen open https://example.com/a/very/long/address/that/does/not/fit/into/one/line"}</bk-text>
    <bk-text muted>Last reply · <bk-text variant="inherit" nowrap>2 shells running</bk-text></bk-text>
  </bk-stack>`,
};

/** A `bk-icon`, `bk-spinner` or `bk-status-dot` in the `start` slot leads the text: on the text's middle, with a small gap, in the text colour. It works in every register and with `truncate`. */
export const WithIcon: Story = {
  name: "With icon",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-text variant="eyebrow" tone="accent"><bk-icon slot="start" name="star"></bk-icon>New in this release</bk-text>
    <bk-text variant="small" muted><bk-spinner slot="start"></bk-spinner>Syncing your files…</bk-text>
    <bk-text variant="small" tone="warning"><bk-icon slot="start" name="warning"></bk-icon>The server answers slowly, trying again</bk-text>
    <bk-text variant="small" strong tone="warning"><bk-status-dot slot="start" tone="warning"></bk-status-dot>Needs you</bk-text>
    <bk-text variant="caption"><bk-icon slot="start" name="download"></bk-icon>1,204 downloads</bk-text>
    <bk-text truncate><bk-icon slot="start" name="person"></bk-icon>A long line that does not fit and ends with an ellipsis after the icon</bk-text>
  </bk-stack>`,
};
