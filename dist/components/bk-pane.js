import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { BusyController, busyStyles } from "../internal/busy.js";
import { SlotController } from "../internal/slots.js";
import { base, footerRegion } from "../internal/styles.js";
import { resizeObserver } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-pane.js";
import "#bk/i18n/parts/de/components/bk-pane.js";
import "#bk/i18n/parts/load/components/bk-pane.js";
const FILLING = /* @__PURE__ */ new Set(["bk-split", "bk-columns", "bk-pane", "bk-split-grid", "bk-message-list"]);
class BkPane extends LitElement {
  static properties = {
    label: {},
    busy: { type: Boolean, reflect: true },
    busyLabel: { attribute: "busy-label" },
    scrolling: { state: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  internals = this.attachInternals();
  busyState = new BusyController(this, this.i18n, this.internals);
  observed = [];
  /** The content area and the slotted content: either changing size can start or end overflow. */
  sizes = resizeObserver(() => this.measure());
  constructor() {
    super();
    this.scrolling = false;
    this.busy = false;
  }
  static styles = [base, footerRegion, busyStyles, css`
    :host {
      display: flex; flex-direction: column; gap: var(--bk-pane-gap, var(--bk-space-flow));
      position: relative; block-size: 100%; min-height: 0; min-width: 0;
      /* A pane's tokens are its own: a pane inside another (a tool view in a page pane) starts from the defaults,
         not from the outer pane's padding, gap, width and regions. Set on the pane itself, they still win. */
      --bk-pane-stack-gap: initial; --bk-pane-padding: initial; --bk-pane-gap: initial; --bk-pane-content-width: initial;
      --bk-pane-region-width: initial; --bk-pane-header-padding: initial; --bk-pane-footer-padding: initial;
      --bk-pane-header-divider: initial; --bk-pane-footer-divider: initial;
    }
    /* A stack in the content is the page of a page pane: its parts get the page gap. */
    .body ::slotted(bk-stack) { gap: var(--bk-pane-stack-gap, var(--bk-stack-gap, var(--bk-space-flow))); }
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
    :host(:not(:state(fills))) .body ::slotted(*) {
      box-sizing: border-box; inline-size: 100%; max-inline-size: var(--bk-pane-content-width, none); margin-inline: auto;
    }
    /* A flex column, like a workspace main: a child with flex: 1 takes the rest. Also the containing
       block: absolute content (sr-only text) must not escape it and scroll the page. */
    .body {
      position: relative; flex: 1; min-height: 0; min-width: 0; overflow: auto; overscroll-behavior: contain;
      display: flex; flex-direction: column;
    }
    /* Content keeps its height and scrolls; fillers bring their own size (block-size: 100%, or flex: 1 from the page's CSS, which wins). */
    .body ::slotted(*) { flex-shrink: 0; }
    /* A split grid and a log scroll inside: they take the rest of the content area. */
    .body ::slotted(:is(bk-split-grid, bk-message-list)) { flex: 1; min-height: 0; min-width: 0; }
    .body:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .footer {
      padding: var(--bk-pane-footer-padding, 0);
      flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end;
      gap: var(--bk-space-cluster); min-width: 0;
    }
  `];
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
  observe() {
    const body = this.renderRoot.querySelector(".body");
    const slot = this.renderRoot.querySelector(".body slot");
    if (!body || !slot)
      return;
    const children = slot.assignedElements();
    const fills = children.some((el) => FILLING.has(el.localName) || Number.parseFloat(getComputedStyle(el).flexGrow) > 0);
    fills ? this.internals.states.add("fills") : this.internals.states.delete("fills");
    const next = [body, ...children];
    for (const el of this.observed)
      if (!next.includes(el))
        this.sizes.unobserve(el);
    for (const el of next)
      if (!this.observed.includes(el))
        this.sizes.observe(el);
    this.observed = next;
  }
  measure() {
    const body = this.renderRoot.querySelector(".body");
    const scrolling = !!body && body.scrollHeight > body.clientHeight + 1;
    if (scrolling !== this.scrolling)
      this.scrolling = scrolling;
  }
  render() {
    const s = this.slots;
    return html`<div class="region top" part="header" ?inert=${this.busyState.inert} ?hidden=${!s.has("header")}><div class="header"><slot name="header"></slot></div></div>
      <section class="body" part="body" ?inert=${this.busyState.inert} tabindex=${this.scrolling ? "0" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}><slot @slotchange=${this.observe}></slot></section>
      <div class="region bottom" part="footer" ?inert=${this.busyState.inert} ?hidden=${!s.has("footer")}><div class="footer"><slot name="footer"></slot></div></div>
      ${this.busyState.veil()}`;
  }
}
define("bk-pane", BkPane);
export {
  BkPane
};
//# sourceMappingURL=bk-pane.js.map
