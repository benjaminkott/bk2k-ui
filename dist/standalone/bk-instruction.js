import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { K as e, W as t, Y as n, _ as r, ct as i, it as a, tt as o } from "./chunks/base-DaKMC_vQ.js";
import "./chunks/common-YuB8hGS8.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/components/bk-instruction.js
var s = class extends n {
	static properties = {
		icon: {},
		value: {},
		done: {
			type: Boolean,
			reflect: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	slots = new t(this);
	constructor() {
		super(), this.done = !1, this.size = "md";
	}
	static styles = [r, i`
    :host { display: block; container-type: inline-size; --_bk-instruction-size: var(--bk-instruction-size, var(--bk-type-h1)); --_bk-instruction-value: var(--bk-instruction-value-color, var(--bk-accent-text)); }
    :host([size="sm"]) { --_bk-instruction-size: var(--bk-instruction-size, var(--bk-type-h3)); }
    :host([size="lg"]) { --_bk-instruction-size: var(--bk-instruction-size, var(--bk-type-display)); }
    :host([done]) { --_bk-instruction-value: var(--bk-instruction-done-color, var(--bk-success-text)); }
    .line {
      display: flex; align-items: center; column-gap: var(--bk-instruction-gap, var(--bk-space-inline)); text-wrap: balance;
      font-size: max(var(--bk-type-body), min(var(--_bk-instruction-size), 9.5cqi)); line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading);
      font-family: var(--bk-font-heading, inherit); font-weight: var(--bk-instruction-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); color: var(--bk-instruction-color, var(--bk-text));
    }
    :host([done]) .line { color: var(--bk-instruction-done-color, var(--bk-success-text)); }
    bk-icon { --bk-icon-size: 1.1em; flex: none; color: var(--_bk-instruction-value); }
    /* A value that has no room beside the text goes below it as a whole. It breaks only when it is wider than the line. */
    .words { flex: 0 1 auto; min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: var(--bk-instruction-gap, var(--bk-space-inline)); }
    .words > * { min-width: 0; overflow-wrap: break-word; }
    .value { color: var(--_bk-instruction-value); font-variant-numeric: tabular-nums; }
    .detail { display: block; margin-block-start: var(--bk-space-components); }
    .detail[hidden] { display: none; }
  `];
	render() {
		let e = this.done ? "check" : this.icon;
		return a`<div class="line" part="line" role="status">${e ? a`<bk-icon part="icon" name=${e}></bk-icon>` : o}<span class="words"><span><slot></slot></span>${this.value ? a`<span class="value" part="value" aria-live="off">${this.value}</span>` : o}</span></div><slot name="detail" class="detail" ?hidden=${!this.slots.has("detail")}></slot>`;
	}
};
e("bk-instruction", s);
export { s as BkInstruction };
