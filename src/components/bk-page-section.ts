import { headingText } from "../internal/heading-text.js";
import { LitElement, css, html, type PropertyValues, isServer } from "lit";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base, headingRule } from "../internal/styles.js";
import { LayoutController } from "../internal/layout.js";

export type PageSectionWidth = "narrow" | "default" | "wide" | "prose" | "full";
export type PageSectionBand = "ink" | "canvas" | "accent" | "accent-2" | "accent-3";
export type PageSectionSize = "sm" | "md" | "lg";

/**
 * A band of a page: it runs edge to edge (background, a line above it) and limits its content to one
 * of the shared widths.
 *
 * A page is a row of sections: a hero, a feature row, a page head on its own background.
 * The footer of `<bk-shell-app>` also has sections (links, legal row).
 *
 * ```html
 * <bk-page-section width="wide" layer="sunken">…hero…</bk-page-section>
 * <bk-page-section>…content in the page width…</bk-page-section>
 * ```
 *
 * `width="prose"` is a reading width: the column is `--bk-measure-prose` wide, measured at the body font size, the same
 * width as the lines of `<bk-prose>`. Use it for a legal page or an article. The head, a notice (`bk-alert`) and the text
 * then share one column and its edges.
 *
 * The widths are global tokens, so sections of the same width align with each other on every
 * page. A section that is wider or narrower uses `width`. In the footer of
 * `<bk-shell-app>` every section has the line and the spacing of the footer.
 *
 * A section can have a head over its content: an eyebrow, a heading and a lead text, with actions
 * at the end of the row. The head has a readable line length and a space to the content.
 *
 * ```html
 * <bk-page-section heading="Everything between a push and production." description="One pipeline for the whole way.">
 *   <bk-text slot="eyebrow" variant="eyebrow" tone="accent">Features</bk-text>
 *   <bk-link slot="actions" href="/features">All features</bk-link>
 *   <bk-grid>…</bk-grid>
 * </bk-page-section>
 * ```
 *
 * `layout="split"` puts the head (eyebrow, heading, description, actions) in a column at the start, about one third of
 * the width, and the content in a column at the end. Use it for a feature list or questions beside a short introduction.
 * When the width of the section is less than `--bk-page-section-split-breakpoint`, the head is above the content, as
 * in the default `layout="stack"`. The heading stays the heading of the section. An `aside` is beside the content
 * in the end column. With `align="center"` the head of a split section stays at the start, and only the content is centred.
 *
 * ```html
 * <bk-page-section layout="split" heading="Why teams switch" description="Three reasons from the people who use it.">
 *   <bk-stack>…three features…</bk-stack>
 * </bk-page-section>
 * ```
 *
 * `size` sets the space above and below the content. `md` (default) is the section space
 * (`--bk-space-section`, the knob `--bk-section-scale` scales it). `sm` is a short band: a legal row
 * of a footer, a row of logos, results under a filter bar. `lg` is a larger band.
 *
 * ```html
 * <bk-page-section size="sm">…a row of logos…</bk-page-section>
 * ```
 *
 * Sections in a row on the same background (the same `layer`, or the same `band` and `variant`)
 * read as one area: the second one has no space above, so the space between them is one section
 * space. A section after a `<bk-page-hero>` without a `--bk-page-hero-bg` and without a background photo joins the hero in the same
 * way. A joined section with a head starts a new topic: it keeps its full space above the head, as a section on
 * another background does. The two bands then read as two bands. `--bk-page-section-joined-space` sets a smaller space. A section with the `hidden`
 * attribute (a view that the app switched off) does not count: the section after it joins the one before it. Only the
 * attribute counts; a section that CSS hides (`display: none`) still joins. A `sticky`
 * section, or a section with a `--bk-page-section-bg`, `--bk-page-section-backdrop`, `--bk-page-section-border` or
 * `--bk-page-section-padding-block` (its own, or one that a container sets, like the footer of
 * `<bk-shell-app>`), is separate: a flush picture keeps the full space on both sides.
 *
 * `band` makes the section a band in a colour of the palette (see applyPalette): the section
 * becomes a scope, and everything in it (text, cards, buttons, fields) uses colours that have enough contrast on
 * the band, in both themes.
 *
 * - `ink`: a dark band in the ink colour (the dark page). `canvas`: a light band (the light page).
 * - `accent`, `accent-2`, `accent-3`: a deep band in that colour (`variant="solid"`, the default),
 *   or a tint of it that follows the theme (`variant="soft"`: pale in light, dark in dark). `ink`
 *   also has `variant="soft"`: a tint of the ink.
 *
 * ```html
 * <bk-page-section band="ink">…a dark band…</bk-page-section>
 * <bk-page-section band="accent-2" variant="soft">…a pale band…</bk-page-section>
 * ```
 *
 * The `breadcrumbs` slot shows the trail of the page at the top of the section. The trail is always
 * in the page width with the same space above it, whatever the width and the padding of the
 * section, so it is in the same place on every page. Use it in the first section of a page.
 *
 * `sticky` keeps the section at the top while the page scrolls under it, right below the header
 * of `<bk-shell-app>`: a band of tabs or a toolbar for the page. It has an opaque background in the
 * colour of the page (`--bk-app-bg`; with `layer`, the layer's), a line below and less space above and below.
 * Directly after a section or a hero on the same background, the sticky band is the toolbar of that content: it
 * moves up to the space between a head and its content (`--bk-page-section-toolbar-space`), not two band spaces.
 *
 * `divider` draws a hairline below the band, over the full width of the band: the line between the head band of a
 * page and its content. `--bk-page-section-divider` sets its colour. A `sticky` band keeps the line while it sticks.
 * `--bk-page-section-border` is a different line: it is above the section.
 *
 * An `aside` is beside the content and stays in view while the content scrolls past: the
 * parts of an article, filters of a long list. The aside is at the start (`aside-position="end"`:
 * at the end, for example a table of contents beside a docs article). When both do not fit side by
 * side, the aside is above the content and does not stick.
 *
 * ```html
 * <bk-page-section width="narrow">
 *   <bk-nav-toc slot="aside" for="text"></bk-nav-toc>
 *   <bk-prose id="text">…</bk-prose>
 * </bk-page-section>
 * ```
 *
 * By default the content has the width of the section, and the aside extends past it. A tool page in a
 * row of bands has the same edges as the other bands when `--bk-page-section-aside-outset: 0px` puts the
 * aside inside the width. The content uses the rest of the width, and the head starts at the same edge as in the
 * other bands.
 *
 * ```css
 * .tool { --bk-page-section-aside-outset: 0px; }
 * ```
 *
 * `align="center"` centres the band: the head (eyebrow, heading, description, actions) and the content. Text is
 * centred, every wrapped row of a `bk-cluster` is centred, and the items of a `bk-stack` are centred. A `bk-stat` centres
 * its value, label and change; a `bk-testimonial` centres its mark, quote and person. A block that
 * is not in a stack (a table, a grid of cards) uses the full width. Use it for a row of category links or buttons
 * below a hero, or an introduction under a centred heading. The default is `start`.
 *
 * ```html
 * <bk-page-section align="center" heading="Find your model">
 *   <bk-cluster><bk-button>Home</bk-button><bk-button>Garden</bk-button></bk-cluster>
 * </bk-page-section>
 * ```
 *
 * @slot - The content, in the section's width.
 * @slot breadcrumbs - The trail of the page (`<bk-breadcrumbs>`), at the top, in the page width.
 * @slot aside - Content beside the content, at the start or at the end (`aside-position`); it sticks while the page scrolls.
 * @slot eyebrow - Small content above the heading (a `<bk-text variant="eyebrow">`, a `<bk-chip>`).
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot description - Rich lead text, instead of the `description` attribute.
 * @slot actions - Links or buttons at the end of the head row.
 * @csspart inner - The box in the section's width.
 * @csspart head - The head: titles and actions.
 * @csspart heading - The heading.
 * @csspart description - The lead text.
 * @csspart actions - Wrapper of the actions.
 * @csspart aside - The column of the aside.
 * @csspart breadcrumbs - The box of the trail.
 * @cssprop --bk-page-section-backdrop - Background layers over the background of the band: a pattern, a gradient or an image (default none). Draw it with the colours `--bk-backdrop-line`, `--bk-backdrop-tint` and `--bk-backdrop-veil` (recipes in USAGE.md, "Backdrops"). Content on the band keeps the colour of the band as its ground.
 * @cssprop --bk-page-section-bg - Background (default transparent; `layer` sets the layer's; `sticky`: opaque, --bk-app-bg or the layer's).
 * @cssprop --bk-page-section-border - Line above the section, a border value (default none; in the app shell footer the footer line).
 * @cssprop --bk-page-section-padding-block - Space above and below the content, for every size (default: the token of the size; `sticky`: --bk-space-2).
 * @cssprop --bk-page-section-padding-block-sm - Space above and below the content of `size="sm"` (default --bk-space-6).
 * @cssprop --bk-page-section-padding-block-md - Space above and below the content of `size="md"` (default --bk-space-section).
 * @cssprop --bk-page-section-padding-block-lg - Space above and below the content of `size="lg"` (default 1.5 × --bk-space-section).
 * @cssprop --bk-page-section-joined-space - Space above the head of a section that joins the section or the hero before it, counted from the content before it (default the space below the band before it plus the space above this section: the full space on both sides; with `size="sm"` 1.5 × --bk-page-section-gap, the space of a group).
 * @cssprop --bk-page-section-toolbar-space - Space between the content of the band before a `sticky` band and the content of the sticky band, when both are on the same background (default --bk-page-section-gap, the space between a head and its content).
 * @cssprop --bk-page-section-sticky-top - Offset from the top of `sticky` (default --bk-shell-app-sticky-top, the header height in the app shell, else 0).
 * @cssprop --bk-page-section-divider - Colour of the line below the band with `divider` (default --bk-line).
 * @cssprop --bk-page-section-sticky-border - Line below `sticky`, a border value (default --bk-layer-sticky-border, hairline).
 * @cssprop --bk-page-section-gap - Space between the head and the content (default 3 × --bk-page-space, else --bk-space-8).
 * @cssprop --bk-page-section-titles-gap - Space between the eyebrow, the heading and the description (default --bk-page-space, else --bk-space-lines).
 * @cssprop --bk-page-section-split-head-width - Width of the head column of `layout="split"` (default one third of the width, less the gap).
 * @cssprop --bk-page-section-split-gap - Space between the head column and the content column of `layout="split"` (default --bk-page-section-gap).
 * @cssprop --bk-page-section-split-breakpoint - Narrowest content width of `layout="split"` with two columns; below it the head goes above the content (default --bk-width-narrow).
 * @cssprop --bk-page-section-measure - Longest line of the head, a length (default none: the heading and the lead text use their own measures).
 * @cssprop --bk-page-section-heading-measure - Longest line of the heading, in ch of the heading size (default --bk-measure-heading, 36ch).
 * @cssprop --bk-page-section-description-measure - Longest line of the lead text, in ch of its size (default --bk-measure-lead, 56ch).
 * @cssprop --bk-page-section-heading-size - Heading size (default --bk-type-h2; `level="1"`: --bk-type-h1).
 * @cssprop --bk-page-section-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-heading-rule - Thickness of a rule under the heading, a knob of the app (default 0: no rule). With `-length`, `-start`, `-mid`, `-end`, `-gap`, `-dash` and `-track`. See "Look of an app" in BUILDING.md.
 * @cssprop --bk-page-section-description-fg - Colour of the lead text (default --bk-text-muted).
 * @cssprop --bk-page-section-aside-width - Width of the aside (default --bk-width-sidebar).
 * @cssprop --bk-page-section-aside-gap - Space between the aside and the content (default --bk-space-section).
 * @cssprop --bk-page-section-aside-outset - How far the aside extends past the width of the section (default the width of the aside plus the gap: the content has the width of the section; 0px: the aside and the content share the width).
 * @cssprop --bk-page-section-aside-top - Space above the aside while it sticks (default --bk-space-6, below the app shell header).
 * @cssprop --bk-page-section-breadcrumbs-top - Space above the trail (default --bk-space-6).
 * @cssprop --bk-page-section-breadcrumbs-gap - Space between the trail and the content (default --bk-space-8).
 * @cssprop --bk-page-section-band-lightness - Lightness (OKLCH L) of a solid accent band (default 0.4; the text in it has enough contrast up to 0.45).
 * @cssprop --bk-page-section-band-soft-lightness - Lightness of a soft band in the light theme (default 0.95).
 * @cssprop --bk-page-section-band-soft-dark-lightness - Lightness of a soft band in the dark theme (default 0.22).
 * @cssprop --bk-page-section-band-soft-chroma - Share of the colour's chroma in a soft band, in both themes (default 0.2).
 * @cssprop --bk-page-section-padding-inline - Space beside the content, inside the width (default --bk-space-6).
 * @cssprop --bk-page-section-width-narrow - Content width of `narrow` (default --bk-width-narrow).
 * @cssprop --bk-page-section-width-default - Content width of `default` (default --bk-width-page).
 * @cssprop --bk-page-section-width-prose - Content width of `prose` (default --bk-measure-prose, in ch of the body font size).
 * @cssprop --bk-page-section-width-wide - Content width of `wide` (default --bk-width-wide).
 *
 * @tag bk-page-section
 * @a11y The heading is a `heading` of `level` (default 2), also with rich markup in the `heading` slot.
 */
export class BkPageSection extends LitElement {
  static properties = {
    width: { reflect: true, useDefault: true },
    layer: { reflect: true },
    band: { reflect: true },
    variant: { reflect: true, useDefault: true },
    sticky: { type: Boolean, reflect: true },
    divider: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
    align: { reflect: true, useDefault: true },
    layout: { reflect: true, useDefault: true },
    asidePosition: { attribute: "aside-position", reflect: true, useDefault: true },
    heading: {},
    level: { type: Number, reflect: true, useDefault: true },
    description: {},
    joined: { state: true },
  };

  /** Width of the content: `narrow` (reading), `default` (the page), `wide`, `full` (edge to edge). */
  declare width: PageSectionWidth;
  /** Background from an elevation layer; unset: transparent, the page shows through. */
  declare layer: "base" | "sunken" | "raised" | undefined;
  /** A band in a colour of the palette; the section becomes a scope (see the description). */
  declare band: PageSectionBand | undefined;
  /** With `band`: `solid` (default, deep) or `soft` (a pale tint). */
  declare variant: "solid" | "soft";
  /** Stays at the top (below the app shell header) while the page scrolls. */
  declare sticky: boolean;
  /** A hairline below the band, over the full width of the band. A `sticky` band keeps it while it sticks. */
  declare divider: boolean;
  /** Space above and below the content: `sm` (a short band), `md` (default, the section space), `lg`. */
  declare size: PageSectionSize;
  /** Alignment of the head and the content: `start` (default) or `center`. */
  declare align: "start" | "center";
  /** Place of the head: `stack` (default, above the content) or `split` (a column at the start, the content beside it). */
  declare layout: "stack" | "split";
  /** Side of the aside: `start` (default) or `end`. Where both do not fit, the aside goes above the content. */
  declare asidePosition: "start" | "end";
  /** Plain-text heading of the head (the `heading` slot takes rich inline content instead). */
  declare heading: string;
  /** Heading level (default 2). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** Lead text under the heading. */
  declare description: string;

  private slots = new SlotController(this);

  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText(): string {
    return headingText(this);
  }

  constructor() {
    super();
    this.width = "default";
    this.variant = "solid";
    this.sticky = false;
    this.divider = false;
    this.size = "md";
    this.align = "start";
    this.layout = "stack";
    this.asidePosition = "start";
    this.heading = "";
    this.level = 2;
    this.description = "";
    this.joined = null;
  }

  static styles = [base, headingRule, css`
    :host {
      display: block; --_bk-page-section-w: var(--bk-page-section-width-default, var(--bk-width-page));
      background: var(--bk-page-section-backdrop, none), var(--bk-page-section-bg, var(--_bk-page-section-bg, transparent));
      border-block-start: var(--bk-page-section-border, none);
      /* The ground around the band: a band without a background keeps it. */
      --_bk-page-section-ground: var(--bk-ground);
    }
    .band { --_bk-page-section-own-pb: var(--_bk-page-section-pb, var(--bk-page-section-padding-block-md, var(--bk-space-section))); --bk-ground: var(--bk-page-section-bg, var(--_bk-page-section-bg, var(--_bk-page-section-ground))); --bk-ground-tint: transparent; padding-block: var(--bk-page-section-padding-block, var(--_bk-page-section-own-pb)); }
    :host([size="sm"]) { --_bk-page-section-pb: var(--bk-page-section-padding-block-sm, var(--bk-space-6)); }
    :host([size="lg"]) { --_bk-page-section-pb: var(--bk-page-section-padding-block-lg, round(up, calc(1.5 * var(--bk-space-section)), 1px)); }
    /* With a trail, the trail sets the space above: it sits at the same place on every page. */
    .band.trail-on { padding-block-start: 0; }
    /* After a section on the same background, the space between them is one section space, not two. */
    .band.joined { padding-block-start: 0; }
    /*
     * A joined head starts a new topic. By default it keeps its own space above it, so the band before it and this
     * band each keep their full space. The token counts from the content before it: the space below the band before
     * it, plus what is missing.
     */
    .band.joined.head-on:not(.trail-on) {
      padding-block-start: max(0px, calc(var(--bk-page-section-joined-space, var(--_bk-page-section-joined, calc(var(--_bk-page-section-prev-pb) + var(--_bk-page-section-own-pb)))) - var(--_bk-page-section-prev-pb)));
    }
    /* A small section is a group in a dense page, not a band: its head keeps the space of a group above it. */
    :host([size="sm"]) .band.joined.head-on { --_bk-page-section-joined: calc(1.5 * var(--bk-page-section-gap, calc(3 * var(--bk-page-space, calc(var(--bk-space-8) / 3))))); }
    .after-sm { --_bk-page-section-prev-pb: var(--bk-page-section-padding-block-sm, var(--bk-space-6)); }
    .after-md { --_bk-page-section-prev-pb: var(--bk-page-section-padding-block-md, var(--bk-space-section)); }
    .after-lg { --_bk-page-section-prev-pb: var(--bk-page-section-padding-block-lg, round(up, calc(1.5 * var(--bk-space-section)), 1px)); }
    .after-hero { --_bk-page-section-prev-pb: var(--bk-page-hero-padding-block, var(--bk-space-16)); }
    .trail {
      --_bk-page-section-pi: var(--bk-page-section-padding-inline, var(--bk-space-6));
      max-width: calc(var(--bk-page-section-width-default, var(--bk-width-page)) + 2 * var(--_bk-page-section-pi)); margin-inline: auto;
      padding: var(--bk-page-section-breadcrumbs-top, var(--bk-space-6)) var(--_bk-page-section-pi) var(--bk-page-section-breadcrumbs-gap, var(--bk-space-8));
    }
    :host([sticky]) {
      position: sticky; top: var(--bk-page-section-sticky-top, var(--bk-shell-app-sticky-top, 0px)); z-index: calc(var(--bk-z-sticky) - 1);
      /* Opaque in the colour of the page (or of its layer), so nothing changes colour under the header. */
      --_bk-page-section-bg: var(--bk-app-bg, var(--bk-layer-base-bg));
      border-block-end: var(--bk-page-section-sticky-border, var(--bk-border-width) solid var(--bk-layer-sticky-border));
      --_bk-page-section-pb: var(--bk-space-2);
    }
    /*
     * The toolbar of the band before it: the sticky band moves up into the empty space below that band. Its content
     * is then --bk-page-section-toolbar-space below the content before it. A sticky band never moves down.
     */
    :host([sticky]:is(:state(toolbar-sm), :state(toolbar-md), :state(toolbar-lg), :state(toolbar-hero))) {
      margin-block-start: min(0px, calc(var(--bk-page-section-toolbar-space, var(--bk-page-section-gap, calc(3 * var(--bk-page-space, calc(var(--bk-space-8) / 3)))))
        - var(--_bk-page-section-toolbar-prev) - var(--bk-page-section-padding-block, var(--bk-space-2))));
    }
    :host(:state(toolbar-sm)) { --_bk-page-section-toolbar-prev: var(--bk-page-section-padding-block-sm, var(--bk-space-6)); }
    :host(:state(toolbar-md)) { --_bk-page-section-toolbar-prev: var(--bk-page-section-padding-block-md, var(--bk-space-section)); }
    :host(:state(toolbar-lg)) { --_bk-page-section-toolbar-prev: var(--bk-page-section-padding-block-lg, round(up, calc(1.5 * var(--bk-space-section)), 1px)); }
    :host(:state(toolbar-hero)) { --_bk-page-section-toolbar-prev: var(--bk-page-hero-padding-block, var(--bk-space-16)); }
    /* The line below the band, edge to edge like the band. The border sticks with a sticky host. */
    :host([divider]) { border-block-end: var(--bk-border-width) solid var(--bk-page-section-divider, var(--bk-line)); }
    :host([width="narrow"]) { --_bk-page-section-w: var(--bk-page-section-width-narrow, var(--bk-width-narrow)); }
    :host([width="wide"]) { --_bk-page-section-w: var(--bk-page-section-width-wide, var(--bk-width-wide)); }
    :host([width="prose"]) { --_bk-page-section-w: var(--bk-page-section-width-prose, var(--bk-measure-prose)); }
    /* ch is the width of a zero in the font of the element: the column is measured at the size of the body text, as <bk-prose> does. */
    :host([width="prose"]) .inner { font-size: var(--bk-type-body); }
    :host([width="full"]) { --_bk-page-section-w: none; }
    :host([layer="base"]) { --_bk-page-section-bg: var(--bk-layer-base-bg); }
    :host([layer="sunken"]) { --_bk-page-section-bg: var(--bk-layer-sunken-band-bg); }
    :host([layer="raised"]) { --_bk-page-section-bg: var(--bk-layer-raised-bg); }
    /* Bands: the section is a scope (the state bk-scope), so the section derives the colours below again inside it. */
    :host([band]) { --_bk-page-section-bg: var(--bk-bg); color: var(--bk-text); }
    /* The ink band is a dark band: the dark canvas of the palette, a step above the dark page, with its full chroma. */
    :host([band="ink"]:not([variant="soft"])) { color-scheme: dark; --bk-bg-dark: var(--bk-ink-lightness, 0.22); --bk-dark-true: 1; }
    :host([band="canvas"]) { color-scheme: light; --bk-canvas-chroma: 1; }
    :host([band="accent"]) { --_bk-band: var(--bk-accent); }
    :host([band="accent-2"]) { --_bk-band: var(--bk-accent-2, var(--bk-accent)); }
    :host([band="accent-3"]) { --_bk-band: var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))); }
    :host([band^="accent"]:not([variant="soft"])) {
      color-scheme: dark; --bk-ink: var(--_bk-band); --bk-canvas: var(--_bk-band); --bk-dark-true: 1;
      --bk-neutral: oklch(from var(--_bk-band) 0.55 calc(c * 0.3) h);
      --bk-bg-dark: var(--bk-page-section-band-lightness, 0.4);
    }
    :host([band="ink"][variant="soft"]) { --_bk-band: var(--bk-ink, var(--bk-neutral)); }
    /* A soft band follows the theme: a pale tint in light, a dark tint in dark. It shows its colour in full (--bk-canvas-chroma: 1). */
    :host([band][variant="soft"]:not([band="canvas"])) {
      --bk-canvas: oklch(from var(--_bk-band) l calc(c * var(--bk-page-section-band-soft-chroma, 0.2)) h);
      --bk-ink: oklch(from var(--_bk-band) l calc(c * var(--bk-page-section-band-soft-chroma, 0.2)) h);
      --bk-canvas-chroma: 1;
      --bk-bg-light: var(--bk-page-section-band-soft-lightness, 0.95);
      --bk-bg-dark: var(--bk-page-section-band-soft-dark-lightness, 0.22);
    }
    /* The width is the content's: the padding comes on top, so a section's content lines up with the page width. */
    .inner {
      --_bk-page-section-pi: var(--bk-page-section-padding-inline, var(--bk-space-6));
      max-width: calc(var(--_bk-page-section-w) + 2 * var(--_bk-page-section-pi)); margin-inline: auto; padding-inline: var(--_bk-page-section-pi);
    }
    /* The head: the titles keep a readable line, the actions stand at the end of the row, on the last line. */
    .head {
      display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--bk-space-components);
      margin-block-end: var(--bk-page-section-gap, calc(3 * var(--bk-page-space, calc(var(--bk-space-8) / 3))));
    }
    /* A section of only a head (a closing call to action) ends at its head: the band keeps the same space on both sides. */
    .layout.head-only .head { margin-block-end: 0; }
    /*
     * The heading and the lead text each keep a measure in their own size (ch follows the font size of the element),
     * so a larger heading keeps its words per line. --bk-page-section-measure caps the whole head with one length.
     */
    .titles { display: grid; gap: var(--bk-page-section-titles-gap, var(--bk-page-space, var(--bk-space-lines))); min-inline-size: 0; max-inline-size: var(--bk-page-section-measure, none); }
    .heading {
      margin: 0; overflow-wrap: break-word; text-wrap: balance; color: var(--bk-text-heading);
      max-inline-size: var(--bk-page-section-heading-measure, var(--bk-measure-heading));
      font-family: var(--bk-font-heading, inherit); font-style: var(--bk-style-heading, normal);
      text-transform: var(--bk-transform-heading, none); font-feature-settings: var(--bk-features-heading, normal);
      font-size: var(--bk-page-section-heading-size, var(--bk-type-h2));
      font-weight: var(--bk-page-section-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading);
      hyphens: var(--bk-hyphens-heading, auto); hyphenate-limit-chars: 12 5 5;
    }
    :host([level="1"]) .heading { font-size: var(--bk-page-section-heading-size, var(--bk-type-h1)); }
    .description {
      margin: 0; text-wrap: pretty; color: var(--bk-page-section-description-fg, var(--bk-text-muted));
      max-inline-size: var(--bk-page-section-description-measure, var(--bk-measure-lead));
      font-size: var(--bk-type-lead); line-height: var(--bk-line-height-body);
    }
    /*
     * With an aside, the box grows by the outset. The default outset is the aside and its gap: the content keeps the
     * width of the section. With an outset of 0 the aside and the content share the width of the section, and the box
     * lines up with the other bands of the same width.
     */
    .inner.aside-on {
      --_bk-page-section-aside-w: var(--bk-page-section-aside-width, var(--bk-width-sidebar));
      --_bk-page-section-aside-gap: var(--bk-page-section-aside-gap, var(--bk-space-section));
      max-width: calc(var(--_bk-page-section-w) + var(--bk-page-section-aside-outset, calc(var(--_bk-page-section-aside-w) + var(--_bk-page-section-aside-gap))) + 2 * var(--_bk-page-section-pi));
    }
    .body { display: flex; flex-wrap: wrap; gap: var(--_bk-page-section-aside-gap); }
    /* The column stretches to the height of the content, so the aside in it can stick. A wrapped column is as high as the aside: it does not stick. */
    .aside { flex: 1 1 var(--_bk-page-section-aside-w); min-inline-size: 0; }
    .aside > slot {
      display: block; position: sticky;
      top: calc(var(--bk-shell-app-sticky-top, 0px) + var(--bk-page-section-aside-top, var(--bk-space-6)));
    }
    /* At the end: the aside follows the content in the row. A wrapped row puts the aside above the content all the same. */
    :host([aside-position="end"]) .body { flex-wrap: wrap-reverse; }
    :host([aside-position="end"]) .aside { order: 1; }
    /*
     * The content starts from the narrow width and grows up to the width of the section: beside a sidebar of the app
     * the aside still fits next to it (and sticks) instead of wrapping above it. The content takes all the free room
     * (a share of 1 in 10^6 for the aside is less than a layout unit), so the aside keeps its width in whole pixels.
     */
    .main { flex: 1000000 1 var(--bk-width-narrow); min-inline-size: 0; max-inline-size: var(--_bk-page-section-w); }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    /*
     * Split: the head and the body are two columns of a wrapping row. Below the breakpoint the basis of both columns
     * becomes larger than the row (the switch), so each one takes a full row, and the head stands above the content.
     */
    :host([layout="split"]) .layout {
      --_bk-page-section-split-gap: var(--bk-page-section-split-gap, var(--bk-page-section-gap, calc(3 * var(--bk-page-space, calc(var(--bk-space-8) / 3)))));
      --_bk-page-section-switch: calc((var(--bk-page-section-split-breakpoint, var(--bk-width-narrow)) - 100%) * 999);
      display: flex; flex-wrap: wrap; align-items: flex-start;
      gap: var(--bk-page-section-gap, calc(3 * var(--bk-page-space, calc(var(--bk-space-8) / 3)))) var(--_bk-page-section-split-gap);
    }
    :host([layout="split"]) .head {
      flex: 0 1 max(var(--bk-page-section-split-head-width, round(calc((100% - var(--_bk-page-section-split-gap)) / 3), 1px)), var(--_bk-page-section-switch));
      min-inline-size: 0; margin-block-end: 0; flex-direction: column; align-items: flex-start; justify-content: flex-start;
    }
    :host([layout="split"]) .body { flex: 1 1 max(0px, var(--_bk-page-section-switch)); min-inline-size: 0; }
    /* A rule under a heading that ends the titles: the actions end on the heading, not on the rule. */
    .head:has(> .titles > .description[hidden]) > .actions { margin-block-end: var(--_bk-heading-rule-pad); }
    /* Centred: the head and the content centre. The private variables reach the layout primitives in the content. */
    :host([align="center"]) { text-align: center; --_bk-page-section-justify: center; --_bk-page-section-items: center; }
    :host([align="center"]) .head { flex-direction: column; align-items: center; justify-content: center; }
    :host([align="center"]) .titles { justify-items: center; }
    :host([align="center"]) .actions { justify-content: center; }
    /* Split: the head column starts at the start edge; align="center" centres only the content. */
    :host([layout="split"]) .head { text-align: start; align-items: flex-start; justify-content: flex-start; }
    :host([layout="split"]) .titles { justify-items: start; }
    :host([layout="split"]) .actions { justify-content: flex-start; }
    @media (forced-colors: active) { :host { border-color: CanvasText; } }
  `];

  /** The section is a scope while it is a band, so the section derives the colours of the band in it. */
  private internals = this.attachInternals();
  /**
   * The band before it on the same background (`sm`, `md`, `lg` of a section, or `hero`), or null:
   * no space above (see `.joined`).
   */
  declare private joined: string | null;
  private measurements = new LayoutController(this, () => {
    const joined = this.joinsPrevious();
    const toolbar = this.sticky ? this.toolbarOf() : null;
    return () => {
      this.joined = joined;
      for (const kind of ["sm", "md", "lg", "hero"]) {
        if (kind === toolbar) this.internals.states.add(`toolbar-${kind}`);
        else this.internals.states.delete(`toolbar-${kind}`);
      }
    };
  });
  /** The next section when this one connected: it compares its background with this one's again. */
  private nextSection: BkPageSection | null = null;

  /**
   * What the background of the section depends on, or null when it is separate (sticky, an own
   * background or line). Sections with the same key in a row read as one area.
   */
  private get surfaceKey(): string | null {
    if (this.sticky) return null;
    return this.areaKey;
  }

  /** The key of the background without the sticky band: a sticky band without a layer of its own has the page colour. */
  private get areaKey(): string | null {
    // An own background, a line or an own padding (a flush picture), also one that a container sets
    // (the footer of bk-shell-app): the section stands apart.
    // The server has no styles to read: it renders every section as its own area.
    if (isServer) return null;
    const own = getComputedStyle(this);
    if (["bg", "backdrop", "border", "padding-block"].some((p) => own.getPropertyValue(`--bk-page-section-${p}`).trim())) return null;
    const layer = this.layer === "base" ? "" : this.layer ?? "";
    return BkPageSection.key(this.slot, this.band ? `${this.band}|${this.variant}` : "|", layer);
  }

  private static key(slot: string, band: string, layer: string) {
    return [slot, band, layer].join("|");
  }

  /** The key of a `bk-page-hero`: the page background, or null with a background of its own. */
  private static heroKey(hero: Element): string | null {
    if (getComputedStyle(hero).getPropertyValue("--bk-page-hero-bg").trim()) return null;
    if (hero.querySelector(':scope > [slot="background"]')) return null;
    return BkPageSection.key(hero.slot, "|", "");
  }

  /** The next band that shows: a hidden one (a view that the app switched off) does not join. */
  private static sectionAfter(el: Element): BkPageSection | null {
    let next = el.nextElementSibling;
    while (next?.hasAttribute("hidden")) next = next.nextElementSibling;
    return next instanceof BkPageSection ? next : null;
  }

  static get observedAttributes() {
    return [...super.observedAttributes, "hidden"];
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null) {
    super.attributeChangedCallback(name, old, value);
    // A band that hides or shows changes which bands stand next to each other.
    if (name === "hidden" && old !== value) {
      this.requestUpdate();
      this.nextSection?.requestUpdate();
      let next = this.nextElementSibling;
      while (next?.hasAttribute("hidden")) next = next.nextElementSibling;
      if (next instanceof BkPageSection) next.requestUpdate();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    this.nextSection = BkPageSection.sectionAfter(this);
    this.nextSection?.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.nextSection?.requestUpdate();
    this.nextSection = null;
  }

  protected updated(changed: PropertyValues) {
    // Applying a measured join only renders its class; it needs no further read.
    if (changed.size === 1 && changed.has("joined")) return;
    this.measurements.request();
    // A change of the background changes the space of the next section.
    const next = BkPageSection.sectionAfter(this);
    next?.measurements.request();
  }

  protected async getUpdateComplete() {
    await super.getUpdateComplete();
    await this.measurements.done;
    return super.getUpdateComplete();
  }

  /** The kind of the band before it when it has the same background (see `joined`), else null. */
  private joinsPrevious(): string | null {
    // A hidden band before it does not show, so it does not join it.
    let prev = this.previousElementSibling;
    while (prev?.hasAttribute("hidden")) prev = prev.previousElementSibling;
    if (!prev) return null;
    const key = this.surfaceKey;
    if (key === null) return null;
    if (prev instanceof BkPageSection) return prev.surfaceKey === key ? prev.size ?? "md" : null;
    if (prev.localName === "bk-page-hero") return BkPageSection.heroKey(prev) === key ? "hero" : null;
    return null;
  }

  /** The kind of the band before a sticky band when it is on the same background (the sticky band is its toolbar), else null. */
  private toolbarOf(): string | null {
    let prev = this.previousElementSibling;
    while (prev?.hasAttribute("hidden")) prev = prev.previousElementSibling;
    const key = this.areaKey;
    if (!prev || key === null) return null;
    if (prev instanceof BkPageSection) return prev.surfaceKey === key ? prev.size ?? "md" : null;
    if (prev.localName === "bk-page-hero") return BkPageSection.heroKey(prev) === key ? "hero" : null;
    return null;
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (!changed.has("band")) return;
    // A band is a scope root: the scope block of the tokens selects the state, the host gets no attribute.
    this.band ? this.internals.states.add("bk-scope") : this.internals.states.delete("bk-scope");
  }

  render() {
    const s = this.slots;
    const heading = !!this.heading || s.has("heading");
    const description = !!this.description || s.has("description");
    const titles = heading || description || s.has("eyebrow");
    const joined = this.joined ? `joined after-${this.joined}` : "";
    return html`<div class="band ${s.has("breadcrumbs") ? "trail-on" : ""} ${joined} ${titles || s.has("actions") ? "head-on" : ""}">
    <div class="trail" part="breadcrumbs" ?hidden=${!s.has("breadcrumbs")}><slot name="breadcrumbs"></slot></div>
    <div class=${s.has("aside") ? "inner aside-on" : "inner"} part="inner">
      <div class="layout ${s.has("") || s.has("aside") ? "" : "head-only"}">
      <div class="head" part="head" ?hidden=${!titles && !s.has("actions")}>
        <div class="titles" ?hidden=${!titles}>
          <div ?hidden=${!s.has("eyebrow")}><slot name="eyebrow"></slot></div>
          <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!heading}><slot name="heading">${this.heading}</slot></div>
          <div class="description" part="description" ?hidden=${!description}><slot name="description">${this.description}</slot></div>
        </div>
        <div class="actions" part="actions" ?hidden=${!s.has("actions")}><slot name="actions"></slot></div>
      </div>
      <div class="body" ?hidden=${!s.has("") && !s.has("aside")}>
        <div class="aside" part="aside" ?hidden=${!s.has("aside")}><slot name="aside"></slot></div>
        <div class="main"><slot></slot></div>
      </div>
      </div>
    </div>
    </div>`;
  }
}

define("bk-page-section", BkPageSection);

declare global {
  interface HTMLElementTagNameMap { "bk-page-section": BkPageSection; }
}
