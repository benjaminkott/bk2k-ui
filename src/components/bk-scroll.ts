import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { resizeObserver } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-scroll.js";
import "#bk/i18n/parts/de/components/bk-scroll.js";
import "#bk/i18n/parts/load/components/bk-scroll.js";
// end of texts

/**
 * A box that scrolls and shows that it has more content: a soft shadow is on each edge that hides content and disappears when
 * the user scrolls to the edge. Use it for lists, menus, code blocks and any content that has a fixed height or width. The shadows come
 * from CSS scroll-driven animations: there are no scroll listeners. A browser without them shows no shadow, and the area still scrolls.
 *
 * ```html
 * <bk-scroll axis="block" label="Recent files"><bk-menu-list>…</bk-menu-list></bk-scroll>
 * ```
 *
 * Give the element a height (`max-block-size`) or, for `axis="inline"`, let its container limit the width. With
 * `axis="inline"` the content keeps its natural width (`max-content`): a row of columns does not shrink. While the
 * content overflows, the scroll area is a named region. The user can focus it with Tab and scroll it with the arrow keys, Page Up and
 * Page Down. It works in right-to-left text: the inline shadows are at the inline start and end. In forced colours a hairline
 * replaces each shadow.
 *
 * Content, not a container: it draws no surface. Put it in a card or panel for one.
 *
 * i18n keys: `content` (default name of the region; `label` overrides it).
 *
 * @slot - The content that scrolls.
 * @csspart viewport - The scrolling box.
 * @cssprop --bk-scroll-shadow-size - Thickness of the shadow at an edge (default --bk-space-4).
 * @cssprop --bk-scroll-shadow-color - Colour of the shadow (default --bk-shadow-edge).
 *
 * @tag bk-scroll
 * @a11y While the content overflows, the viewport is a focusable `region` (`label`, i18n `content`), so keyboard users can scroll it. Without overflow it has no role and no Tab stop.
 */
export class BkScroll extends LitElement {
  static properties = {
    axis: { reflect: true, useDefault: true },
    label: {},
    scrolling: { state: true },
  };

  /** The direction that scrolls: `block` (default, vertical), `inline` (horizontal) or `both`. */
  declare axis: "block" | "inline" | "both";
  /** Accessible name of the region while it scrolls (default: i18n `content`). */
  declare label: string | undefined;
  private declare scrolling: boolean;

  private i18n = new LocalizeController(this);
  private sizes = resizeObserver(() => this.measure());
  private observed: Element[] = [];

  constructor() {
    super();
    this.axis = "block";
    this.scrolling = false;
  }

  static styles = [base, css`
    :host { display: block; min-width: 0; min-height: 0; --_bk-scroll-size: var(--bk-scroll-shadow-size, var(--bk-space-4)); }
    /* The frame is the scope of the two timelines the viewport names: the edges lie beside the viewport, not in it. */
    .frame { position: relative; block-size: inherit; max-block-size: inherit; min-height: 0; timeline-scope: --bk-scroll-block, --bk-scroll-inline; }
    .viewport {
      block-size: inherit; max-block-size: inherit; min-block-size: 0; overscroll-behavior: contain;
      scroll-timeline: --bk-scroll-block block, --bk-scroll-inline inline;
    }
    :host(:is([axis="block"], :not([axis]))) .viewport { overflow-block: auto; overflow-inline: hidden; }
    :host([axis="inline"]) .viewport { overflow-inline: auto; overflow-block: hidden; }
    /* Content that runs sideways keeps its natural width: it does not shrink to the width of the area (a row of columns). */
    :host([axis="inline"]) ::slotted(*) { min-inline-size: max-content; }
    :host([axis="both"]) .viewport { overflow: auto; }
    .viewport:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* The shadows: lie over the edges, never catch the pointer; shown by the scroll position (scroll-driven animation). */
    .edge { position: absolute; pointer-events: none; opacity: 0; z-index: 1; display: none; }
    :host(:is([axis="block"], [axis="both"], :not([axis]))) .edge.b { display: block; inset-inline: 0; block-size: var(--_bk-scroll-size); }
    :host(:is([axis="inline"], [axis="both"])) .edge.i { display: block; inset-block: 0; inline-size: var(--_bk-scroll-size); }
    .edge.b.start { inset-block-start: 0; background: linear-gradient(to bottom, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    .edge.b.end { inset-block-end: 0; background: linear-gradient(to top, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    .edge.i.start { inset-inline-start: 0; background: linear-gradient(to right, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    .edge.i.end { inset-inline-end: 0; background: linear-gradient(to left, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    :host(:dir(rtl)) .edge.i.start { background: linear-gradient(to left, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    :host(:dir(rtl)) .edge.i.end { background: linear-gradient(to right, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    @keyframes bk-scroll-show { to { opacity: 1; } }
    @keyframes bk-scroll-hide { from { opacity: 1; } to { opacity: 0; } }
    @supports (animation-timeline: scroll()) {
      .edge.start { animation: bk-scroll-show linear both; animation-range: 0px var(--_bk-scroll-size); }
      .edge.end { animation: bk-scroll-hide linear both; animation-range: calc(100% - var(--_bk-scroll-size)) 100%; }
      .edge.b { animation-timeline: --bk-scroll-block; }
      .edge.i { animation-timeline: --bk-scroll-inline; }
    }
    @media (forced-colors: active) {
      .edge { background: none !important; }
      .edge.b.start { border-block-start: var(--bk-border-width) solid CanvasText; block-size: 0; }
      .edge.b.end { border-block-end: var(--bk-border-width) solid CanvasText; block-size: 0; }
      .edge.i.start { border-inline-start: var(--bk-border-width) solid CanvasText; inline-size: 0; }
      .edge.i.end { border-inline-end: var(--bk-border-width) solid CanvasText; inline-size: 0; }
    }
  `];

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
    this.observed = [];
  }

  protected firstUpdated() {
    this.observe();
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // A reconnected element observes again (disconnect dropped the observations).
    if (this.isConnected && !this.observed.length) this.observe();
  }

  /** The viewport and the slotted content: either changing size can start or end overflow. */
  private observe() {
    const viewport = this.renderRoot.querySelector(".viewport");
    const slot = this.renderRoot.querySelector<HTMLSlotElement>("slot");
    if (!viewport || !slot) return;
    const next = [viewport, ...slot.assignedElements()];
    for (const el of this.observed) if (!next.includes(el)) this.sizes.unobserve(el);
    for (const el of next) if (!this.observed.includes(el)) this.sizes.observe(el);
    this.observed = next;
  }

  private measure() {
    const v = this.renderRoot.querySelector(".viewport");
    const scrolling = !!v && (v.scrollHeight > v.clientHeight + 1 || v.scrollWidth > v.clientWidth + 1);
    if (scrolling !== this.scrolling) this.scrolling = scrolling;
  }

  render() {
    return html`<div class="frame"><div class="viewport" part="viewport" tabindex=${this.scrolling ? "0" : nothing} role=${this.scrolling ? "region" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}><slot @slotchange=${this.observe}></slot></div>
      <span class="edge b start"></span><span class="edge b end"></span><span class="edge i start"></span><span class="edge i end"></span></div>`;
  }
}

define("bk-scroll", BkScroll);

declare global {
  interface HTMLElementTagNameMap { "bk-scroll": BkScroll; }
}
