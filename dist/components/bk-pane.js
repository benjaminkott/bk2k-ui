import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { LayoutController } from "../internal/layout.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { BusyController, busyStyles } from "../internal/busy.js";
import { SlotController } from "../internal/slots.js";
import { base, footerRegion, containScroll } from "../internal/styles.js";
import { lightDom, resizeObserver } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-pane.js";
import "#bk/i18n/parts/de/components/bk-pane.js";
const FILLING = /* @__PURE__ */ new Set(["bk-split", "bk-columns", "bk-pane", "bk-split-grid", "bk-message-list", "bk-stage"]);
const HEIGHT = /* @__PURE__ */ new Set([...FILLING, "bk-tabs"]);
class BkPane extends BkElement {
  static properties = {
    label: {},
    busy: { type: Boolean, reflect: true },
    busyLabel: { attribute: "busy-label" },
    fills: { state: true },
    scrolling: { state: true }
  };
  /** A child with `flex: 1` fills too: only the browser can tell (the computed style). */
  flexFills = false;
  edge = false;
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  internals = this.attachInternals();
  busyState = new BusyController(this, this.i18n, this.internals);
  observed = [];
  /** The tags of content that is not defined yet: the pane waits for each tag once. */
  waiting = /* @__PURE__ */ new Set();
  /** The content area and the slotted content: either changing size can start or end overflow. */
  sizes = resizeObserver(() => this.measure());
  constructor() {
    super();
    this.scrolling = false;
    this.busy = false;
    this.fills = false;
  }
  static styles = [base, footerRegion, busyStyles, containScroll(".body"), css`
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
    if (this.hasUpdated)
      this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
    this.observed = [];
  }
  firstUpdated() {
    this.observe();
  }
  updated(changed) {
    super.updated(changed);
    if (this.isConnected && !this.observed.length)
      this.observe();
  }
  onSlotChange = () => {
    this.observe();
    const { edge, height } = this.shape();
    if (edge !== this.edge || height !== this.fills)
      this.requestUpdate();
  };
  /** What the content does: `edge` runs edge to edge, `height` takes the height of the pane. */
  shape() {
    const children = [...lightDom(this)?.children ?? []].filter((el) => !el.slot);
    const edge = this.flexFills || children.some((el) => FILLING.has(el.localName));
    return { edge, height: edge || children.some((el) => HEIGHT.has(el.localName)) };
  }
  observe() {
    const body = this.renderRoot.querySelector(".body");
    const slot = this.renderRoot.querySelector("slot.main");
    if (!body || !slot)
      return;
    const children = slot.assignedElements();
    this.fill.request();
    for (const el of children) {
      const tag = el.localName;
      if (!tag.includes("-") || customElements.get(tag) || this.waiting.has(tag))
        continue;
      this.waiting.add(tag);
      void customElements.whenDefined(tag).then(() => {
        this.waiting.delete(tag);
        if (this.isConnected)
          this.observe();
      });
    }
    const next = [body, ...children];
    for (const el of this.observed)
      if (!next.includes(el))
        this.sizes.unobserve(el);
    for (const el of next)
      if (!this.observed.includes(el))
        this.sizes.observe(el);
    this.observed = next;
  }
  /** A filler (split, columns, pane, or a child with flex: 1) runs edge to edge: no content width. */
  fill = new LayoutController(this, () => {
    const children = this.renderRoot.querySelector("slot.main")?.assignedElements() ?? [];
    const fills = children.some((el) => !FILLING.has(el.localName) && Number.parseFloat(getComputedStyle(el).flexGrow) > 0);
    return () => {
      if (fills === this.flexFills)
        return;
      this.flexFills = fills;
      this.requestUpdate();
    };
  });
  measure() {
    const body = this.renderRoot.querySelector(".body");
    const scrolling = !!body && body.scrollHeight > body.clientHeight + 1;
    if (scrolling !== this.scrolling)
      this.scrolling = scrolling;
  }
  /**
   * Content that takes the height of the pane (a filler, tabs, a child with flex: 1) has the regions outside of it.
   * A filler also runs edge to edge (the state `fills`: no content width).
   */
  willUpdate(changed) {
    super.willUpdate(changed);
    const { edge, height } = this.shape();
    this.edge = edge;
    if (height !== this.fills)
      this.fills = height;
    edge ? this.internals.states.add("fills") : this.internals.states.delete("fills");
  }
  render() {
    const s = this.slots;
    const all = !this.fills;
    const top = html`<div class="region top" part="header" ?inert=${this.busyState.inert} ?hidden=${!s.has("header")}><div class="header"><slot name="header"></slot></div></div>`;
    const bottom = html`<div class="region bottom" part="footer" ?inert=${this.busyState.inert} ?hidden=${!s.has("footer")}><div class="footer"><slot name="footer"></slot></div></div>`;
    const content = html`<slot class="main" @slotchange=${this.onSlotChange}></slot>`;
    return html`${all ? nothing : top}
      <section class="body ${all ? "all" : ""}" part="body" ?inert=${this.busyState.inert} tabindex=${this.scrolling ? "0" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}>${all ? html`${top}<div class="content">${content}</div>${bottom}` : content}</section>
      ${all ? nothing : bottom}
      ${this.busyState.veil()}`;
  }
}
define("bk-pane", BkPane);
export {
  BkPane
};
//# sourceMappingURL=bk-pane.js.map
