import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";
import { lightDom, mutationObserver } from "../internal/server.js";

/**
 * Horizontal layout: the children are in a row that wraps, with even gaps, from the start. Use it for button groups and chip lists.
 *
 * A row with something at the end is a `<bk-bar>`. Container regions (`header`, `actions`, `footer`) place their content themselves.
 *
 * With `nowrap` the row stays one line. A text in it that can be cut (`<bk-text overflow="ellipsis">`) shrinks and ends in an ellipsis.
 * All other children keep their width. A cut text with `data-bar-uncut` (a name beside a path) is cut last.
 * Changing a direct child's overflow or hidden attribute updates this distribution without replacing the row.
 *
 * @slot - The clustered children.
 * @cssprop --bk-cluster-gap - Gap between children (default --bk-space-cluster). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 *
 * @tag bk-cluster
 */
export class BkCluster extends BkElement {
  static properties = {
    align: { reflect: true },
    nowrap: { type: Boolean, reflect: true },
  };

  /** Cross-axis alignment: `center` (default), `start`, `end`, `baseline`, `stretch`. */
  declare align: "center" | "start" | "end" | "baseline" | "stretch" | undefined;
  /** Keeps all children on one line. */
  declare nowrap: boolean;

  constructor() {
    super();
    this.nowrap = false;
  }

  static styles = [layoutItems, css`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-cluster-gap, var(--bk-space-cluster)); min-width: 0;
      /* A centred band (bk-page-section align="center") sets it for the rows in it. */
      justify-content: var(--_bk-page-section-justify, normal); text-align: inherit !important; }
    :host([hidden]) { display: none; }
    :host([nowrap]) { flex-wrap: nowrap; }
    /* One line, and one part gives way: the text that can be cut (truncate) takes the whole loss, the rest keeps its
       width. A text that is cut only last (data-bar-uncut) gives way after the others. */
    /* The ratio is large on purpose: a loss of a fraction of a pixel already shows an ellipsis. The smaller factor
       is 1, not a fraction: factors that add up to less than 1 take only a part of the loss, and the row overflows. */
    :host([nowrap]) ::slotted([overflow="ellipsis"]) { flex-shrink: 10000000; min-width: 0; }
    :host([nowrap]) ::slotted([overflow="ellipsis"][data-bar-uncut]) { flex-shrink: 1; }
    :host([nowrap]:state(cut)) ::slotted(:not([overflow="ellipsis"])) { flex-shrink: 0; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="end"]) { align-items: flex-end; }
    :host([align="baseline"]) { align-items: baseline; }
    :host([align="stretch"]) { align-items: stretch; }
  `];

  private internals = this.attachInternals();
  private content = mutationObserver((records) => {
    if (records.some((record) => record.target === this || record.target.parentNode === this)) this.requestUpdate();
  });

  connectedCallback() {
    super.connectedCallback();
    this.content.observe(this, { childList: true, subtree: true, attributes: true,
      attributeFilter: ["overflow", "truncate", "hidden", "slot"] });
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.content.disconnect();
  }

  /** Only visible children of this row decide which parts may shrink. */
  protected willUpdate() {
    const cut = [...(lightDom(this)?.children ?? [])].some((el) => !el.hasAttribute("hidden")
      && !(el.getAttribute("slot") ?? "") && (el.hasAttribute("truncate") || el.getAttribute("overflow") === "ellipsis"));
    if (cut) this.internals.states.add("cut");
    else this.internals.states.delete("cut");
  }

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-cluster", BkCluster);

declare global {
  interface HTMLElementTagNameMap { "bk-cluster": BkCluster; }
}
