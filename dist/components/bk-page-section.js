import { headingText } from "../internal/heading-text.js";
import { LitElement, css, html, isServer } from "lit";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base, headingRule } from "../internal/styles.js";
import { LayoutController } from "../internal/layout.js";
class BkPageSection extends LitElement {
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
    joined: { state: true }
  };
  slots = new SlotController(this);
  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText() {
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
  internals = this.attachInternals();
  measurements = new LayoutController(this, () => {
    const joined = this.joinsPrevious();
    const toolbar = this.sticky ? this.toolbarOf() : null;
    return () => {
      this.joined = joined;
      for (const kind of ["sm", "md", "lg", "hero"]) {
        if (kind === toolbar)
          this.internals.states.add(`toolbar-${kind}`);
        else
          this.internals.states.delete(`toolbar-${kind}`);
      }
    };
  });
  /** The next section when this one connected: it compares its background with this one's again. */
  nextSection = null;
  /**
   * What the background of the section depends on, or null when it is separate (sticky, an own
   * background or line). Sections with the same key in a row read as one area.
   */
  get surfaceKey() {
    if (this.sticky)
      return null;
    return this.areaKey;
  }
  /** The key of the background without the sticky band: a sticky band without a layer of its own has the page colour. */
  get areaKey() {
    if (isServer)
      return null;
    const own = getComputedStyle(this);
    if (["bg", "backdrop", "border", "padding-block"].some((p) => own.getPropertyValue(`--bk-page-section-${p}`).trim()))
      return null;
    const layer = this.layer === "base" ? "" : this.layer ?? "";
    return BkPageSection.key(this.slot, this.band ? `${this.band}|${this.variant}` : "|", layer);
  }
  static key(slot, band, layer) {
    return [slot, band, layer].join("|");
  }
  /** The key of a `bk-page-hero`: the page background, or null with a background of its own. */
  static heroKey(hero) {
    if (getComputedStyle(hero).getPropertyValue("--bk-page-hero-bg").trim())
      return null;
    if (hero.querySelector(':scope > [slot="background"]'))
      return null;
    return BkPageSection.key(hero.slot, "|", "");
  }
  /** The next band that shows: a hidden one (a view that the app switched off) does not join. */
  static sectionAfter(el) {
    let next = el.nextElementSibling;
    while (next?.hasAttribute("hidden"))
      next = next.nextElementSibling;
    return next instanceof BkPageSection ? next : null;
  }
  static get observedAttributes() {
    return [...super.observedAttributes, "hidden"];
  }
  attributeChangedCallback(name, old, value) {
    super.attributeChangedCallback(name, old, value);
    if (name === "hidden" && old !== value) {
      this.requestUpdate();
      this.nextSection?.requestUpdate();
      let next = this.nextElementSibling;
      while (next?.hasAttribute("hidden"))
        next = next.nextElementSibling;
      if (next instanceof BkPageSection)
        next.requestUpdate();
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
  updated(changed) {
    if (changed.size === 1 && changed.has("joined"))
      return;
    this.measurements.request();
    const next = BkPageSection.sectionAfter(this);
    next?.measurements.request();
  }
  async getUpdateComplete() {
    await super.getUpdateComplete();
    await this.measurements.done;
    return super.getUpdateComplete();
  }
  /** The kind of the band before it when it has the same background (see `joined`), else null. */
  joinsPrevious() {
    let prev = this.previousElementSibling;
    while (prev?.hasAttribute("hidden"))
      prev = prev.previousElementSibling;
    if (!prev)
      return null;
    const key = this.surfaceKey;
    if (key === null)
      return null;
    if (prev instanceof BkPageSection)
      return prev.surfaceKey === key ? prev.size ?? "md" : null;
    if (prev.localName === "bk-page-hero")
      return BkPageSection.heroKey(prev) === key ? "hero" : null;
    return null;
  }
  /** The kind of the band before a sticky band when it is on the same background (the sticky band is its toolbar), else null. */
  toolbarOf() {
    let prev = this.previousElementSibling;
    while (prev?.hasAttribute("hidden"))
      prev = prev.previousElementSibling;
    const key = this.areaKey;
    if (!prev || key === null)
      return null;
    if (prev instanceof BkPageSection)
      return prev.surfaceKey === key ? prev.size ?? "md" : null;
    if (prev.localName === "bk-page-hero")
      return BkPageSection.heroKey(prev) === key ? "hero" : null;
    return null;
  }
  willUpdate(changed) {
    if (!changed.has("band"))
      return;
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
export {
  BkPageSection
};
//# sourceMappingURL=bk-page-section.js.map
