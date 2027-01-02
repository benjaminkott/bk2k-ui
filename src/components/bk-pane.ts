import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LayoutController } from "../internal/layout.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { BusyController, busyStyles } from "../internal/busy.js";
import { SlotController } from "../internal/slots.js";
import { base, footerRegion, containScroll } from "../internal/styles.js";
import { lightDom, resizeObserver } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-pane.js";
import "#bk/i18n/parts/de/components/bk-pane.js";
// end of texts

/** Children that fill the pane: with one of them the pane has no content width. */
const FILLING = new Set(["bk-split", "bk-columns", "bk-pane", "bk-split-grid", "bk-message-list", "bk-stage"]);
/** Children that take the height of the content area: the fillers, and tabs (their selected panel gets the height). */
const HEIGHT = new Set([...FILLING, "bk-tabs"]);

/**
 * Vertical layout that fills its container: a `header` and a `footer` region keep their height, and the
 * content between them uses the rest of the height and scrolls on its own.
 *
 * The surface-less counterpart of `<bk-panel>`, for a view whose head stays put while its body
 * scrolls or fills: a page in a workspace shell, a conversation log above its composer, a preview
 * under its toolbar.
 *
 * ```html
 * <bk-pane>
 *   <bk-page-header slot="header" heading="Concept paper"></bk-page-header>
 *   <bk-split>…</bk-split>
 * </bk-pane>
 * ```
 *
 * Like `<bk-columns>` and `<bk-split>`, the pane is `block-size: 100%`: give its container a
 * height (in a workspace `<bk-shell-app>`, a pane directly in the main content is the page and
 * fills it). In a container without a height it is as tall as its content.
 *
 * **Content width.** With `--bk-pane-content-width` the header, the content and the footer stay in
 * that width in the middle of a wider pane, so a page in a wide window does not run to its edges.
 * The page pane of a workspace shell does this with the page width. The scroll bar stays at the
 * pane's edge.
 *
 * **Scroll area.** The header and the footer are in the scroll area of the content. They stay at its top and bottom
 * edge (sticky), on the background `--bk-pane-header-bg` (default: the ground). A swipe on the header scrolls the
 * pane too, also on a phone. With content that fills the pane (see below, also `<bk-tabs>`) nothing scrolls in the
 * pane: the header and the footer are outside of the content, and the content takes the height between them. Your own
 * filling element needs `flex: 1` (not only `block-size: 100%`), so the pane can tell. A custom element can have it in
 * its own styles (`:host`): the pane checks again when the element is defined.
 *
 * **Filling content.** The content area is a flex column with a height: a child with `flex: 1`
 * (and `min-height: 0`) or `block-size: 100%` fills it exactly instead of scrolling. Examples: another
 * `<bk-pane>`, `<bk-split>`, `<bk-columns>`, `<bk-tabs>` (whose selected panel then has the height
 * for a pane of its own), your own scroll area. A `<bk-split-grid>` and a `<bk-message-list>` fill it
 * without CSS of their own. Other content keeps its height and scrolls. Wrap
 * running text in one element, for example a `<bk-stack>`: flex items do not collapse margins. While it
 * overflows, the content area is focusable and named (a region, `label`), so the keyboard can
 * scroll it.
 *
 * @slot - The content: scrolls, or fills the pane.
 * @slot header - Region above the content that stays in view: a page header, a toolbar, tabs.
 * @slot footer - Region under the content that stays in view: actions are at the end; block
 *   content (`div`, `p`, `section`, `nav`, lists, `bk-stack`, `bk-lines`, `bk-grid`, `bk-bar`, `bk-composer`) fills the row.
 * @csspart header - The header region.
 * @csspart body - The content area (the scroll container).
 * @csspart footer - The footer region.
 * @csspart busy - The veil of a `busy` pane.
 * @cssprop --bk-pane-gap - Space between header, content and footer (default --bk-space-flow;
 *   --bk-app-page-gap for the page pane of a workspace shell).
 * @cssprop --bk-pane-padding - Space between the pane's edges and its header, content and footer
 *   (default 0; the page padding for the page pane of a workspace shell). It is inside the scroll
 *   area, so the scroll bar of the content is at the pane's edge.
 * @cssprop --bk-pane-stack-gap - Gap of a `<bk-stack>` directly in the content (default the stack's
 *   own; --bk-app-page-gap for the page pane of a workspace shell, like a stack in a page).
 * @cssprop --bk-pane-header-divider - Line under the header region, edge to edge (a border value; default none).
 * @cssprop --bk-pane-footer-divider - Line over the footer region, edge to edge (a border value; default none): a
 *   composer under its log.
 * @cssprop --bk-pane-header-padding - Space inside the header region, on top of the pane padding (default 0).
 * @cssprop --bk-pane-footer-padding - Space inside the footer region, on top of the pane padding (default 0).
 * @cssprop --bk-pane-content-width - Greatest width of the header, the content and the footer; they are in
 *   the middle (default none; --bk-width-page for the page pane of a workspace shell). Content that
 *   fills the pane (`<bk-split>`, `<bk-columns>`, `<bk-pane>`, `<bk-split-grid>`, `<bk-message-list>`, `<bk-stage>`, or any child with `flex: 1`: a tool
 *   view, a preview) runs edge to edge, and so do the header and footer beside it.
 * @cssprop --bk-pane-region-width - Greatest width of the content of the header and the footer beside content that fills
 *   the pane; it is in the middle. Their padding is added (default none: edge to edge). Use it for a log that centres its own
 *   column (`--bk-message-list-max-width`): the composer under it stays in that column.
 * @cssprop --bk-pane-header-bg - Background of the sticky header and footer (default --bk-ground: the background of the
 *   container).
 * @cssprop --bk-busy-bg - Veil of a `busy` pane (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-busy-fg - Spinner colour of the veil (default --bk-text-muted).
 *
 * @tag bk-pane
 * @a11y With `busy` the pane sets `aria-busy` at once; after the delay its regions are inert. While the body scrolls, it is a focusable region (`label`, i18n `content`), so keyboard users can scroll it.
 */
export class BkPane extends BkElement {
  static properties = {
    label: {},
    busy: { type: Boolean, reflect: true },
    busyLabel: { attribute: "busy-label" },
    fills: { state: true },
    scrolling: { state: true },
    still: { state: true },
  };

  /** Accessible name of the content area while it scrolls (default: i18n `content`). */
  declare label: string | undefined;
  /** The content reloads: a veil with a spinner covers the pane, and the pane is inert. The veil waits for `--bk-loading-delay` (200ms) and shows for at least `--bk-loading-min` (400ms). The component sets `aria-busy` at once. */
  declare busy: boolean;
  /** Text announced when the veil shows (default: i18n `loading`). */
  declare busyLabel: string | undefined;
  /** Content takes the height of the pane: the header and the footer are outside of the content. */
  private declare fills: boolean;
  /** A child with `flex: 1` fills too: only the browser can tell (the computed style). */
  private flexFills = false;
  private edge = false;
  private declare scrolling: boolean;
  /** The content overflows by a part of a pixel (the numbers of a list): the user must not scroll it. */
  private declare still: boolean;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private internals = this.attachInternals();
  private busyState = new BusyController(this, this.i18n, this.internals);
  private observed: Element[] = [];
  /** The tags of content that is not defined yet: the pane waits for each tag once. */
  private waiting = new Set<string>();
  /** The content area and the slotted content: either changing size can start or end overflow. */
  private sizes = resizeObserver(() => this.measure());

  constructor() {
    super();
    this.scrolling = false;
    this.still = false;
    this.busy = false;
    this.fills = false;
  }

  static styles = [base, footerRegion, busyStyles, containScroll('.body'), css`
    :host {
      --_bk-table-container-edge: initial;
      display: flex; flex-direction: column; gap: var(--bk-pane-gap, var(--bk-space-flow));
      position: relative; block-size: 100%; min-height: 0; min-width: 0;
      /* A pane's tokens are its own: a pane inside another (a tool view in a page pane) starts from the defaults,
         not from the outer pane's padding, gap, width and regions. Set on the pane itself, they still win. */
      --bk-pane-stack-gap: initial; --bk-pane-padding: initial; --bk-pane-gap: initial; --bk-pane-content-width: initial;
      --bk-pane-region-width: initial; --bk-pane-header-padding: initial; --bk-pane-footer-padding: initial;
      --bk-pane-header-divider: initial; --bk-pane-footer-divider: initial;
    }
    /* A stack in the content is the page of a page pane: its parts get the page gap. */
    .main::slotted(bk-stack) { gap: var(--bk-pane-stack-gap, var(--bk-stack-gap, var(--bk-space-flow))); }
    /* The padding lies inside each region, not around the pane: the content scrolls to the pane's
       edges, so its scroll bar sits at the edge. Header and footer take the outer sides. */
    .region { flex: none; min-width: 0; }
    .region.top { padding: var(--bk-pane-padding, 0); padding-block-end: 0; }
    .region.bottom { padding: var(--bk-pane-padding, 0); padding-block-start: 0; }
    .body { padding: var(--bk-pane-padding, 0); }
    .region.top:not([hidden]) + .body { padding-block-start: 0; }
    .body:has(+ .region.bottom:not([hidden])) { padding-block-end: 0; }
    .header { min-width: 0; padding: var(--bk-pane-header-padding, 0); }
    /* Region lines run edge to edge: they sit on the region, outside the pane padding and the content width. */
    .region.top { border-block-end: var(--bk-pane-header-divider, none); }
    .region.bottom { border-block-start: var(--bk-pane-footer-divider, none); }
    /* The content width: header, content and footer in the middle; fillers run edge to edge. */
    :host(:not(:state(fills))) .header, :host(:not(:state(fills))) .footer {
      box-sizing: border-box; inline-size: 100%; max-inline-size: var(--bk-pane-content-width, none); margin-inline: auto;
    }
    /* Beside content that fills, header and footer keep their content in the region width (a log that centres its own
       column, and the composer under it in the same column); their padding comes on top. */
    :host(:state(fills)) .header, :host(:state(fills)) .footer {
      box-sizing: content-box; max-inline-size: var(--bk-pane-region-width, none); margin-inline: auto;
    }
    :host(:not(:state(fills))) .main::slotted(*) {
      box-sizing: border-box; inline-size: 100%; max-inline-size: var(--bk-pane-content-width, none); margin-inline: auto;
    }
    /* A flex column, like a workspace main: a child with flex: 1 takes the rest. Also the containing
       block: absolute content (sr-only text) must not escape it and scroll the page. The basis auto keeps the height of
       the content in a popover or a dialog: there WebKit 26.0 resolves the basis 0% to 0. */
    .body {
      position: relative; flex: 1 1 auto; min-height: 0; min-width: 0; overflow: auto;
      /* The content scrolls in the pane, over the bars at the bottom of the shell: a sticky bar in it adds no room for them. */
      --bk-shell-app-sticky-bottom: 0px;
      display: flex; flex-direction: column;
    }
    /* Content keeps its height and scrolls; fillers bring their own size (block-size: 100%, or flex: 1 from the page's CSS, which wins). */
    .main::slotted(*) { flex-shrink: 0; }
    /* A split grid and a log scroll inside: they take the rest of the content area. */
    .main::slotted(:is(bk-split-grid, bk-message-list, bk-stage)) { flex: 1 1 auto; min-height: 0; min-width: 0; }
    /* One pixel is a rounded part of a pixel, not content: a box that scrolls by it takes a whole swipe from the page. */
    .body.still { overflow-block: hidden; animation: none; }
    .body:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Content that scrolls: the regions are in the scroll area, sticky at its edges; the content has the pane padding. */
    .body.all { padding: 0; gap: var(--bk-pane-gap, var(--bk-space-flow)); }
    /* The background of a sticky region reaches over the gap to the content: content that scrolls under the header
       goes out of view a gap below its text, not at the text. The background is on a layer behind the region, so it
       takes no space. */
    .body.all > .region { position: sticky; z-index: 1; }
    .body.all > .region::before {
      content: ""; position: absolute; z-index: -1; inset: 0; pointer-events: none;
      background: var(--bk-pane-header-bg, var(--bk-ground));
    }
    .body.all > .region.top::before { inset-block-end: calc(-1 * var(--bk-pane-gap, var(--bk-space-flow))); }
    .body.all > .region.bottom::before { inset-block-start: calc(-1 * var(--bk-pane-gap, var(--bk-space-flow))); }
    .body.all > .region.top { inset-block-start: 0; }
    .body.all > .region.bottom { inset-block-end: 0; }
    .body.all > .content { flex: 1 0 auto; display: flex; flex-direction: column; padding: var(--bk-pane-padding, 0); }
    .body.all > .region.top:not([hidden]) + .content { padding-block-start: 0; }
    .body.all > .content:has(+ .region.bottom:not([hidden])) { padding-block-end: 0; }
    .footer {
      padding: var(--bk-pane-footer-padding, 0);
      flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end;
      gap: var(--bk-space-cluster); min-width: 0;
    }
  `];

  connectedCallback() {
    super.connectedCallback();
    // A pane that connects again checks its content again (see updated).
    if (this.hasUpdated) this.requestUpdate();
  }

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
    // A reconnected pane observes again (disconnect dropped the observations).
    if (this.isConnected && !this.observed.length) this.observe();
  }

  private onSlotChange = () => {
    this.observe();
    // The names of the children decide on the regions too (willUpdate).
    const { edge, height } = this.shape();
    if (edge !== this.edge || height !== this.fills) this.requestUpdate();
  };

  /** What the content does: `edge` runs edge to edge, `height` takes the height of the pane. */
  private shape() {
    const children = [...(lightDom(this)?.children ?? [])].filter((el) => !el.slot);
    const edge = this.flexFills || children.some((el) => FILLING.has(el.localName));
    return { edge, height: edge || children.some((el) => HEIGHT.has(el.localName)) };
  }

  private observe() {
    const body = this.renderRoot.querySelector(".body");
    const slot = this.renderRoot.querySelector<HTMLSlotElement>("slot.main");
    if (!body || !slot) return;
    const children = slot.assignedElements();
    this.fill.request();
    // A custom element gets its own styles (flex: 1 in :host) when its module defines it. That can be after this check.
    for (const el of children) {
      const tag = el.localName;
      if (!tag.includes("-") || customElements.get(tag) || this.waiting.has(tag)) continue;
      this.waiting.add(tag);
      void customElements.whenDefined(tag).then(() => {
        this.waiting.delete(tag);
        // A pane that is not connected checks again when it connects.
        if (this.isConnected) this.observe();
      });
    }
    const next = [body, ...children];
    for (const el of this.observed) if (!next.includes(el)) this.sizes.unobserve(el);
    for (const el of next) if (!this.observed.includes(el)) this.sizes.observe(el);
    this.observed = next;
  }

  /** A filler (split, columns, pane, or a child with flex: 1) runs edge to edge: no content width. */
  private fill = new LayoutController(this, () => {
    const children = this.renderRoot.querySelector<HTMLSlotElement>("slot.main")?.assignedElements() ?? [];
    const fills = children.some((el) => !FILLING.has(el.localName) && Number.parseFloat(getComputedStyle(el).flexGrow) > 0);
    return () => {
      if (fills === this.flexFills) return;
      this.flexFills = fills;
      this.requestUpdate();
    };
  });

  private measure() {
    const body = this.renderRoot.querySelector(".body");
    const over = body ? body.scrollHeight - body.clientHeight : 0;
    this.scrolling = over > 1;
    this.still = over === 1;
  }

  /**
   * Content that takes the height of the pane (a filler, tabs, a child with flex: 1) has the regions outside of it.
   * A filler also runs edge to edge (the state `fills`: no content width).
   */
  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const { edge, height } = this.shape();
    this.edge = edge;
    if (height !== this.fills) this.fills = height;
    edge ? this.internals.states.add("fills") : this.internals.states.delete("fills");
  }

  render() {
    const s = this.slots;
    const all = !this.fills;
    const top = html`<div class="region top" part="header" ?inert=${this.busyState.inert} ?hidden=${!s.has("header")}><div class="header"><slot name="header"></slot></div></div>`;
    const bottom = html`<div class="region bottom" part="footer" ?inert=${this.busyState.inert} ?hidden=${!s.has("footer")}><div class="footer"><slot name="footer"></slot></div></div>`;
    const content = html`<slot class="main" @slotchange=${this.onSlotChange}></slot>`;
    return html`${all ? nothing : top}
      <section class="body ${all ? "all" : ""} ${this.still ? "still" : ""}" part="body" ?inert=${this.busyState.inert} tabindex=${this.scrolling ? "0" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}>${all ? html`${top}<div class="content">${content}</div>${bottom}` : content}</section>
      ${all ? nothing : bottom}
      ${this.busyState.veil()}`;
  }
}

define("bk-pane", BkPane);

declare global {
  interface HTMLElementTagNameMap { "bk-pane": BkPane; }
}
