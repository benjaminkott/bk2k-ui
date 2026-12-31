import { headingText } from "../internal/heading-text.js";
import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, headingType } from "../internal/styles.js";

/**
 * Top of a page or view: optional breadcrumbs and eyebrow, the page heading, a description,
 * badges and meta next to or under it, and actions on the right. Empty slots take no space.
 * In narrow containers the actions wrap under the heading.
 *
 * **Large title that collapses (`snap`).** With `snap` the header watches itself. When it scrolls out of view
 * (an `IntersectionObserver`, no scroll listener), it sets `collapsed` and fires `toggle` (a `ToggleEvent`; `newState` is
 * `closed` when collapsed and `open` when in view again; it does not bubble). A `<bk-shell-app>` receives the event and shows the
 * heading in its own header with a fade, so the reader sees the context. The header itself is never sticky and
 * nothing in it moves: the page height does not change. With reduced motion the title appears without the fade.
 *
 * ```html
 * <bk-page-header heading="Orders" description="42 open" snap></bk-page-header>
 * ```
 *
 * @tag bk-page-header
 * @fires {ToggleEvent} toggle - With `snap`: the header leaves the view (`newState` "closed") or returns ("open"). A `ToggleEvent`; does not bubble.
 * @slot breadcrumbs - Navigation above the heading; put a `<bk-breadcrumbs>` here (it has its own nav landmark). The region is a row: a control before the trail (a toggle of the navigation) keeps its width, and the trail fills the rest.
 * @slot start - Leading visual beside heading and description: an icon tile, an avatar.
 * @slot heading - Rich heading instead of the `heading` attribute.
 * @slot badges - Chips next to the heading.
 * @slot - Description text (alternative to `description`).
 * @slot meta - Secondary info row (owner, dates, counts).
 * @slot actions - Buttons on the right.
 * @csspart base - The wrapper.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart actions - The actions container.
 * @cssprop --bk-page-header-start-gap - Space between the `start` visual and the titles (default --bk-space-3).
 * @cssprop --bk-page-header-gap - Space between the breadcrumbs and the rest (default --bk-space-2).
 * @cssprop --bk-page-header-title-gap - Space between eyebrow, heading, description and meta (default --bk-space-1).
 * @cssprop --bk-page-header-title-gap-page - The same at level 1 only, the start of a page (default --bk-page-header-title-gap).
 * @cssprop --bk-page-header-eyebrow-size - Text size of the eyebrow (default --bk-type-eyebrow).
 * @cssprop --bk-page-header-eyebrow-color - Text colour of the eyebrow (default --bk-text-muted; --bk-accent-text gives it the accent).
 * @cssprop --bk-page-header-description-size - Text size of the description (default --bk-type-body).
 * @cssprop --bk-page-header-description-size-page - The same at level 1 only (default --bk-page-header-description-size).
 * @cssprop --bk-page-header-description-color - Text colour of the description (default --bk-text-muted).
 * @cssprop --bk-page-header-heading-size - Heading size (default by `level`: --bk-type-page, --bk-type-h3 from level 2).
 * @cssprop --bk-page-header-heading-size-page - Heading size at level 1 only (default --bk-page-header-heading-size).
 * @cssprop --bk-page-header-measure - Maximum line length of the description (default --bk-measure-subtitle).
 * @cssprop --bk-page-header-min-measure - Shortest line of the description beside the actions; with less room the actions move below the titles (default 40ch).
 * @cssprop --bk-page-header-heading-weight - Heading weight (default --bk-weight-semibold).
 * @cssprop --bk-page-header-heading-weight-page - Heading weight at level 1 only (default --bk-page-header-heading-weight).
 * @cssprop --bk-page-header-padding - Padding around everything (default 0).
 * @cssprop --bk-page-header-padding-page - The same at level 1 only (default --bk-page-header-padding).
 * @cssprop --bk-page-header-border - Bottom border (default none; `divider` sets 1px --bk-line).
 * @cssprop --bk-page-header-divider-gap - Space above the divider line (default --bk-space-5).
 * @a11y The heading is a `heading` of `level` (default 1). A native heading in the `heading` slot replaces it. A `<bk-breadcrumbs>` in the `breadcrumbs` slot has its own `navigation` landmark.
 */
export class BkPageHeader extends BkElement {
  static properties = {
    heading: {},
    description: {},
    eyebrow: {},
    level: { type: Number, reflect: true, useDefault: true },
    divider: { type: Boolean, reflect: true },
    snap: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
  };

  /** Page heading (the `heading` slot takes rich markup instead). */
  declare heading: string;
  /** Text under the heading (the default slot takes rich markup instead). */
  declare description: string;
  /** Small uppercase line above the heading (section or object type). */
  declare eyebrow: string;
  /** Heading level (default 1). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** Draws a line under the header. */
  declare divider: boolean;
  /** The heading collapses into the shell header when the page header scrolls out of view. */
  declare snap: boolean;
  /** Reflected while `snap` is set and the header is out of view above the viewport. Read-only. */
  declare collapsed: boolean;
  private slots = new SlotController(this);
  private watcher?: IntersectionObserver;

  constructor() {
    super();
    this.heading = "";
    this.description = "";
    this.eyebrow = "";
    this.level = 1;
    this.divider = false;
    this.snap = false;
    this.collapsed = false;
  }

  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText(): string {
    return headingText(this);
  }

  private watch() {
    this.watcher?.disconnect();
    this.watcher = undefined;
    if (!this.snap || typeof IntersectionObserver === "undefined") {
      if (this.collapsed) this.collapsed = false;
      return;
    }
    this.watcher = new IntersectionObserver(([entry]) => {
      // Out of view above the viewport (not below it): the reader scrolled past.
      const collapsed = !entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0) + 1;
      if (collapsed === this.collapsed) return;
      this.collapsed = collapsed;
      emitToggle(this, !collapsed);
    });
    this.watcher.observe(this);
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this.watch();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.watcher?.disconnect();
    this.watcher = undefined;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("snap") && (this.snap || changed.get("snap") !== undefined)) this.watch();
    else if (!this.watcher && this.snap) this.watch();
  }

  static styles = [base, css`
    /* Level 1 is the start of a page: the tokens with the suffix -page set it alone. Levels 2 to 6 read the plain tokens. */
    :host {
      display: block; container-type: inline-size;
      --_bk-page-header-size: var(--bk-page-header-heading-size-page, var(--bk-page-header-heading-size, var(--bk-type-page)));
      --_bk-page-header-weight: var(--bk-page-header-heading-weight-page, var(--bk-page-header-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))));
      --_bk-page-header-desc-size: var(--bk-page-header-description-size-page, var(--bk-page-header-description-size, var(--bk-type-body)));
      --_bk-page-header-title-gap: var(--bk-page-header-title-gap-page, var(--bk-page-header-title-gap, var(--bk-space-1)));
      --_bk-page-header-pad: var(--bk-page-header-padding-page, var(--bk-page-header-padding, 0));
    }
    .wrap {
      display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-page-header-gap, var(--bk-space-2)); padding: var(--_bk-page-header-pad);
      border-bottom: var(--bk-page-header-border, none);
    }
    :host([divider]) .wrap { border-bottom: var(--bk-page-header-border, var(--bk-border-width) solid var(--bk-line)); padding-bottom: var(--bk-page-header-divider-gap, var(--bk-space-5)); }
    /* The breadcrumbs region is a row: a control before the trail (a toggle of the navigation) keeps its width, the trail takes the rest. */
    .crumbs { display: flex; align-items: center; gap: var(--bk-space-cluster); min-width: 0; font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
    .crumbs ::slotted(*) { flex: none; }
    .crumbs ::slotted(:is(bk-breadcrumbs, nav)) { flex: 1 1 auto; min-width: 0; }
    .main { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: var(--bk-space-3) var(--bk-space-6); }
    /* A heading alone: the actions sit on its middle, not on its top edge. */
    .main:has(> .lead:not(.stacked)) { align-items: center; }
    /* The start visual stands in the row of the heading and sits on its middle; eyebrow, description and meta
       line up with the heading in the column beside it. */
    .lead {
      display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; min-width: 0; flex: 1 1 320px;
      column-gap: var(--bk-page-header-start-gap, var(--bk-space-3)); row-gap: var(--_bk-page-header-title-gap);
    }
    .lead.with-start { grid-template-columns: auto minmax(0, 1fr); }
    .lead.with-start .titles > * { grid-column: 2; }
    .lead.with-start .titles > .row { align-self: center; }
    .start { display: inline-flex; grid-column: 1; grid-row: 1; align-self: center; }
    .lead.eyebrowed .start { grid-row: 2; }
    /* A description keeps lines of a readable length: when the actions leave it less than about 40 characters
       (or less than a shorter description needs on one line), they move below the titles. */
    .lead.described {
      flex-basis: min(100%, var(--bk-page-header-min-measure, 40ch));
      flex-basis: calc-size(max-content, min(size, 100%, var(--bk-page-header-min-measure, 40ch)));
    }
    .titles { display: contents; }
    .eyebrow { font-family: var(--bk-font-label, inherit); font-size: var(--bk-page-header-eyebrow-size, var(--bk-type-eyebrow)); font-weight: var(--bk-weight-semibold); letter-spacing: var(--bk-tracking-label); text-transform: uppercase; color: var(--bk-page-header-eyebrow-color, var(--bk-text-muted)); }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2) var(--bk-space-3); min-width: 0; }
    :host([level="2"]), :host([level="3"]), :host([level="4"]), :host([level="5"]), :host([level="6"]) {
      --_bk-page-header-size: var(--bk-page-header-heading-size, var(--bk-type-h3));
      --_bk-page-header-weight: var(--bk-page-header-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      --_bk-page-header-desc-size: var(--bk-page-header-description-size, var(--bk-type-body));
      --_bk-page-header-title-gap: var(--bk-page-header-title-gap, var(--bk-space-1));
      --_bk-page-header-pad: var(--bk-page-header-padding, 0);
    }
    .heading, ::slotted([slot="heading"]) {
      margin: 0; font-size: var(--_bk-page-header-size);
      font-weight: var(--_bk-page-header-weight); ${headingType} line-height: var(--bk-line-height-heading);
      letter-spacing: var(--bk-tracking-heading); color: var(--bk-text-heading); overflow-wrap: anywhere;
    }
    .desc { margin: 0; max-width: var(--bk-page-header-measure, var(--bk-measure-subtitle)); color: var(--bk-page-header-description-color, var(--bk-text-muted)); font-size: var(--_bk-page-header-desc-size); line-height: var(--bk-line-height-body); }
    .meta { display: flex; flex-wrap: wrap; gap: var(--bk-space-2) var(--bk-space-4); font-size: var(--bk-text-sm); color: var(--bk-text-muted); }
    /* The actions are never wider than the header: a row that adapts (bk-overflow) gets the width to measure. */
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); min-width: 0; max-width: 100%; }
    /* A narrow header: the actions of a header with a description have a row of their own. Beside a heading alone they
       stay in its line while both fit. */
    @container (max-width: 520px) {
      .lead.stacked + .actions { width: 100%; }
      .lead:not(.stacked) { flex-basis: auto; }
    }
  `];

  render() {
    const s = this.slots;
    return html`<div class="wrap" part="base">
      <div class="crumbs" ?hidden=${!s.has("breadcrumbs")}><slot name="breadcrumbs"></slot></div>
      <div class="main">
        <div class="lead ${this.eyebrow || this.description || s.has("") || s.has("meta") ? "stacked" : ""} ${this.description || s.has("") ? "described" : ""} ${s.has("start") ? "with-start" : ""} ${this.eyebrow ? "eyebrowed" : ""}">
        <div class="start" ?hidden=${!s.has("start")}><slot name="start"></slot></div>
        <div class="titles">
          ${this.eyebrow ? html`<div class="eyebrow">${this.eyebrow}</div>` : nothing}
          <div class="row">
            <slot name="heading">${this.heading
              ? html`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>`
              : nothing}</slot>
            <span class="row" ?hidden=${!s.has("badges")}><slot name="badges"></slot></span>
          </div>
          ${this.description ? html`<p class="desc" part="description">${this.description}</p>` : nothing}
          <div class="desc" ?hidden=${!s.has("")}><slot></slot></div>
          <div class="meta" ?hidden=${!s.has("meta")}><slot name="meta"></slot></div>
        </div>
        </div>
        <div class="actions" part="actions" ?hidden=${!s.has("actions")}><slot name="actions"></slot></div>
      </div>
    </div>`;
  }
}

define("bk-page-header", BkPageHeader);

declare global {
  interface HTMLElementTagNameMap { "bk-page-header": BkPageHeader; }
}
