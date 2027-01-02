import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { resizeObserver } from "../internal/server.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
import "#bk/i18n/parts/en/components/bk-scroll.js";
import "#bk/i18n/parts/de/components/bk-scroll.js";
class BkScroll extends BkElement {
  static properties = {
    axis: { reflect: true, useDefault: true },
    label: {},
    scrolling: { state: true }
  };
  i18n = new LocalizeController(this);
  sizes = resizeObserver(() => this.measure());
  observed = [];
  constructor() {
    super();
    this.axis = "block";
    this.scrolling = false;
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
    .viewport:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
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
  /** The viewport and the slotted content: either changing size can start or end overflow. */
  observe() {
    const viewport = this.renderRoot.querySelector(".viewport");
    const slot = this.renderRoot.querySelector("slot");
    if (!viewport || !slot)
      return;
    const next = [viewport, ...slot.assignedElements()];
    for (const el of this.observed)
      if (!next.includes(el))
        this.sizes.unobserve(el);
    for (const el of next)
      if (!this.observed.includes(el))
        this.sizes.observe(el);
    this.observed = next;
  }
  measure() {
    const v = this.renderRoot.querySelector(".viewport");
    const scrolling = !!v && (v.scrollHeight > v.clientHeight + 1 || v.scrollWidth > v.clientWidth + 1);
    if (scrolling !== this.scrolling)
      this.scrolling = scrolling;
  }
  render() {
    const axis = this.axis;
    return html`<div class="frame bk-edges"><div class="viewport bk-edges-viewport" part="viewport" tabindex=${this.scrolling ? "0" : nothing} role=${this.scrolling ? "region" : nothing}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : nothing}><slot @slotchange=${this.observe}></slot></div>
      ${axis === "inline" ? nothing : scrollEdges("block")}${axis === "block" ? nothing : scrollEdges("inline")}</div>`;
  }
}
define("bk-scroll", BkScroll);
export {
  BkScroll
};
//# sourceMappingURL=bk-scroll.js.map
