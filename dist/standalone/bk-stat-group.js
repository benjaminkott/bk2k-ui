import { o as e, p as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/styles-cWiQpthe.js";
// dist/components/bk-stat-group.js
var a = class extends e {
	static properties = {
		divided: {
			type: Boolean,
			reflect: !0
		},
		min: { reflect: !0 }
	};
	constructor() {
		super(), this.divided = !1;
	}
	static styles = [i, t`
    /* flow-root: the negative margins of the row stay inside (clip alone does not stop them collapsing). */
    :host {
      display: flow-root; min-width: 0;
      --_py: var(--bk-stat-group-padding-block, var(--bk-space-3));
      --_px: var(--bk-stat-group-padding-inline, var(--bk-space-4));
      --_line: var(--bk-border-width);
    }
    .row { display: flex; flex-wrap: wrap; gap: var(--bk-stat-group-gap, var(--bk-space-components)); }
    ::slotted(*) { flex: 1 1 var(--_min, var(--bk-stat-group-min, 150px)); min-width: 0; }
    /*
     * Divided: every stat draws a line on its start and top edge. The row reaches out by the
     * padding and the line on the start and top sides, and the host clips it, so the lines of the
     * first column and the first row fall outside: only the lines between stats stay.
     */
    :host([divided]) { overflow: clip; }
    :host([divided]) .row {
      gap: 0;
      margin-block: calc(-1 * (var(--_py) + var(--_line))) calc(-1 * var(--_py));
      margin-inline: calc(-1 * (var(--_px) + var(--_line))) calc(-1 * var(--_px));
    }
    :host([divided]) ::slotted(*) {
      box-sizing: border-box; padding: var(--_py) var(--_px);
      border-block-start: var(--_line) solid var(--bk-stat-group-divider, var(--bk-line));
      border-inline-start: var(--_line) solid var(--bk-stat-group-divider, var(--bk-line));
    }
    @media (forced-colors: active) { :host([divided]) ::slotted(*) { border-color: CanvasText; } }
  `];
	willUpdate(e) {
		e.has("min") && (this.min ? this.style.setProperty("--_min", this.min) : this.style.removeProperty("--_min"));
	}
	render() {
		return r`<div class="row" part="row"><slot></slot></div>`;
	}
};
n("bk-stat-group", a);
export { a as BkStatGroup };
