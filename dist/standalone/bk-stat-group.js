import "./chunks/tokens-DG-CTQUZ.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-DLf_4gxE.js";
import { t as i } from "./chunks/host-vars-DTKbhBPu.js";
import { r as a } from "./chunks/resolve-length-CoBb_GtV.js";
import { t as o } from "./chunks/styles-R5Ao6OjN.js";
// dist/components/bk-stat-group.js
var s = class extends t {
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
	static styles = [o, n`
    :host {
      display: block; min-width: 0;
      --_bk-stat-group-py: var(--bk-stat-group-padding-block, var(--bk-space-3));
      --_bk-stat-group-px: var(--bk-stat-group-padding-inline, var(--bk-space-4));
      --_bk-stat-group-line: var(--bk-border-width);
    }
    .row { display: flex; flex-wrap: wrap; gap: var(--bk-stat-group-gap, var(--bk-space-components)); }
    /* A stat is never narrower than its value: a large value moves to the next row instead of running over the line. */
    ::slotted(*) { flex: 1 1 var(--_bk-stat-group-min, var(--bk-stat-group-min, 150px)); min-width: min-content; }
    /*
     * Divided: every stat draws a line on its start and top edge. The row reaches out by the
     * padding and the line on the start and top sides, and a box around it clips it, so the lines of the
     * first column and the first row fall outside: only the lines between stats stay. The box is as tall as the row,
     * also when the app makes the host taller or centres its content.
     * flow-root: the negative margins of the row stay inside (clip alone does not stop them collapsing).
     */
    :host([divided]) .clip { display: flow-root; overflow: clip; }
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
	willUpdate(e) {
		e.has("min") && i(this, { "--_bk-stat-group-min": a(this.min) ? `var(--bk-width-${this.min})` : "" });
	}
	render() {
		return e`<div class="clip"><div class="row" part="row"><slot></slot></div></div>`;
	}
};
r("bk-stat-group", s);
export { s as BkStatGroup };
