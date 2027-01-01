import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { setHostVars } from "../internal/host-vars.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { LocalizeController } from "../i18n.js";
import { BusyController, busyStyles } from "../internal/busy.js";
import { SlotController } from "../internal/slots.js";
import { base, footerRegion, headingType } from "../internal/styles.js";
import { lightDom, resizeObserver } from "../internal/server.js";
import { emit } from "../internal/events.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-card.js";
import "#bk/i18n/parts/en/components/bk-card.js";
import "#bk/i18n/parts/de/components/bk-card.js";
const selectParts = new LateLoad(lateParts, "bk-checkbox");
class BkCard extends BkElement {
  static properties = {
    padding: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    href: {},
    label: {},
    heading: {},
    description: {},
    level: { type: Number },
    tone: { reflect: true },
    selected: { type: Boolean, reflect: true },
    selectable: { type: Boolean, reflect: true },
    selectLabel: { attribute: "select-label" },
    mediaRatio: { attribute: "media-ratio", reflect: true },
    mediaPosition: { attribute: "media-position", reflect: true, useDefault: true },
    busy: { type: Boolean, reflect: true },
    busyLabel: { attribute: "busy-label" },
    startSize: { state: true }
  };
  slots = new SlotController(this);
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  busyState = new BusyController(this, this.i18n, this.internals);
  links = new LinkController(this);
  sizes = resizeObserver(([entry]) => {
    const size = entry.borderBoxSize?.[0]?.inlineSize ?? 0;
    this.startSize = size > 0 ? size : void 0;
  });
  observed = null;
  constructor() {
    super();
    this.padding = "md";
    this.variant = "outlined";
    this.heading = "";
    this.description = "";
    this.level = 3;
    this.selected = false;
    this.selectable = false;
    this.busy = false;
    this.mediaPosition = "top";
  }
  static styles = [base, footerRegion, busyStyles, css`
    /* The host has the radius of the card too: a shadow or an outline on the host (a lifted item of bk-sortable) follows the corners. */
    :host { display: block; min-width: 0; border-radius: var(--bk-card-radius, var(--bk-radius-container, var(--bk-radius-lg))); --_bk-card-pad: var(--bk-card-padding, var(--bk-padding-container, var(--bk-space-5))); }
    /*
     * padding="none" frees the body only (a table, a list, a picture runs to the edges). The heading, the eyebrow and the
     * footer keep the padding of the card, so their text does not touch its edge.
     */
    :host([padding="none"]) { --_bk-card-region-pad: var(--_bk-card-pad); --_bk-card-region-gap: var(--bk-card-gap, var(--bk-space-3)); }
    :host([padding="none"]) .inner { padding: 0; gap: 0; }
    :host([padding="none"]) :is(.eyebrow, .header, .footer) { padding-inline: var(--_bk-card-region-pad); }
    :host([padding="none"]) .eyebrow { padding-block-start: var(--_bk-card-region-pad); }
    :host([padding="none"]) .header { padding-block: var(--_bk-card-region-pad) var(--_bk-card-region-gap); }
    :host([padding="none"]) .eyebrow:not([hidden]) + .header { padding-block-start: var(--_bk-card-region-gap); }
    :host([padding="none"]) .footer { padding-block: var(--_bk-card-region-gap) var(--_bk-card-region-pad); }
    /* A table in the free body: its first and its last column line up with the heading and the footer. */
    :host([padding="none"]) .body { --_bk-table-container-edge: var(--_bk-card-region-pad); }
    /* An accordion at an edge of the card: the border of the card is its outer line. */
    :host([padding="none"]) .body ::slotted(bk-accordion:not([variant="plain"])) { --_bk-accordion-inset-inline: var(--bk-accordion-inset, var(--bk-space-1)); }
    :host([padding="none"]) .eyebrow[hidden] + .header[hidden] + .body ::slotted(bk-accordion:first-child) { --_bk-accordion-edge-start: 0px; }
    :host([padding="none"]) .body:has(+ .footer[hidden]) ::slotted(bk-accordion:last-child) { --_bk-accordion-edge-end: 0px; }
    :host([padding="sm"]) { --_bk-card-pad: var(--bk-card-padding-sm, var(--bk-space-3)); }
    :host([padding="lg"]) { --_bk-card-pad: var(--bk-card-padding-lg, var(--bk-space-6)); }
    :host([tone="neutral"]) { --_bk-card-soft: var(--bk-neutral-soft); --_bk-card-solid: var(--bk-neutral-solid); }
    :host([tone="accent"]) { --_bk-card-soft: var(--bk-accent-soft); --_bk-card-solid: var(--bk-accent-solid); }
    :host([tone="info"]) { --_bk-card-soft: var(--bk-info-soft); --_bk-card-solid: var(--bk-info-solid); }
    :host([tone="success"]) { --_bk-card-soft: var(--bk-success-soft); --_bk-card-solid: var(--bk-success-solid); }
    :host([tone="warning"]) { --_bk-card-soft: var(--bk-warning-soft); --_bk-card-solid: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_bk-card-soft: var(--bk-danger-soft); --_bk-card-solid: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_bk-card-soft: var(--bk-attention-soft); --_bk-card-solid: var(--bk-attention-solid); }
    :host([tone]) { --_bk-card-tint: var(--bk-card-tone-bg, var(--_bk-card-soft)); }
    .card {
      display: var(--_bk-card-grid-display, flex); grid-template-rows: var(--_bk-card-grid-tracks, none); grid-row: var(--_bk-card-grid-span, auto);
      flex-direction: column; height: 100%; overflow: hidden; position: relative;
      background: var(--bk-card-bg, var(--bk-layer-raised-bg)); color: var(--bk-card-fg, var(--bk-text));
      --bk-ground: var(--bk-card-bg, var(--bk-layer-raised-bg)); --bk-ground-tint: transparent;
      border: var(--bk-card-border-width, var(--bk-border-width)) solid var(--bk-card-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-card-radius, var(--bk-radius-container, var(--bk-radius-lg))); box-shadow: var(--_bk-card-shadow);
      text-decoration: none;
      transition: box-shadow var(--bk-duration), border-color var(--bk-duration), translate var(--bk-duration) var(--bk-ease), background-clip 0s var(--bk-duration);
      transition-behavior: allow-discrete;
    }
    /* The rings: a full surface behind the card, in its radius. ::before is the ring at rest, ::after the ring of a card with
       href on hover. The border of the card gets transparent, and its background stops at the inner radius of the border.
       So the ring shows in place of the border. The browser rounds a border to whole device pixels: all sides have the same
       width at a fractional device pixel ratio. */
    :host { position: relative; isolation: isolate; --_bk-card-shadow: var(--bk-card-shadow, var(--bk-layer-raised-shadow)); }
    :host([variant="elevated"]) { --_bk-card-shadow: var(--bk-card-shadow, var(--bk-layer-overlay-shadow)); }
    :host([variant="flat"]) { --_bk-card-shadow: none; }
    :host::before, :host([href])::after {
      content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; border-radius: inherit;
      transition: opacity var(--bk-duration), box-shadow var(--bk-duration), translate var(--bk-duration) var(--bk-ease);
    }
    :host::before { background: var(--bk-card-ring, none); }
    :host([selected])::before { display: none; }
    :host([href])::after { background: var(--bk-card-ring-hover, linear-gradient(135deg, var(--bk-accent-solid), var(--bk-info-solid))); opacity: 0; }
    :host([variant="elevated"]) .card { border-color: transparent; }
    :host([variant="flat"]) .card { border-color: transparent; background: var(--bk-card-bg, var(--bk-layer-sunken-bg)); --bk-ground: var(--bk-card-bg, var(--bk-layer-sunken-bg)); }
    /* Tone: the tint lies over the layer background, so --bk-card-bg stays the base. */
    :host([tone]) .card {
      background: linear-gradient(var(--_bk-card-tint), var(--_bk-card-tint)), var(--bk-card-bg, var(--bk-layer-raised-bg));
      border-color: var(--bk-card-tone-border, color-mix(in oklab, var(--_bk-card-solid) 22%, var(--bk-line)));
      --bk-ground-tint: var(--_bk-card-tint);
    }
    :host([tone][variant="flat"]) .card { background: linear-gradient(var(--_bk-card-tint), var(--_bk-card-tint)), var(--bk-card-bg, var(--bk-layer-sunken-bg)); }
    :host([href]) .card { cursor: pointer; }
    /* The link of a card with href covers it; controls lie above it. */
    .cover { position: absolute; inset: 0; z-index: 1; border-radius: inherit; }
    .cover:focus { outline: none; }
    .cover:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* The actions and the footer sit above the link, but only their elements take the pointer: the empty area of the
       wrapper and a decorative icon let a click through to the link. */
    :host([href]) :is(.actions, .footer) { position: relative; z-index: 2; pointer-events: none; }
    :host([href]) :is(.actions, .footer) ::slotted(:not(bk-icon)) { pointer-events: auto; cursor: auto; }
    :host([href]) ::slotted([data-card-control]) { position: relative; z-index: 2; cursor: auto; }
    :host([href]) .overlay { z-index: 2; }
    @media (hover: hover) {
      :host([href]) .card:hover { box-shadow: var(--bk-card-shadow-hover, var(--bk-layer-overlay-shadow)); border-color: var(--bk-card-border-hover, var(--bk-line-mid)); }
      :host([href]:not([selected]):hover)::after { opacity: 1; }
      :host([href]:not([selected]):hover) .card, :host([href]:not([selected]):hover)::before, :host([href]:not([selected]):hover)::after {
        /* Whole device pixels: half a pixel blurs the ring and the text. snapLift() sets the size of one. */
        translate: 0 calc(-1 * round(var(--bk-card-lift-hover, var(--bk-space-0)), var(--_bk-card-device-pixel, 1px)));
      }
    }
    /* Where a ring shows, the card uncovers it. A ring of none keeps the border, and so does a card with a transparent
       background: the ring would show through the whole card. After hover the background keeps its inner radius until the
       ring is gone. The ring has the shadow in place of the card: a browser can paint a shadow one pixel below the border,
       and there it darkens the ring. */
    @media (forced-colors: none) {
      @container style(--bk-card-ring) and (not style(--bk-card-ring: none)) and (not style(--bk-card-bg: transparent)) {
        :host(:not([selected])) .card, :host(:not([selected])) .card:hover { border-color: transparent; background-clip: padding-box; box-shadow: none; }
        :host::before { box-shadow: var(--_bk-card-shadow); }
      }
    }
    @media (hover: hover) and (forced-colors: none) {
      @container (not style(--bk-card-ring-hover: none)) and (not style(--bk-card-bg: transparent)) {
        :host([href]:not([selected]):hover) .card { border-color: transparent; background-clip: padding-box; box-shadow: none; transition-delay: 0s; }
        :host([href]:not([selected]):hover)::after { box-shadow: var(--bk-card-shadow-hover, var(--bk-layer-overlay-shadow)); }
        :host([href]:not([selected]):hover)::before { box-shadow: none; }
      }
    }
    @container style(--bk-card-bg: transparent) { :host::before, :host([href])::after { display: none; } }
    @media (prefers-reduced-motion: reduce) {
      :host([href]:not([selected]):hover) .card, :host([href]:not([selected]):hover)::before, :host([href]:not([selected]):hover)::after { translate: none; }
    }
    @media (forced-colors: active) { :host::before, :host([href])::after { display: none; } }
    .card:has(> .cover:active) { box-shadow: var(--bk-card-shadow, var(--bk-layer-raised-shadow)); background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)); }
    :host([tone]) .card:has(> .cover:active) { background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)), linear-gradient(var(--_bk-card-tint), var(--_bk-card-tint)); }
    /* Selected after hover: the choice stays visible under the pointer. */
    :host([selected]) .card, :host([selected]) .card:hover {
      border-color: var(--bk-card-selected-border, var(--bk-accent-solid));
      box-shadow: 0 0 0 var(--bk-border-width) var(--bk-card-selected-border, var(--bk-accent-solid)), var(--bk-card-shadow, var(--bk-layer-raised-shadow));
    }
    @media (forced-colors: active) {
      :host([selected]) .card { border-color: Highlight; outline: var(--bk-border-width) solid Highlight; }
      :host([tone]) .card { border-color: CanvasText; }
    }
    .media {
      position: relative; overflow: hidden; aspect-ratio: var(--_bk-card-ratio, var(--bk-card-media-ratio, auto));
      background: var(--bk-card-media-bg, transparent);
    }
    /* In a round corner the border and the picture both cover a pixel in part, and the background of the card shows between
       them as a light line. The picture runs a quarter of a pixel into the border there, so the line is gone. */
    .card:has(> .media:not([hidden])) { overflow: clip; overflow-clip-margin: 0.25px; }
    /* Media beside the content: the card is a size container, so the layout follows the room of the card. */
    :host([media-position="start"]), :host([media-position="end"]) { container-type: inline-size; }
    @container (min-width: 30rem) {
      :host([media-position="start"]) .card, :host([media-position="end"]) .card { flex-direction: row; }
      :host([media-position="start"]) .media, :host([media-position="end"]) .media { flex: 0 0 var(--bk-card-media-size, 33%); align-self: flex-start; }
      :host([media-position="end"]) .media { order: 1; }
    }
    /* Media runs to the edges of the card: a picture or a video in it has no corners of its own. */
    .media { --bk-radius-container: 0px; }
    .pic::slotted(*) { display: block; width: 100%; height: 100%; object-fit: var(--bk-card-media-fit, cover); }
    /* The card has the border. A second one with square corners would show in the round corners of the card. */
    .pic::slotted(bk-surface) { border: 0; box-shadow: none; }
    .overlay {
      position: absolute; inset-block-start: var(--bk-card-overlay-inset, var(--bk-space-2));
      max-inline-size: calc(100% - 2 * var(--bk-card-overlay-inset, var(--bk-space-2)));
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-card-overlay-gap, var(--bk-space-1));
    }
    .start { inset-inline-start: var(--bk-card-overlay-inset, var(--bk-space-2)); }
    .end { inset-inline-end: var(--bk-card-overlay-inset, var(--bk-space-2)); justify-content: flex-end; }
    .overlay.bottom { inset-block: auto var(--bk-card-overlay-inset, var(--bk-space-2)); }
    .strip { position: absolute; inset-inline: 0; inset-block-end: 0; }
    :host([href]) .strip { z-index: 2; }
    /* The checkbox over a picture sits on a small plate, so it reads on any picture. */
    .select { display: inline-flex; }
    .overlay .select {
      padding: var(--bk-space-1); border-radius: var(--bk-radius-sm);
      background: var(--bk-card-select-bg, var(--bk-layer-overlay-bg)); box-shadow: var(--bk-layer-raised-shadow);
    }
    /* No line of text is beside the box, so it needs no offset to the middle of one. */
    .overlay .select::part(box) { margin-top: 0; }
    /* Revealed items: hidden until the card is hovered or holds focus. Touch screens always show them. A hidden item keeps
       its room, so the visible items do not move. Tab reaches it, the card then holds focus and shows it. */
    .overlay ::slotted(*) { transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    /* Written as "hidden, then shown on hover/focus" with positive selectors only: :not(:hover) breaks
       the state simulation in stories. */
    @media (hover: hover) {
      .overlay ::slotted([data-reveal]:not([data-reveal="false"])) { opacity: 0; pointer-events: none; }
      :host(:hover) .overlay ::slotted([data-reveal]:not([data-reveal="false"])),
      :host(:focus-within) .overlay ::slotted([data-reveal]:not([data-reveal="false"])) {
        opacity: 1; pointer-events: auto;
      }
    }
    .inner { display: var(--_bk-card-grid-display, flex); grid-template-rows: var(--_bk-card-grid-tracks, none); grid-row: var(--_bk-card-grid-span, auto);
      flex-direction: column; gap: var(--bk-card-gap, var(--bk-space-3)); padding: var(--_bk-card-pad); flex: 1; min-inline-size: 0; text-align: var(--bk-card-text-align, start);
      /* A card in a centred band keeps its own alignment: its stacks, stats and clusters start with its text. */
      --_bk-page-section-items: initial; --_bk-page-section-justify: initial; }
    /* Shared row tracks stop at the content boundary, including nested cards and grids. */
    slot { --_bk-card-grid-display: initial; --_bk-card-grid-tracks: initial; --_bk-card-grid-span: initial;
      --_bk-card-grid-header-align: initial; --_bk-card-grid-footer-margin: initial; }
    /* A heading of your own in the header slot (with a chip, a link, a second name) reads like the built-in one. */
    .heading, .titles ::slotted(:is(h1, h2, h3, h4, h5, h6, [role="heading"])) {
      margin: 0; font-size: var(--bk-card-heading-size, var(--bk-type-lead)); font-weight: var(--bk-card-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); ${headingType}
      line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading); overflow-wrap: anywhere;
    }
    /* The description sits directly under the heading, with the spacing of the titles of a chart. */
    .description {
      margin: 0; margin-block-start: var(--bk-space-0); font-size: var(--bk-card-description-size, var(--bk-type-small)); line-height: var(--bk-line-height-body);
      color: var(--bk-card-description-color, var(--bk-text-muted)); overflow-wrap: anywhere;
    }
    .eyebrow { min-width: 0; display: flex; flex-direction: column; }
    .eyebrow[hidden] { display: none; }
    /* An action with data-reveal (an arrow that says "this card opens") shows only on hover or focus; it keeps its room,
       so the heading does not wrap anew. */
    .actions ::slotted(*) { transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    /* A plain icon there is not a control: a click on it opens the card like anywhere else. */
    .actions ::slotted(bk-icon) { pointer-events: none; }
    @media (hover: hover) {
      .actions ::slotted([data-reveal]:not([data-reveal="false"])) { opacity: 0; }
      :host(:hover) .actions ::slotted([data-reveal]:not([data-reveal="false"])),
      :host(:focus-within) .actions ::slotted([data-reveal]:not([data-reveal="false"])) { opacity: 1; }
    }
    .header {
      position: relative; display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--bk-space-cluster);
      padding-block-end: var(--bk-card-header-padding-end, 0px);
    }
    /* The divider runs to the edges of the card: the card clips it. It does not depend on the padding value. */
    .header::after {
      content: ""; position: absolute; inset-inline: -100vmax; inset-block-end: 0; pointer-events: none;
      border-block-end: var(--bk-card-header-divider, none);
    }
    .footer::before {
      content: ""; position: absolute; inset-inline: -100vmax; inset-block-start: 0; pointer-events: none;
      border-block-start: var(--bk-card-footer-divider, none);
    }
    /* The heading keeps a minimum of room: before it gets narrower, the actions go under it, at the end. */
    .titles { flex: 1 1 var(--bk-card-header-min, 6rem); min-width: 0; }
    /* The visual sits on the heading's line: centred on its first line. */
    .visual {
      flex: none; display: inline-flex; align-items: center; min-block-size: var(--bk-line-height-heading);
      font-size: var(--bk-card-heading-size, var(--bk-type-lead)); color: var(--bk-card-icon-color, var(--bk-text-muted));
    }
    .visual[hidden] { display: none; }
    /* A heading alone sits on the middle of a start visual that is taller than its line, and so do the actions. A
       skeleton in the header slot stands for such a heading. Rich header content starts at the top, the visual on its
       first line. */
    .header.single { align-items: var(--_bk-card-grid-header-align, center); }
    .actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--bk-space-cluster); max-inline-size: 100%; margin-inline-start: auto; }
    /* The column of the start visual, for the rows in the body. Set on every body, so a card in a card does not take the
       column of the outer card. */
    .body { --_bk-card-start-size: initial; --_bk-card-start-gap: initial; }
    .body { --_bk-table-container-edge: 0px; flex: 1; color: var(--bk-card-body-fg, var(--bk-card-fg, var(--bk-text))); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body); }
    .footer { position: relative; padding-block-start: var(--bk-card-footer-padding-start, 0px); margin-block-start: var(--_bk-card-grid-footer-margin, auto); display: flex; flex-wrap: wrap; align-items: center; justify-content: var(--bk-card-footer-justify, flex-end); gap: var(--bk-space-cluster); }
  `];
  /** The size of a device pixel, for the lift on hover. CSS cannot read it, and the zoom of the page changes it. */
  snapLift() {
    if (this.href)
      setHostVars(this, { "--_bk-card-device-pixel": `${1 / devicePixelRatio}px` });
  }
  /** Rows line up with the header only under a start visual that is the first item of the header, with a body that has padding. */
  get alignsRows() {
    return this.slots.has("start") && !(this.selectable && !this.slots.has("media")) && this.padding !== "none";
  }
  updated(changed) {
    super.updated(changed);
    const visual = this.alignsRows ? this.shadowRoot.querySelector(".visual") : null;
    if (visual === this.observed)
      return;
    if (this.observed)
      this.sizes.unobserve(this.observed);
    this.observed = visual;
    if (visual)
      this.sizes.observe(visual);
    else
      this.startSize = void 0;
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated)
      this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
    this.observed = null;
  }
  /** Moves the focus to the link of a card with `href`. A card without `href` takes no focus, unless the app gives it a `tabindex`. */
  focus(options) {
    const link = this.renderRoot?.querySelector(".cover");
    if (link)
      link.focus(options);
    else
      super.focus(options);
  }
  /** A selectable card renders with its checkbox. */
  renderParts() {
    return this.selectable ? selectParts.start() : void 0;
  }
  onSelect(e) {
    e.stopPropagation();
    this.selected = e.target.checked;
    emit(this, "change");
  }
  render() {
    const s = this.slots;
    const media = s.has("media");
    const name = this.label || this.heading || (lightDom(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
    const select = html`<bk-checkbox class="select" part="select" .checked=${this.selected}
      aria-label=${this.selectLabel || this.i18n.t("selectItem", { item: name })} @input=${(e) => e.stopPropagation()} @change=${this.onSelect}></bk-checkbox>`;
    const selectInHeader = this.selectable && !media;
    const header = s.has("header") || s.has("actions") || s.has("start") || !!this.heading || !!this.description || selectInHeader;
    const described = !s.has("header") && !!this.description;
    const single = !s.has("header") && !described || !!lightDom(this)?.querySelector(':scope > bk-skeleton[slot="header"]');
    const content = html`
      <div class="media" part="media" ?inert=${this.busyState.inert} ?hidden=${!s.has("media")} style=${styleMap({ "--_bk-card-ratio": this.mediaRatio || void 0 })}>
        <slot name="media" class="pic"></slot>
        <div class="overlay start" part="media-start" ?hidden=${!s.has("media-start") && !(this.selectable && media)}>${this.selectable && media ? select : nothing}<slot name="media-start"></slot></div>
        <div class="overlay end" part="media-end" ?hidden=${!s.has("media-end")}><slot name="media-end"></slot></div>
        <div class="strip" part="media-bottom" ?hidden=${!s.has("media-bottom")}><slot name="media-bottom"></slot></div>
        <div class="overlay bottom start" part="media-bottom-start" ?hidden=${!s.has("media-bottom-start")}><slot name="media-bottom-start"></slot></div>
        <div class="overlay bottom end" part="media-bottom-end" ?hidden=${!s.has("media-bottom-end")}><slot name="media-bottom-end"></slot></div>
      </div>
      <div class="inner" ?inert=${this.busyState.inert} ?hidden=${!header && !s.has("") && !s.has("footer") && !s.has("eyebrow")}>
        <div class="eyebrow" part="eyebrow" ?hidden=${!s.has("eyebrow")}><slot name="eyebrow"></slot></div>
        <div class="header ${single ? "single" : ""}" part="header" ?hidden=${!header}>
          ${selectInHeader ? select : nothing}
          <div class="visual" part="start" ?hidden=${!s.has("start")}><slot name="start"></slot></div>
          <div class="titles"><slot name="header">${this.heading ? html`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : nothing}${described ? html`<p class="description" id="description" part="description">${this.description}</p>` : nothing}</slot></div>
          <div class="actions" part="actions" ?hidden=${!s.has("actions")}><slot name="actions"></slot></div>
        </div>
        <div class="body" part="body" ?hidden=${!s.has("")} style=${styleMap(this.alignsRows && this.startSize ? { "--_bk-card-start-size": `${this.startSize}px`, "--_bk-card-start-gap": "var(--bk-space-cluster)" } : {})}><slot></slot></div>
        <div class="footer" part="footer" ?hidden=${!s.has("footer")}><slot name="footer"></slot></div>
      </div>`;
    return html`<div class="card" part="base" @pointerenter=${this.snapLift}>${this.href ? html`<a class="cover" part="link" ?inert=${this.busyState.inert} href=${this.links.href(this.href)} @click=${this.links.click} aria-label=${name}
        aria-describedby=${described ? "description" : nothing}></a>` : nothing}${content}${this.busyState.veil()}</div>`;
  }
}
define("bk-card", BkCard);
export {
  BkCard
};
//# sourceMappingURL=bk-card.js.map
