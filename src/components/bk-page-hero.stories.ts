import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-icon.js";
import "./bk-page-hero.js";
import "./bk-status-dot.js";
import "./bk-text.js";
import { photos } from "../stories/photos.js";

type Args = { heading: string; align: string; text: string; media: boolean; level?: number };

const img = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#6d7cff"/><stop offset="1" stop-color="#c86dff"/></linearGradient></defs><rect width="640" height="440" rx="24" fill="url(#g)"/><rect x="48" y="48" width="544" height="56" rx="12" fill="#fff" fill-opacity=".35"/><rect x="48" y="136" width="256" height="256" rx="16" fill="#fff" fill-opacity=".25"/><rect x="336" y="136" width="256" height="256" rx="16" fill="#fff" fill-opacity=".25"/></svg>`);

const meta = {
  title: "Page/Hero",
  component: "bk-page-hero",
  args: {
    heading: "Parametric models, configured visually.", align: "center", media: false,
    text: "Tweak parameters, preview live and export print-ready packages in seconds. No CAD experience needed.",
  },
  argTypes: {
    align: { control: "inline-radio", options: ["center", "start"] },
    level: { control: false },
  },
  render: (a) => html`<bk-page-hero heading=${a.heading} align=${a.align}>
    <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Release 4.0 · November 2026</bk-text>
    ${a.text}
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#">Browse models</bk-button>
    <bk-button slot="actions" size="lg" href="#">Learn more</bk-button>
    ${a.media ? html`<img slot="media" src=${img} alt="Preview of the model editor" />` : nothing}
  </bk-page-hero>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `align="start"`: the text at the start, the media beside it. On a narrow screen the media goes below. */
export const WithMedia: Story = {
  name: "With media",
  args: { align: "start", media: true, heading: "Your agents, one workspace." },
};

/** The `proof` slot: small proof points under the actions, each a short text with a small icon. They follow the alignment of the hero. */
export const Proof: Story = {
  argTypes: { media: { control: false } },
  render: (a) => html`<bk-page-hero heading=${a.heading} align=${a.align}>
    ${a.text}
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#">Start for free</bk-button>
    <bk-button slot="actions" size="lg" href="#">See the templates</bk-button>
    <span slot="proof"><bk-icon name="check" size="sm"></bk-icon>No credit card</span>
    <span slot="proof"><bk-icon name="group" size="sm"></bk-icon>Free for teams of five</span>
    <span slot="proof"><bk-icon name="lock" size="sm"></bk-icon>Hosted in the EU</span>
  </bk-page-hero>`,
};

/** The background is a token: an app puts its glow there. The `heading` slot takes inline markup, such as a line break. */
export const Glow: Story = {
  render: () => html`<bk-page-hero style="--bk-page-hero-bg: radial-gradient(ellipse 50% 70% at 30% 30%, oklch(from var(--bk-info-solid) l c h / 0.16), transparent 70%), radial-gradient(ellipse 45% 60% at 72% 50%, oklch(from var(--bk-success-solid) l c h / 0.12), transparent 70%)">
    <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Guide · 5 min read</bk-text>
    <span slot="heading">Run your CMS<br />in your browser.</span>
    No server, no install: the whole CMS starts in a tab and keeps your changes.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg">Start</bk-button>
  </bk-page-hero>`,
};

/**
 * The `background` slot puts a photo behind the band. The scrim (`--bk-page-hero-scrim`) darkens it, and the hero is a
 * dark scope: the text and the buttons use the colours of the dark theme, in both themes.
 * `--bk-page-hero-min-height` gives the band its height.
 */
export const Background: Story = {
  render: (a) => html`<bk-page-hero heading="A stone house at the edge of the sea." align=${a.align} style="--bk-page-hero-min-height: 32rem">
    <img slot="background" src=${photos.coast.src} alt="" />
    <bk-text slot="eyebrow" variant="eyebrow">Open all year</bk-text>
    Nine rooms, a long table and a sauna on the cliff.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#">Book a stay</bk-button>
    <bk-button slot="actions" variant="outline" size="lg" href="#">See the rooms</bk-button>
  </bk-page-hero>`,
  argTypes: { media: { control: false }, heading: { control: false }, text: { control: false } },
};

/** The rule under a centred heading fades from the centre to both ends (`--bk-heading-rule-end: transparent`). */
export const HeadingRule: Story = {
  name: "Heading rule",
  render: () => html`<bk-page-hero heading="One base that grows with you" align="center" style="--bk-heading-rule: 3px; --bk-heading-rule-end: transparent">Measured. Shared. Accessible.</bk-page-hero>`,
};

/** Only a heading and a lead text. */
export const Minimal: Story = {
  render: () => html`<bk-page-hero heading="Welcome back" align="start">Pick up where you left off.</bk-page-hero>`,
};
