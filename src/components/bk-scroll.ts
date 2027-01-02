import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { resizeObserver } from "../internal/server.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-scroll.js";
import "#bk/i18n/parts/de/components/bk-scroll.js";
// end of texts

/**
 * A box that scrolls and shows that it has more content: the content fades out at each edge that hides more of it. The fade
 * disappears when the user scrolls to the edge. Use it for lists, menus, code blocks and any content that has a fixed height or width. CSS scroll-driven
 * animations control the fades: there are no scroll listeners. A browser without them shows no fade, and the area still scrolls.
 *
 * ```html
 * <bk-scroll axis="block" label="Recent files"><bk-menu-list>…</bk-menu-list></bk-scroll>
 * ```
 *
 * Give the element a height (`max-block-size`) or, for `axis="inline"`, let its container limit the width. With
 * `axis="inline"` the content keeps its natural width (`max-content`): a row of columns does not shrink. While the
 * content overflows, the scroll area is a named region. The user can focus it with Tab and scroll it with the arrow keys, Page Up and
 * Page Down. It works in right-to-left text: the inline fades are at the inline start and end. In forced colours a hairline
 * replaces each fade.
 *
 * Content, not a container: it draws no surface. Put it in a card or panel for one.
 *
 * i18n keys: `content` (default name of the region; `label` overrides it).
 *
 * @slot - The content that scrolls.
 * @csspart viewport - The scrolling box.
 * @cssprop --bk-scroll-fade-size - Length of the fade at an edge that hides content (default --bk-space-8).
 *
 * @tag bk-scroll
 * @a11y While the content overflows, the viewport is a focusable `region` (`label`, i18n `content`), so keyboard users can scroll it. Without overflow it has no role and no Tab stop.
 */
export class BkScroll extends BkElement {
  static properties = {
    axis: { reflect: true, useDefault: true },
    label: {},
    scrolling: { state: true },
    still: { state: true },
  };

  /** The direction that scrolls: `block` (default, vertical), `inline` (horizontal) or `both`. */
  declare axis: "block" | "inline" | "both";
  /** Accessible name of the region while it scrolls (default: i18n `content`). */
  declare label: string | undefined;
  private declare scrolling: boolean;
  /** The content overflows by a part of a pixel (the numbers of a list): the user must not scroll it. */
  private declare still: boolean;

  private i18n = new LocalizeController(this);
  private sizes = resizeObserver(() => this.measure());
  private observed: Element[] = [];

  constructor() {
    super();
    this.axis = "block";
    this.scrolling = false;
    this.still = false;
  }

  static styles = [base, scrollEdgeStyles, css`
    :host {
      display: block; min-width: 0; min-height: 0;
      --_bk-scroll-edges-size: var(--bk-scroll-fade-size, var(--bk-space-8));
    }
    /* The frame is the scope of the two timelines the viewport names: the edges lie beside the viewport, not in it. */
    .frame { position: relative; block-size: inherit; max-block-size: inherit; min-height: 0; }
    .viewport { block-size: inherit; max-block-size: inherit; min-block-size: 0; }
    /* Only while it overflows: a box without a scroll range would take the swipes and the wheel from the page (containScroll). */
    .viewport[role="region"] { overscroll-behavior: contain; }
    :host(:is([axis="block"], :not([axis]))) .viewport { overflow-block: auto; overflow-inline: hidden; --_bk-scroll-edges-inline: 0; --_bk-scroll-edges-block: 1; }
    :host([axis="both"]) .viewport { --_bk-scroll-edges-block: 1; }
    :host([axis="inline"]) .viewport { overflow-inline: auto; overflow-block: hidden; }
    /* Content that runs sideways keeps its natural width: it does not shrink to the width of the area (a row of columns). */
    :host([axis="inline"]) ::slotted(*) { min-inline-size: max-content; }
    :host([axis="both"]) .viewport { overflow: auto; }
    /* One pixel is a rounded part of a pixel, not content: a box that scrolls by it takes a whole swipe from the page. */
    .frame > .viewport.still { overflow: hidden; }
    .viewport:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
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
    const over = v ? Math.max(v.scrollHeight - v.clientHeight, v.scrollWidth - v.clientWidth) : 0;
    this.scrolling = over > 1;
    this.still = over === 1;
  }

  render() {
    const axis = this.axis;
    return html`<div class="frame bk-edges"><div class="viewport bk-edges-viewport${this.still ? " still" : ""}" part="viewport" tabindex=${this.scrolling ? "0" : nothing} role=${this.scrolling ? "region" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}><slot @slotchange=${this.observe}></slot></div>
      ${axis === "inline" ? nothing : scrollEdges("block")}${axis === "block" ? nothing : scrollEdges("inline")}</div>`;
  }
}

define("bk-scroll", BkScroll);

declare global {
  interface HTMLElementTagNameMap { "bk-scroll": BkScroll; }
}
