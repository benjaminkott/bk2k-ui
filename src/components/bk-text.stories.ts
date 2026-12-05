import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-text.js";
import "./bk-cluster.js";
import "./bk-stack.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-status-dot.js";

type Args = { variant: string; tone: string; muted: boolean; faint: boolean; mono: boolean; tabular: boolean; overflow: string; ellipsis: string; lines: number; text: string };

const variants = ["display", "h1", "h2", "h3", "page", "lead", "body", "small", "caption", "eyebrow"];
const tones = ["neutral", "accent", "info", "success", "warning", "danger", "attention"];

const meta = {
  title: "Display/Text",
  component: "bk-text",
  parameters: { width: "xs" },
  args: { variant: "body", tone: "neutral", muted: false, faint: false, mono: false, tabular: false, overflow: "lines", ellipsis: "end", lines: 2, text: "The quick brown fox jumps over the lazy dog, and then it does that again to fill a second line of text." },
  argTypes: { overflow: { control: "select", options: ["none", "ellipsis", "lines", "nowrap", "pre"] }, ellipsis: { control: false }, lines: { control: { type: "number", min: 1, max: 6 } }, variant: { control: "select", options: variants }, tone: { control: "inline-radio", options: tones } },
  render: (a) => html`<bk-text variant=${a.variant} tone=${a.tone} ?muted=${a.muted} ?faint=${a.faint} ?mono=${a.mono} ?tabular=${a.tabular} overflow=${ifDefined(a.overflow === "none" ? undefined : a.overflow)} ellipsis=${a.ellipsis} lines=${ifDefined(a.overflow === "lines" ? a.lines : undefined)}>${a.text}</bk-text>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** One register per line. */
export const Variants: Story = {
  render: () => html`<bk-stack>${variants.map((v) => html`<bk-text variant=${v} overflow="ellipsis">${v}: The quick brown fox</bk-text>`)}</bk-stack>`,
};

/** Every tone, then `muted`, `faint` and `mono`. */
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

/** `overflow="ellipsis"` keeps one line, `overflow="lines"` a number of lines (`lines`). */
export const Clamp: Story = {
  render: (a) => html`<bk-stack><bk-text overflow="ellipsis">${a.text} ${a.text}</bk-text><bk-text overflow="ellipsis" ellipsis="start" mono>/home/me/projects/backoffice/web/src/components/order-detail-view.ts</bk-text><bk-text overflow="lines" lines="2">${a.text} ${a.text} ${a.text}</bk-text></bk-stack>`,
};

/** `overflow="pre"` keeps the line breaks and spaces of a text as a person typed it; a long word still breaks. `overflow="nowrap"` keeps a short label on one line and does not cut it. */
export const Verbatim: Story = {
  parameters: { width: "xs" },
  render: () => html`<bk-stack>
    <bk-text overflow="pre">${"Check three things:\n  1. the build\n  2. the tests\n\nThen open https://example.com/a/very/long/address/that/does/not/fit/into/one/line"}</bk-text>
    <bk-text muted>Last reply · <bk-text variant="inherit" overflow="nowrap">2 shells running</bk-text></bk-text>
  </bk-stack>`,
};

/**
 * A `bk-icon`, `bk-spinner` or `bk-status-dot` in the `start` slot leads the text: on the middle of the first line, with a
 * small gap, in the text colour. The icon hangs: a text that wraps keeps its own edge. It works in every register and
 * with `overflow="ellipsis"`.
 */
export const WithIcon: Story = {
  name: "With icon",
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-text variant="eyebrow" tone="accent"><bk-icon slot="start" name="star"></bk-icon>New in this release</bk-text>
    <bk-text variant="small" muted><bk-spinner slot="start"></bk-spinner>Syncing your files…</bk-text>
    <bk-text variant="small" tone="warning"><bk-icon slot="start" name="warning"></bk-icon>The server answers slowly, trying again</bk-text>
    <bk-text variant="small" strong tone="warning"><bk-status-dot slot="start" tone="warning"></bk-status-dot>Needs you</bk-text>
    <bk-text variant="caption"><bk-icon slot="start" name="download"></bk-icon>1,204 downloads</bk-text>
    <bk-text><bk-icon slot="start" name="info"></bk-icon>A longer note wraps to a second line. The second line starts under the first word, not under the icon.</bk-text>
    <bk-text overflow="ellipsis"><bk-icon slot="start" name="person"></bk-icon>A long line that does not fit and ends with an ellipsis after the icon</bk-text>
  </bk-stack>`,
};

const long = "The export runs in the background and collects every order of the last twelve months, together with its invoices, its refunds and the notes of the support team. You get a message as soon as the file is ready, and the link stays valid for seven days.";

/** `expandable` adds a "Show more" button when the text is cut at `lines`. The button names its state with `aria-expanded`; a short text has no button. */
export const Expandable: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-text overflow="lines" lines="2" expandable>${long}</bk-text>
    <bk-text overflow="lines" lines="2" expandable>A short text has no button.</bk-text>
  </bk-stack>`,
};

/** `highlight` marks the matches of a search in real `<mark>` elements, ignoring case and accents. A list marks several words. */
export const Highlight: Story = {
  render: () => html`<bk-stack>
    <bk-text highlight="inv">Reinvite sent to Alex Rivera</bk-text>
    <bk-text highlight="resume">Résumé of Alex Rivera, résumé.pdf</bk-text>
    <bk-text highlight=${["alex", "export"]}>Alex starts the export of the orders.</bk-text>
    <bk-text highlight="zzz">No match: the text stays as it is.</bk-text>
  </bk-stack>`,
};

/**
 * Type roles: display, heading, body, label and mono each take a font, and display and heading also a style, a transform
 * and font features. An app sets the optional knobs once (`--bk-font-display`, `--bk-style-heading`, `--bk-weight-display`, …).
 * An unset display knob falls back to the heading knob.
 */
export const TypeRoles: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack style="--bk-font-display: Georgia, serif; --bk-weight-display: 400; --bk-style-display: italic; --bk-font-heading: 'Trebuchet MS', sans-serif; --bk-transform-heading: none; --bk-font-label: 'Courier New', monospace">
    <bk-text variant="eyebrow">Eyebrow, the label role</bk-text>
    <bk-text variant="display">Display</bk-text>
    <bk-text variant="h1">Heading one</bk-text>
    <bk-text variant="h2">Heading two</bk-text>
    <bk-text variant="h3">Heading three</bk-text>
    <bk-text>Body text uses the base font of the app.</bk-text>
    <bk-text mono>Mono text: 0123456789</bk-text>
  </bk-stack>`,
};

/** The button of an `expandable` text at rest and with keyboard focus. */
export const States: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-text overflow="lines" lines="2" expandable>${long}</bk-text>
    <bk-text overflow="lines" lines="2" expandable data-state="focus">${long}</bk-text>
  </bk-stack>`,
};
