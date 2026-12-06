import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-accordion.js";
import "./bk-accordion-item.js";
import "./bk-alert.js";
import "./bk-card.js";
import "./bk-grid.js";
import "./bk-lines.js";
import "./bk-link.js";
import "./bk-breadcrumbs.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-nav-toc.js";
import "./bk-prose.js";
import "./bk-page-hero.js";
import "./bk-page-section.js";
import "./bk-stack.js";
import "./bk-stat.js";
import "./bk-stat-group.js";
import "./bk-testimonial.js";
import "./bk-avatar.js";
import "./bk-tabs-item.js";
import "./bk-tabs.js";
import "./bk-text.js";

type Args = { align?: string; layout?: string; width: string; size: string; layer: string; band: string; variant?: string; asidePosition?: string; sticky: boolean; divider?: boolean; heading: string; description: string; level: number };

const meta = {
  title: "Page/Section",
  component: "bk-page-section",
  args: { width: "default", size: "md", layer: "sunken", band: "", sticky: false, heading: "Everything between a push and production.", description: "One pipeline for the whole way.", level: 2 },
  argTypes: {
    width: { control: "inline-radio", options: ["narrow", "default", "wide", "prose", "full"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // align acts in the Centred story.
    align: { control: false },
    // layout acts in the Split story.
    layout: { control: false },
    layer: { control: "inline-radio", options: ["", "base", "sunken", "raised"] },
    level: { control: "inline-radio", options: [1, 2] },
    band: { control: "inline-radio", options: ["", "ink", "canvas", "accent", "accent-2", "accent-3"] },
    // variant only acts with a band: the Bands story shows it.
    variant: { control: false },
    // aside-position only acts with an aside: the AsideAtTheEnd story shows it.
    asidePosition: { control: false },
    // divider acts in the Divider story.
    divider: { control: false },
  },
  render: (a) => html`<bk-page-section width=${a.width} size=${a.size} layer=${a.layer || ""} band=${a.band || nothing} ?sticky=${a.sticky} heading=${a.heading} description=${a.description} level=${a.level}>
    <div class="demo-box">Content in the ${a.width} width</div></bk-page-section>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/**
 * `size` sets the space above and below the content. `sm` is a short band: a legal row, a row of logos, results under a filter bar.
 * `md` is the section space. `lg` is a larger band. The knob `--bk-section-scale` scales the section space of a site.
 */
export const Sizes: Story = {
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`${["sm", "md", "lg"].map((size, i) => html`<bk-page-section size=${size} layer=${i % 2 ? "sunken" : ""}>
    <div class="demo-box">size="${size}"</div></bk-page-section>`)}`,
};

/** Sections one after another, each with its own width; the same width lines up on every page. */
export const Widths: Story = {
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`${["narrow", "default", "wide", "full"].map((w, i) => html`<bk-page-section width=${w} layer=${i % 2 ? "sunken" : ""}>
    <div class="demo-box">${w}</div></bk-page-section>`)}`,
};

/**
 * A reading width for a legal page or an article. The head, the notice and the text share one column, as long as a
 * line of `bk-prose`.
 */
export const ReadingWidth: Story = {
  name: "Reading width",
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`<bk-page-section width="prose" level="1" heading="Terms of use">
    <bk-stack>
      <bk-alert tone="info" heading="Last updated">These terms apply from 1 January 2026.</bk-alert>
      <bk-prose>
        <p>These terms describe how you use the service. Read them with care before you create an account. A change to the terms takes effect when the operator publishes the new version on this page.</p>
        <p>The operator keeps the service available at all reasonable times. A short break for maintenance can happen. The operator announces a longer break in advance, as far as this is possible.</p>
        <p>You keep the rights to the content that you add. The operator needs a licence to show this content to the users that you choose. The licence ends when you delete the content.</p>
      </bk-prose>
    </bk-stack>
  </bk-page-section>`,
};

/**
 * The head of a section: an eyebrow, the heading and a lead text keep a readable line, the actions stand at the end of
 * the row. The content follows in the section's width. A section without these has no head.
 */
export const Head: Story = {
  name: "With a head",
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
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
 * `align="center"` centres the band: the head, the text, and every wrapped row of a `bk-cluster`. Use it for a row of
 * category links or buttons below a hero, or an introduction under a centred heading. A `bk-stat` centres its value,
 * label and change, and a `bk-testimonial` centres its mark, quote and person: a band of proof.
 */
export const Centred: Story = {
  name: "Centred",
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`<bk-page-section align="center" width="narrow" heading="Find the model you need" description="Browse the categories or start from a template.">
      <bk-stack>
        <bk-text>Every model has a preview, a list of parameters and a print profile.</bk-text>
        <bk-cluster>${["Home", "Garden", "Workshop", "Kitchen", "Office", "Toys", "Travel", "Electronics"].map((n) => html`<bk-button variant="outline">${n}</bk-button>`)}</bk-cluster>
      </bk-stack>
    </bk-page-section>
    <bk-page-section align="center" layer="sunken" heading="Built for the day it matters">
      <bk-stat-group divided min="200px">
        <bk-stat size="lg" order="value-first" label="Uptime in the last twelve months" value="0.9999" value-format='{"style":"percent","maximumFractionDigits":2}'></bk-stat>
        <bk-stat size="lg" order="value-first" label="Deploys each day" value="41000"></bk-stat>
        <bk-stat size="lg" order="value-first" label="Regions" value="18"></bk-stat>
      </bk-stat-group>
    </bk-page-section>
    <bk-page-section align="center" layer="sunken">
      <bk-testimonial size="lg" name="Alex Rivera" byline="Staff engineer, Mossgate">
        The preview for every pull request ended our staging queue.
        <bk-avatar slot="avatar" name="Alex Rivera" decorative></bk-avatar>
      </bk-testimonial>
    </bk-page-section>`,
};

/**
 * `layout="split"`: the head stands in a column at the start, about one third of the width, and the content in the
 * column at the end. Below `--bk-page-section-split-breakpoint` the head goes above the content. Make the canvas narrow to see it.
 */
export const Split: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`<bk-page-section layout="split" heading="Why teams switch" description="Three reasons from the teams that moved their releases to one pipeline.">
      <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Features</bk-text>
      <bk-stack>${[
        ["One pipeline", "Build, test and release run in one place. You see each step of a change, from the push to production."],
        ["Safe rollbacks", "Each release keeps its build. You go back to the last good version with one click, without a new build."],
        ["Previews for each change", "Each change gets a preview with its own address. Reviewers open it and comment on the result."],
      ].map(([title, text]) => html`<bk-lines><bk-text strong>${title}</bk-text><bk-text muted>${text}</bk-text></bk-lines>`)}</bk-stack>
    </bk-page-section>
    <bk-page-section layout="split" layer="sunken" heading="Questions" description="Answers to the questions that teams ask first.">
      <bk-link slot="actions" href="#">All questions</bk-link>
      <bk-accordion>
        <bk-accordion-item heading="Can I keep my tools?" open>Yes. The pipeline calls the tools that you have, and you add them one by one.</bk-accordion-item>
        <bk-accordion-item heading="How long does a move take?">Most teams move their first service in one day.</bk-accordion-item>
        <bk-accordion-item heading="Who sees the previews?">Only the people of your team, and the guests that you invite.</bk-accordion-item>
      </bk-accordion>
    </bk-page-section>`,
};

/**
 * The rule under the heading, a knob of the app: `--bk-heading-rule` sets its thickness and `-length` its length. `-start`, `-mid` and `-end` set a fade,
 * `-dash` cuts it into dashes or dots, and `-track` draws a hairline across the heading under it.
 */
export const HeadingRule: Story = {
  name: "Heading rule",
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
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
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`${([["ink", "solid"], ["accent", "solid"], ["accent", "soft"], ["ink", "soft"], ["canvas", "solid"]] as const).map(([band, variant]) => html`<bk-page-section band=${band} variant=${variant}
      heading=${`band="${band}"${variant === "soft" ? ' variant="soft"' : ""}`} description="Text, a card and buttons in the band.">
      <bk-button slot="actions" variant="solid" tone="accent">Primary</bk-button>
      <bk-button slot="actions" variant="outline">Secondary</bk-button>
      <bk-card heading="A card in the band" level="3"><bk-text muted>The card takes the surface of the band's scope.</bk-text></bk-card>
    </bk-page-section>`)}`,
};

/**
 * `--bk-page-section-backdrop` puts background layers over the band. The app draws them with the colours
 * `--bk-backdrop-line`, `--bk-backdrop-tint` and `--bk-backdrop-veil`, which follow the theme and the scope of the band.
 * Each section shows one recipe: copy the value of its `--bk-page-section-backdrop`.
 */
export const Backdrops: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`
    <bk-page-section heading="Dots" description="--bk-backdrop-line in a radial gradient, one dot in each cell." style="--bk-page-section-backdrop: radial-gradient(circle, var(--bk-backdrop-line) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem">
      <bk-card heading="A card on the band" level="3"><bk-text muted>The card keeps its own surface.</bk-text></bk-card>
    </bk-page-section>
    <bk-page-section heading="Grid" description="--bk-backdrop-line in two linear gradients: the hairlines of the rows and the columns." style="--bk-page-section-backdrop: linear-gradient(var(--bk-backdrop-line) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem, linear-gradient(90deg, var(--bk-backdrop-line) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem">
      <bk-card heading="A card on the band" level="3"><bk-text muted>The card keeps its own surface.</bk-text></bk-card>
    </bk-page-section>
    <bk-page-section heading="Crosses" description="--bk-backdrop-line in two conic gradients: each paints one bar of a small cross on whole pixels, so the cross stays sharp." style="--bk-page-section-backdrop: conic-gradient(from 270deg at 1px 9px, var(--bk-backdrop-line) 25%, transparent 0) 4px 0 / 2rem 2rem, conic-gradient(from 270deg at 9px 1px, var(--bk-backdrop-line) 25%, transparent 0) 0 4px / 2rem 2rem">
      <bk-card heading="A card on the band" level="3"><bk-text muted>The card keeps its own surface.</bk-text></bk-card>
    </bk-page-section>
    <bk-page-section heading="Fade" description="--bk-backdrop-tint at the top edge that fades to the bottom. Reverse the stops for the other way." style="--bk-page-section-backdrop: linear-gradient(var(--bk-backdrop-tint), transparent)">
      <bk-button slot="actions" variant="solid" tone="accent">Primary</bk-button>
    </bk-page-section>
    <bk-page-section heading="Angled tint" description="--bk-backdrop-tint in a linear gradient at 135deg from the top start corner." style="--bk-page-section-backdrop: linear-gradient(135deg, var(--bk-backdrop-tint), transparent 60%)">
      <bk-button slot="actions" variant="solid" tone="accent">Primary</bk-button>
    </bk-page-section>
    <bk-page-section heading="Glow" description="--bk-backdrop-tint in a radial gradient at the bottom centre. Set 0% for the top." align="center" style="--bk-page-section-backdrop: radial-gradient(70% 60% at 50% 100%, var(--bk-backdrop-tint), transparent)">
      <bk-button slot="actions" variant="solid" tone="accent">Primary</bk-button>
    </bk-page-section>
    <bk-page-section class="demo-texture" heading="Veil" description="--bk-backdrop-veil in front of an image of the app: the band keeps the colour of the page, the image shows through.">
      <bk-card heading="A card on the band" level="3"><bk-text muted>The card keeps its own surface.</bk-text></bk-card>
    </bk-page-section>
    <bk-page-section heading="Grid in an ink band" description="The colours follow the scope of the band." band="ink" style="--bk-page-section-backdrop: linear-gradient(var(--bk-backdrop-line) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem, linear-gradient(90deg, var(--bk-backdrop-line) 1px, transparent 1px) 0 0 / 1.5rem 1.5rem">
      <bk-button slot="actions" variant="solid" tone="accent">Primary</bk-button>
    </bk-page-section>`,
};

/** The `breadcrumbs` slot: the trail sits in the page width with the same space above it, whatever the width and padding of the section, so it has the same place on every page. */
export const Breadcrumbs: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`<bk-page-section width="narrow" heading="An article in the narrow width">
      <bk-breadcrumbs slot="breadcrumbs"><a href="#">Journal</a><a href="#">Workshop</a><span>One tree, one table</span></bk-breadcrumbs>
      <bk-text>The trail starts at the edge of the page width, not at the edge of the narrow text.</bk-text>
    </bk-page-section>`,
};

/** `sticky`: the band of tabs stays at the top while the page scrolls under it. In the app shell it stays right below the header. Tabs fill the band: no space above and below, no line of their own. Scroll the story to see it. */
export const Sticky: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`<bk-page-section layer="sunken"><bk-text variant="page" level="1">Parametric drawer box</bk-text></bk-page-section>
    <bk-page-section sticky style="--bk-page-section-padding-block: 0">
      <bk-tabs label="Model" value="overview" style="--bk-tabs-border: transparent">${["Overview", "Parameters", "Versions", "Comments"].map((t) => html`<bk-tabs-item value=${t.toLowerCase()} href="#${t.toLowerCase()}">${t}</bk-tabs-item>`)}</bk-tabs>
    </bk-page-section>
    <bk-page-section><bk-prose>${Array.from({ length: 12 }, (_, i) => html`<h2>Part ${i + 1}</h2>
      <p>Each part of the page scrolls under the band of tabs. The band keeps its place at the top.</p>`)}</bk-prose></bk-page-section>`,
};

/** `divider` draws a hairline below the band, between the head band of a page and its content. A sticky band keeps it while it sticks. */
export const Divider: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false }, divider: { control: false } },
  render: () => html`<bk-page-section divider heading="Parametric drawer box" level="1" size="sm"></bk-page-section>
    <bk-page-section><bk-prose><p>The content of the page starts below the line.</p></bk-prose></bk-page-section>`,
};

/**
 * Sections on the same background join: the second one has no space above. A section after a hero joins the hero.
 * A joined section with a head keeps a clear space above the head, so two topics on one background stay apart.
 */
export const Joined: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`<bk-page-hero align="start" heading="Write to us, call us, or come by.">The team answers on work days.</bk-page-hero>
    <bk-page-section><div class="demo-box">A section after the hero: no space of its own above</div></bk-page-section>
    <bk-page-section size="sm"><div class="demo-box">A short band on the same background</div></bk-page-section>
    <bk-page-section heading="A second topic"><div class="demo-box">A joined section with a head: a clear space above the head</div></bk-page-section>`,
};

/** An `aside` stands beside the content and stays in view while the text scrolls: here the parts of an article. The text keeps the narrow width. Where both do not fit, the aside goes above the text. Scroll the story to see it. */
export const Aside: Story = {
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`<bk-page-section width="narrow">
    <bk-nav-toc slot="aside" for="aside-text" label="In this article"></bk-nav-toc>
    <bk-prose id="aside-text">${["The yard", "Drying", "Cutting", "Joining", "Finishing", "Delivery"].map((h) => html`<h2>${h}</h2>
      <p>Each part of the article scrolls past the aside. The aside keeps its place, and the part in view is marked in it.</p>
      <p>A second paragraph gives the part some length, so that the page can scroll and the marked entry moves on.</p>`)}</bk-prose>
  </bk-page-section>`,
};

/** `aside-position="end"`: the aside stands at the end, here a table of contents beside a docs article. Where both do not fit, the aside goes above the text, the same as at the start. */
export const AsideAtTheEnd: Story = {
  name: "Aside at the end",
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`<bk-page-section width="narrow" aside-position="end">
    <bk-nav-toc slot="aside" for="aside-end-text" label="On this page"></bk-nav-toc>
    <bk-prose id="aside-end-text">${["Install", "Configure", "Deploy", "Roll back", "Monitor"].map((h) => html`<h2>${h}</h2>
      <p>Each part of the guide scrolls past the table of contents. The table keeps its place at the end, and the part in view is marked in it.</p>
      <p>A second paragraph gives the part some length, so that the page can scroll and the marked entry moves on.</p>`)}</bk-prose>
  </bk-page-section>`,
};

/**
 * `--bk-page-section-aside-outset: 0px`: the aside stands inside the width of the section, and the content gets the rest.
 * The head and the aside start at the same edge as the band above, and the content ends at its end. The aside still sticks.
 */
export const AsideWithinTheWidth: Story = {
  name: "Aside within the width",
  parameters: { layout: "fullscreen", stage: "full" },
  argTypes: { width: { control: false }, layer: { control: false }, band: { control: false }, sticky: { control: false }, heading: { control: false }, description: { control: false }, level: { control: false }, size: { control: false } },
  render: () => html`<bk-page-section width="wide" layer="sunken" heading="A band in the wide width">
      <div class="demo-box">Content in the wide width, without an aside</div>
    </bk-page-section>
    <bk-page-section width="wide" level="1" heading="Savings plan" description="The aside and the content share the wide width." style="--bk-page-section-aside-outset: 0px">
      <bk-card slot="aside" heading="Inputs" level="2"><bk-text muted>The inputs of the plan stay in view while the results scroll.</bk-text></bk-card>
      <bk-stack>${["Year 1", "Year 2", "Year 3", "Year 4"].map((y) => html`<bk-card heading=${y} level="2"><bk-text muted>The result of the plan for this year.</bk-text></bk-card>`)}</bk-stack>
    </bk-page-section>`,
};
