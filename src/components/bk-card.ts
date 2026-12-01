import { LitElement, css, html, nothing } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { BusyController, busyStyles } from "../internal/busy.js";
import { SlotController } from "../internal/slots.js";
import { base, footerRegion, headingType } from "../internal/styles.js";

/**
 * A surface that groups related content. Fill the slots you need; empty ones take no space.
 *
 * With `href` the whole card is a link: a link covers the card, so a click anywhere opens it. Its
 * name is `label`, else the heading, else the card's text. Buttons can still sit on the card: the
 * header `actions`, the `footer`, the media overlays and body elements with `data-card-control` (a
 * scrolling list, a form) lie above the link and work on their own. Tab reaches the link first. For
 * a plain title set `heading` (and `level`); the `header` slot takes rich markup instead.
 *
 * Media: `media-ratio` fixes the aspect ratio of the media region (the media covers it).
 * `media-start` and `media-end` put badges or buttons in the top corners over the media,
 * `media-bottom-start` and `media-bottom-end` in the bottom corners. With `reveal` all overlay
 * items show only while the card is hovered or holds focus (always on touch screens). One item
 * opts in with `data-reveal` (the card has no `reveal`) or out with `data-reveal="false"` (the
 * card has `reveal`): a favourite star stays, the delete button next to it shows on hover.
 * A hidden item takes no space, so a visible item sits flush in the corner. It stays in the Tab
 * order: when it gets focus, the card holds focus and shows it.
 *
 * A linked card says that it opens with an arrow in `actions` that has `data-reveal`
 * (`<bk-icon slot="actions" name="arrow-forward" data-reveal>`): it shows on hover or focus and
 * keeps its room, so the heading never wraps anew; a click on it opens the card.
 *
 * `tone` tints the card (soft background, tone border), `selected` marks a chosen card in a grid
 * of cards. There is no coloured bar on one edge: a card shows its meaning with its whole border.
 * `selected` is visual only. Give the state to assistive technology too: an `aria-selected` row or option,
 * `aria-current`, or the name.
 *
 * `busy` marks a card that reloads (a filter changed): the content stays, a veil with a spinner covers it and it
 * cannot be used until the new data is there. The veil shows after `--bk-loading-delay` (a fast reload does not
 * flash) and stays at least `--bk-loading-min`. The card sets `aria-busy` at once and announces the text (`busy-label`) once.
 *
 * @slot media - Full-bleed media on top (image, video, preview).
 * @slot media-start - Badges or buttons over the top start corner of the media.
 * @slot media-end - Badges or buttons over the top end corner of the media.
 * @slot media-bottom-start - Badges or buttons over the bottom start corner of the media.
 * @slot media-bottom-end - Badges or buttons over the bottom end corner of the media.
 * @slot start - Leading visual of the header, before the heading: a `<bk-icon>` or `<bk-icon-tile>` that shows what the card is about.
 * @slot eyebrow - A row above the heading: what the card belongs to (a project and its path, a category), a status at its
 *   end with a `<bk-bar>`. Not interactive: with `href` a click there opens the card.
 * @slot header - Rich title content (a heading with a chip, a link). Replaces `heading`. A heading
 *   element (`h1`–`h6`, `role="heading"`) in it gets the card's heading type.
 * @slot actions - Buttons or chips at the end of the header row.
 * @slot - Body.
 * @slot footer - Bottom row: actions sit at the end; block content (`div`, `p`, `bk-stack`,
 *   `bk-bar`) fills the row. Something at the start and actions at the end: `<bk-bar slot="footer">`.
 * @csspart base - The card box.
 * @csspart busy - The veil of a `busy` card.
 * @csspart link - The link that covers a card with `href`.
 * @csspart media - Media wrapper.
 * @csspart media-start - Wrapper of the `media-start` overlay.
 * @csspart media-end - Wrapper of the `media-end` overlay.
 * @csspart media-bottom-start - Wrapper of the `media-bottom-start` overlay.
 * @csspart media-bottom-end - Wrapper of the `media-bottom-end` overlay.
 * @csspart eyebrow - The row above the header.
 * @csspart header - Header row (title and actions).
 * @csspart start - Wrapper of the `start` visual in the header row.
 * @csspart actions - Actions wrapper in the header row.
 * @csspart heading - The heading rendered from `heading`.
 * @csspart body - Body wrapper.
 * @csspart footer - Footer wrapper.
 * @cssprop --bk-card-bg - Background (default --bk-layer-raised-bg; `flat`: --bk-layer-sunken-bg).
 * @cssprop --bk-card-fg - Text colour (default --bk-text).
 * @cssprop --bk-card-body-fg - Body text colour (default --bk-card-fg). Set it to --bk-text-muted for description-style cards.
 * @cssprop --bk-card-border - Border colour (default --bk-layer-raised-border).
 * @cssprop --bk-card-border-width - Border width (default 1px).
 * @cssprop --bk-card-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-card-shadow - Shadow (default --bk-layer-raised-shadow; `elevated`: --bk-layer-overlay-shadow).
 * @cssprop --bk-card-shadow-hover - Shadow of interactive cards on hover (default --bk-layer-overlay-shadow).
 * @cssprop --bk-card-border-hover - Border colour of interactive cards on hover (default --bk-line-mid).
 * @cssprop --bk-card-padding - Inner padding of `padding="md"`, the default (default --bk-space-5).
 * @cssprop --bk-card-padding-sm - Inner padding of `padding="sm"` (default --bk-space-3).
 * @cssprop --bk-card-padding-lg - Inner padding of `padding="lg"` (default --bk-space-8).
 * @cssprop --bk-card-media-ratio - Aspect ratio of the media region (default auto; `media-ratio` sets it per card).
 * @cssprop --bk-card-media-fit - object-fit of the media in a fixed ratio (default cover; contain shows all of it).
 * @cssprop --bk-card-media-bg - Background behind the media (default transparent).
 * @cssprop --bk-card-overlay-inset - Distance of the media overlays from the media edges (default --bk-space-2).
 * @cssprop --bk-card-overlay-gap - Gap between items in a media overlay (default --bk-space-1).
 * @cssprop --bk-card-tone-bg - Tint over the background with `tone` (default --bk-{tone}-soft).
 * @cssprop --bk-card-tone-border - Border colour with `tone` (default 22 % of --bk-{tone}-solid mixed into --bk-line).
 * @cssprop --bk-card-selected-border - Border and ring colour of a `selected` card (default --bk-accent-solid).
 * @cssprop --bk-card-gap - Gap between header, body and footer (default --bk-space-3).
 * @cssprop --bk-card-header-divider - Line under the header, edge to edge (a border value; default none).
 * @cssprop --bk-card-header-min - Room the heading keeps beside the actions; with less, the actions go under it (default 6rem).
 * @cssprop --bk-card-header-padding-end - Space between header content and that line (default 0).
 * @cssprop --bk-card-footer-divider - Line over the footer, edge to edge (a border value; default none).
 * @cssprop --bk-card-footer-padding-start - Space between that line and the footer content (default 0).
 * @cssprop --bk-card-heading-size - Heading size (default --bk-type-lead).
 * @cssprop --bk-card-heading-weight - Heading weight (default --bk-weight-semibold).
 * @cssprop --bk-card-icon-color - Colour of an icon in the `start` slot (default --bk-text-muted).
 * @cssprop --bk-busy-bg - Veil of a `busy` card (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-busy-fg - Spinner colour of the veil (default --bk-text-muted).
 *
 * @tag bk-card
 */
export class BkCard extends LitElement {
  static properties = {
    padding: { reflect: true },
    variant: { reflect: true },
    href: {},
    label: {},
    interactive: { type: Boolean, reflect: true },
    heading: {},
    level: { type: Number },
    tone: { reflect: true },
    selected: { type: Boolean, reflect: true },
    mediaRatio: { attribute: "media-ratio", reflect: true },
    reveal: { type: Boolean, reflect: true },
    busy: { type: Boolean, reflect: true },
    busyLabel: { attribute: "busy-label" },
  };

  /** Inner padding: `none`, `sm`, `md` (default), `lg`. */
  declare padding: "none" | "sm" | "md" | "lg";
  /** `outlined` (default), `elevated` (shadow, no border), `flat` (subtle fill, no border). */
  declare variant: "outlined" | "elevated" | "flat";
  /** Turns the whole card into a link. */
  declare href: string | undefined;
  /** Name of the link of a card with `href` (default: the heading, else the card's text). */
  declare label: string | undefined;
  /** Hover/press feedback for cards that react to clicks without href. */
  declare interactive: boolean;
  /** Plain-text heading shown in the header region (the `header` slot overrides it). */
  declare heading: string;
  /** Heading level of `heading` (default 3). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** Tints the card: soft background and tone border. Unset (default): no tint. */
  declare tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention" | undefined;
  /** Marks the card as chosen: accent border and ring. */
  declare selected: boolean;
  /** Aspect ratio of the media region, a CSS aspect-ratio (`4/3`, `16/9`, `1`). */
  declare mediaRatio: string | undefined;
  /** All media overlay items show only on hover or focus (an item with `data-reveal="false"` stays). Default: always visible. */
  declare reveal: boolean;
  /** The content reloads: a veil with a spinner covers it and it is inert. The veil waits for `--bk-loading-delay`. */
  declare busy: boolean;
  /** Text announced when the veil shows (default: i18n `loading`). */
  declare busyLabel: string | undefined;

  private slots = new SlotController(this);
  private busyState = new BusyController(this, new LocalizeController(this));

  constructor() {
    super();
    this.padding = "md";
    this.variant = "outlined";
    this.interactive = false;
    this.heading = "";
    this.level = 3;
    this.selected = false;
    this.reveal = false;
    this.busy = false;
  }

  static styles = [base, footerRegion, busyStyles, css`
    :host { display: block; min-width: 0; --_bk-card-pad: var(--bk-card-padding, var(--bk-padding-container, var(--bk-space-5))); }
    :host([padding="none"]) { --_bk-card-pad: 0px; }
    :host([padding="sm"]) { --_bk-card-pad: var(--bk-card-padding-sm, var(--bk-space-3)); }
    :host([padding="lg"]) { --_bk-card-pad: var(--bk-card-padding-lg, var(--bk-space-8)); }
    :host([tone="neutral"]) { --_bk-card-soft: var(--bk-neutral-soft); --_bk-card-solid: var(--bk-neutral-solid); }
    :host([tone="accent"]) { --_bk-card-soft: var(--bk-accent-soft); --_bk-card-solid: var(--bk-accent-solid); }
    :host([tone="info"]) { --_bk-card-soft: var(--bk-info-soft); --_bk-card-solid: var(--bk-info-solid); }
    :host([tone="success"]) { --_bk-card-soft: var(--bk-success-soft); --_bk-card-solid: var(--bk-success-solid); }
    :host([tone="warning"]) { --_bk-card-soft: var(--bk-warning-soft); --_bk-card-solid: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_bk-card-soft: var(--bk-danger-soft); --_bk-card-solid: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_bk-card-soft: var(--bk-attention-soft); --_bk-card-solid: var(--bk-attention-solid); }
    :host([tone]) { --_bk-card-tint: var(--bk-card-tone-bg, var(--_bk-card-soft)); }
    .card {
      display: flex; flex-direction: column; height: 100%; overflow: hidden; position: relative;
      background: var(--bk-card-bg, var(--bk-layer-raised-bg)); color: var(--bk-card-fg, var(--bk-text));
      border: var(--bk-card-border-width, var(--bk-border-width)) solid var(--bk-card-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-card-radius, var(--bk-radius-container, var(--bk-radius-lg))); box-shadow: var(--bk-card-shadow, var(--bk-layer-raised-shadow));
      text-decoration: none; transition: box-shadow var(--bk-duration), border-color var(--bk-duration);
    }
    :host([variant="elevated"]) .card { border-color: transparent; box-shadow: var(--bk-card-shadow, var(--bk-layer-overlay-shadow)); }
    :host([variant="flat"]) .card { border-color: transparent; box-shadow: none; background: var(--bk-card-bg, var(--bk-layer-sunken-bg)); }
    /* Tone: the tint lies over the layer background, so --bk-card-bg stays the base. */
    :host([tone]) .card {
      background: linear-gradient(var(--_bk-card-tint), var(--_bk-card-tint)), var(--bk-card-bg, var(--bk-layer-raised-bg));
      border-color: var(--bk-card-tone-border, color-mix(in oklab, var(--_bk-card-solid) 22%, var(--bk-line)));
    }
    :host([tone][variant="flat"]) .card { background: linear-gradient(var(--_bk-card-tint), var(--_bk-card-tint)), var(--bk-card-bg, var(--bk-layer-sunken-bg)); }
    :host([href]) .card, :host([interactive]) .card { cursor: pointer; }
    /* The link of a card with href covers it; controls lie above it. */
    .cover { position: absolute; inset: 0; z-index: 1; border-radius: inherit; }
    .cover:focus { outline: none; }
    .cover:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([href]) :is(.actions, .footer), :host([href]) ::slotted([data-card-control]) { position: relative; z-index: 2; cursor: auto; }
    :host([href]) .overlay { z-index: 2; }
    @media (hover: hover) {
      :host([href]) .card:hover, :host([interactive]) .card:hover { box-shadow: var(--bk-card-shadow-hover, var(--bk-layer-overlay-shadow)); border-color: var(--bk-card-border-hover, var(--bk-line-mid)); }
    }
    .card:has(> .cover:active), :host([interactive]) .card:active { box-shadow: var(--bk-card-shadow, var(--bk-layer-raised-shadow)); background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)); }
    :host([tone]) .card:has(> .cover:active), :host([tone][interactive]) .card:active { background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)), linear-gradient(var(--_bk-card-tint), var(--_bk-card-tint)); }
    /* Selected after hover: the choice stays visible under the pointer. */
    :host([selected]) .card, :host([selected]) .card:hover {
      border-color: var(--bk-card-selected-border, var(--bk-accent-solid));
      box-shadow: 0 0 0 var(--bk-border-width) var(--bk-card-selected-border, var(--bk-accent-solid)), var(--bk-card-shadow, var(--bk-layer-raised-shadow));
    }
    @media (forced-colors: active) {
      :host([selected]) .card { border-color: Highlight; outline: var(--bk-border-width) solid Highlight; }
      :host([tone]) .card { border-color: CanvasText; }
    }
    .media { position: relative; overflow: hidden; aspect-ratio: var(--_bk-card-ratio, var(--bk-card-media-ratio, auto)); background: var(--bk-card-media-bg, transparent); }
    .pic::slotted(*) { display: block; width: 100%; height: 100%; object-fit: var(--bk-card-media-fit, cover); }
    .overlay {
      position: absolute; max-inline-size: calc(100% - 2 * var(--bk-card-overlay-inset, var(--bk-space-2)));
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-card-overlay-gap, var(--bk-space-1));
    }
    .top { inset-block-start: var(--bk-card-overlay-inset, var(--bk-space-2)); }
    .bottom { inset-block-end: var(--bk-card-overlay-inset, var(--bk-space-2)); flex-wrap: wrap-reverse; }
    .start { inset-inline-start: var(--bk-card-overlay-inset, var(--bk-space-2)); }
    .end { inset-inline-end: var(--bk-card-overlay-inset, var(--bk-space-2)); justify-content: flex-end; }
    /* Revealed items: hidden until the card is hovered or holds focus. Touch screens always show them.
       A hidden item leaves the flow (absolute), so the visible items sit flush in the corner. It stays
       focusable: Tab reaches it, the card then holds focus and shows it. */
    .overlay ::slotted(*) { transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    /* Written as "hidden, then shown on hover/focus" with positive selectors only: :not(:hover) breaks
       the state simulation in stories. */
    @media (hover: hover) {
      .overlay ::slotted([data-reveal]:not([data-reveal="false"])),
      :host([reveal]) .overlay ::slotted(:not([data-reveal="false"])) {
        position: absolute; opacity: 0; pointer-events: none;
      }
      :host(:hover) .overlay ::slotted([data-reveal]:not([data-reveal="false"])),
      :host(:focus-within) .overlay ::slotted([data-reveal]:not([data-reveal="false"])),
      :host([reveal]:hover) .overlay ::slotted(:not([data-reveal="false"])),
      :host([reveal]:focus-within) .overlay ::slotted(:not([data-reveal="false"])) {
        position: static; opacity: 1; pointer-events: auto;
      }
    }
    .inner { display: flex; flex-direction: column; gap: var(--bk-card-gap, var(--bk-space-3)); padding: var(--_bk-card-pad); flex: 1; }
    /* A heading of your own in the header slot (with a chip, a link, a second name) reads like the built-in one. */
    .heading, .titles ::slotted(:is(h1, h2, h3, h4, h5, h6, [role="heading"])) {
      margin: 0; font-size: var(--bk-card-heading-size, var(--bk-type-lead)); font-weight: var(--bk-card-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); ${headingType}
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading); overflow-wrap: anywhere;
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
      flex: none; display: inline-flex; align-items: center; min-block-size: calc(1em * var(--bk-leading-heading));
      font-size: var(--bk-card-heading-size, var(--bk-type-lead)); color: var(--bk-card-icon-color, var(--bk-text-muted));
    }
    .visual[hidden] { display: none; }
    /* A heading alone sits on the middle of a start visual that is taller than its line, and so do the actions. A
       skeleton in the header slot stands for such a heading. Rich header content starts at the top, the visual on its
       first line. */
    .header.single { align-items: center; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--bk-space-cluster); max-inline-size: 100%; margin-inline-start: auto; }
    .body { flex: 1; color: var(--bk-card-body-fg, var(--bk-card-fg, var(--bk-text))); font-size: var(--bk-type-body); line-height: var(--bk-leading-body); }
    .footer { position: relative; padding-block-start: var(--bk-card-footer-padding-start, 0px); margin-block-start: auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--bk-space-cluster); }
  `];

  render() {
    const s = this.slots;
    const header = s.has("header") || s.has("actions") || s.has("start") || !!this.heading;
    const single = !s.has("header") || !!this.querySelector(':scope > bk-skeleton[slot="header"]');
    const content = html`
      <div class="media" part="media" ?inert=${this.busyState.inert} ?hidden=${!s.has("media")} style=${styleMap({ "--_bk-card-ratio": this.mediaRatio || undefined })}>
        <slot name="media" class="pic"></slot>
        <div class="overlay top start" part="media-start" ?hidden=${!s.has("media-start")}><slot name="media-start"></slot></div>
        <div class="overlay top end" part="media-end" ?hidden=${!s.has("media-end")}><slot name="media-end"></slot></div>
        <div class="overlay bottom start" part="media-bottom-start" ?hidden=${!s.has("media-bottom-start")}><slot name="media-bottom-start"></slot></div>
        <div class="overlay bottom end" part="media-bottom-end" ?hidden=${!s.has("media-bottom-end")}><slot name="media-bottom-end"></slot></div>
      </div>
      <div class="inner" ?inert=${this.busyState.inert} ?hidden=${!header && !s.has("") && !s.has("footer") && !s.has("eyebrow")}>
        <div class="eyebrow" part="eyebrow" ?hidden=${!s.has("eyebrow")}><slot name="eyebrow"></slot></div>
        <div class="header ${single ? "single" : ""}" part="header" ?hidden=${!header}>
          <div class="visual" part="start" ?hidden=${!s.has("start")}><slot name="start"></slot></div>
          <div class="titles"><slot name="header">${this.heading
            ? html`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>`
            : nothing}</slot></div>
          <div class="actions" part="actions" ?hidden=${!s.has("actions")}><slot name="actions"></slot></div>
        </div>
        <div class="body" part="body" ?hidden=${!s.has("")}><slot></slot></div>
        <div class="footer" part="footer" ?hidden=${!s.has("footer")}><slot name="footer"></slot></div>
      </div>`;
    const name = this.label || this.heading || (this.textContent ?? "").replace(/\s+/g, " ").trim();
    return html`<div class="card" part="base">${this.href
      ? html`<a class="cover" part="link" ?inert=${this.busyState.inert} href=${this.href} aria-label=${name}></a>` : nothing}${content}${this.busyState.veil()}</div>`;
  }
}

define("bk-card", BkCard);

declare global {
  interface HTMLElementTagNameMap { "bk-card": BkCard; }
}
