import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
class BkStatGroup extends LitElement {
  static properties = {
    divided: { type: Boolean, reflect: true },
    min: { reflect: true }
  };
  constructor() {
    super();
    this.divided = false;
  }
  static styles = [base, css`
    /* flow-root: the negative margins of the row stay inside (clip alone does not stop them collapsing). */
    :host {
      display: flow-root; min-width: 0;
      --_bk-stat-group-py: var(--bk-stat-group-padding-block, var(--bk-space-3));
      --_bk-stat-group-px: var(--bk-stat-group-padding-inline, var(--bk-space-4));
      --_bk-stat-group-line: var(--bk-border-width);
    }
    .row { display: flex; flex-wrap: wrap; gap: var(--bk-stat-group-gap, var(--bk-space-components)); }
    /* A stat is never narrower than its value: a large value moves to the next row instead of running over the line. */
    ::slotted(*) { flex: 1 1 var(--_bk-stat-group-min, var(--bk-stat-group-min, 150px)); min-width: min-content; }
    /*
     * Divided: every stat draws a line on its start and top edge. The row reaches out by the
     * padding and the line on the start and top sides, and the host clips it, so the lines of the
     * first column and the first row fall outside: only the lines between stats stay.
     */
    :host([divided]) { overflow: clip; }
    :host([divided]) .row {
      gap: 0;
      margin-block: calc(-1 * (var(--_bk-stat-group-py) + var(--_bk-stat-group-line))) calc(-1 * var(--_bk-stat-group-py));
      margin-inline: calc(-1 * (var(--_bk-stat-group-px) + var(--_bk-stat-group-line))) calc(-1 * var(--_bk-stat-group-px));
    }
    :host([divided]) ::slotted(*) {
      box-sizing: border-box; padding: var(--_bk-stat-group-py) var(--_bk-stat-group-px);
      border-block-start: var(--_bk-stat-group-line) solid var(--bk-stat-group-divider, var(--bk-line));
      border-inline-start: var(--_bk-stat-group-line) solid var(--bk-stat-group-divider, var(--bk-line));
    }
    @media (forced-colors: active) { :host([divided]) ::slotted(*) { border-color: CanvasText; } }
  `];
  willUpdate(changed) {
    if (changed.has("min"))
      this.min ? this.style.setProperty("--_bk-stat-group-min", this.min) : this.style.removeProperty("--_bk-stat-group-min");
  }
  render() {
    return html`<div class="row" part="row"><slot></slot></div>`;
  }
}
define("bk-stat-group", BkStatGroup);
export {
  BkStatGroup
};
//# sourceMappingURL=bk-stat-group.js.map
