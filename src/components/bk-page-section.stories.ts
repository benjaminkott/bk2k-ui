import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-card.js";
import "./bk-grid.js";
import "./bk-link.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-nav-toc.js";
import "./bk-prose.js";
import "./bk-page-section.js";
import "./bk-stack.js";
import "./bk-tabs-item.js";
import "./bk-tabs.js";
import "./bk-text.js";

type Args = { width: string; layer: string; band: string; variant?: string; sticky: boolean; heading: string; description: string; level: number };

const meta = {
  title: "Page/Section",
  component: "bk-page-section",
  args: { width: "default", layer: "sunken", band: "", sticky: false, heading: "Everything between a push and production.", description: "One pipeline for the whole way.", level: 2 },
  argTypes: {
    width: { control: "inline-radio", options: ["narrow", "default", "wide", "full"] },
    layer: { control: "inline-radio", options: ["", "base", "sunken", "raised"] },
    level: { control: "inline-radio", options: [1, 2] },
    band: { control: "inline-radio", options: ["", "ink", "canvas", "accent", "accent-2", "accent-3"] },
    // variant only acts with a band: the Bands story shows it.
    variant: { control: false },
  },
  render: (a) => html`<bk-page-section width=${a.width} layer=${a.layer || ""} band=${a.band || nothing} ?sticky=${a.sticky} heading=${a.heading} description=${a.description} level=${a.level}>
    <div class="demo-box">Content in the ${a.width} width</div></bk-page-section>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** Sections one after another, each with its own width; the same width lines up on every page. */
export const Widths: Story = {
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false } },
  render: () => html`${["narrow", "default", "wide", "full"].map((w, i) => html`<bk-page-section width=${w} layer=${i % 2 ? "sunken" : ""}>
    <div class="demo-box">${w}</div></bk-page-section>`)}`,
};

/**
 * The head of a section: an eyebrow, the heading and a lead text keep a readable line, the actions stand at the end of
 * the row. The content follows in the section's width. A section without these has no head.
 */
export const Head: Story = {
  name: "With a head",
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false } },
  render: () => html`<bk-page-section heading="Everything between a push and production." description="One pipeline for the whole way. You keep the tools you have.">
      <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Step 1 of 3</bk-text>
      <bk-link slot="actions" href="#">All features</bk-link>
      <bk-grid min="220px">${["Previews", "Rollbacks", "Secrets"].map((name) => html`<bk-card heading=${name} level="3"><bk-text muted>One part of the pipeline.</bk-text></bk-card>`)}</bk-grid>
    </bk-page-section>
    <bk-page-section layer="sunken" heading="Built for the day it matters.">
      <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Q3 2026</bk-text>
      <div class="demo-box">Content</div>
    </bk-page-section>`,
};

/**
 * The rule under the heading, a knob of the app: `--bk-heading-rule` sets its thickness and `-length` its length. `-start`, `-mid` and `-end` set a fade,
 * `-dash` cuts it into dashes or dots, and `-track` draws a hairline across the heading under it.
 */
export const HeadingRule: Story = {
  name: "Heading rule",
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false } },
  render: () => html`
    <bk-page-section heading="A solid rule" style="--bk-heading-rule: 3px"><div class="demo-box">--bk-heading-rule: 3px</div></bk-page-section>
    <bk-page-section heading="A rule that fades out" style="--bk-heading-rule: 3px; --bk-heading-rule-end: transparent"><div class="demo-box">--bk-heading-rule-end: transparent</div></bk-page-section>
    <bk-page-section heading="A rule that fades in" style="--bk-heading-rule: 3px; --bk-heading-rule-start: transparent; --bk-heading-rule-end: var(--bk-accent-solid)"><div class="demo-box">--bk-heading-rule-start: transparent</div></bk-page-section>
    <bk-page-section heading="A rule that fades to both ends" style="--bk-heading-rule: 3px; --bk-heading-rule-start: transparent; --bk-heading-rule-mid: var(--bk-accent-solid); --bk-heading-rule-end: transparent"><div class="demo-box">--bk-heading-rule-mid: var(--bk-accent-solid)</div></bk-page-section>
    <bk-page-section heading="A dashed rule" style="--bk-heading-rule: 3px; --bk-heading-rule-dash: 12px"><div class="demo-box">--bk-heading-rule-dash: 12px</div></bk-page-section>
    <bk-page-section heading="A dotted rule" style="--bk-heading-rule: 4px; --bk-heading-rule-dash: 4px; --bk-heading-rule-length: 64px"><div class="demo-box">--bk-heading-rule-dash: 4px (the thickness)</div></bk-page-section>
    <bk-page-section heading="A rule as wide as the heading" style="--bk-heading-rule: 3px; --bk-heading-rule-length: 100%"><div class="demo-box">--bk-heading-rule-length: 100%</div></bk-page-section>
    <bk-page-section heading="A rule on a track" style="--bk-heading-rule: 3px; --bk-heading-rule-track: var(--bk-line)"><div class="demo-box">--bk-heading-rule-track: var(--bk-line)</div></bk-page-section>`,
};

/** `band`: a band in a colour of the palette. The section is a scope: text, cards and buttons in it take colours that read on it, in both themes. `variant="soft"` gives a pale tint. Here with the default colours; with a palette (applyPalette) each band shows one of its colours. */
export const Bands: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false } },
  render: () => html`${([["ink", "solid"], ["accent", "solid"], ["accent", "soft"], ["ink", "soft"], ["canvas", "solid"]] as const).map(([band, variant]) => html`<bk-page-section band=${band} variant=${variant}
      heading=${`band="${band}"${variant === "soft" ? ' variant="soft"' : ""}`} description="Text, a card and buttons in the band.">
      <bk-button slot="actions" variant="solid" tone="accent">Primary</bk-button>
      <bk-button slot="actions" variant="outline">Secondary</bk-button>
      <bk-card heading="A card in the band" level="3"><bk-text muted>The card takes the surface of the band's scope.</bk-text></bk-card>
    </bk-page-section>`)}`,
};

/** The `breadcrumbs` slot: the trail sits in the page width with the same space above it, whatever the width and padding of the section, so it has the same place on every page. */
export const Breadcrumbs: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false } },
  render: () => html`<bk-page-section width="narrow" heading="An article in the narrow width">
      <bk-breadcrumbs slot="breadcrumbs"><a href="#">Journal</a><a href="#">Workshop</a><span>One tree, one table</span></bk-breadcrumbs>
      <bk-text>The trail starts at the edge of the page width, not at the edge of the narrow text.</bk-text>
    </bk-page-section>`,
};

/** `sticky`: the band of tabs stays at the top while the page scrolls under it. In the app shell it stays right below the header. Tabs fill the band: no space above and below, no line of their own. Scroll the story to see it. */
export const Sticky: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false } },
  render: () => html`<bk-page-section layer="sunken"><bk-text variant="page" level="1">Parametric drawer box</bk-text></bk-page-section>
    <bk-page-section sticky style="--bk-page-section-padding-block: 0">
      <bk-tabs label="Model" value="overview" style="--bk-tabs-border: transparent">${["Overview", "Parameters", "Versions", "Comments"].map((t) => html`<bk-tabs-item value=${t.toLowerCase()} href="#${t.toLowerCase()}">${t}</bk-tabs-item>`)}</bk-tabs>
    </bk-page-section>
    <bk-page-section><bk-prose>${Array.from({ length: 12 }, (_, i) => html`<h2>Part ${i + 1}</h2>
      <p>Each part of the page scrolls under the band of tabs. The band keeps its place at the top.</p>`)}</bk-prose></bk-page-section>`,
};

/** An `aside` stands beside the content and stays in view while the text scrolls: here the parts of an article. The text keeps the narrow width. Where both do not fit, the aside goes above the text. Scroll the story to see it. */
export const Aside: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false } },
  render: () => html`<bk-page-section width="narrow">
    <bk-nav-toc slot="aside" for="aside-text" label="In this article"></bk-nav-toc>
    <bk-prose id="aside-text">${["The yard", "Drying", "Cutting", "Joining", "Finishing", "Delivery"].map((h) => html`<h2>${h}</h2>
      <p>Each part of the article scrolls past the aside. The aside keeps its place, and the part in view is marked in it.</p>
      <p>A second paragraph gives the part some length, so that the page can scroll and the marked entry moves on.</p>`)}</bk-prose>
  </bk-page-section>`,
};
