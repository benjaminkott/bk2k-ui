import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-_JV9Pund.js";
import { K as e, Y as t, _ as n, ct as r, it as i } from "./chunks/base-s3v2ML2a.js";
import { v as a } from "./chunks/parts-Dij-JSZL.js";
// dist/components/bk-sequence-gap.js
var o = (e) => Number.isFinite(e) ? String(Number(e.toFixed(9))) : "0", s = class extends t {
	static properties = {
		start: { type: Number },
		end: { type: Number },
		marked: {
			type: Boolean,
			reflect: !0
		}
	};
	internals = this.attachInternals();
	state = {
		basis: 1,
		busy: !1
	};
	constructor() {
		super(), this.start = 0, this.end = 0, this.marked = !1, this.internals.role = "gridcell";
	}
	static styles = [n, r`
    /* Below the clips and the places of the lane. The gap has the height of the track, so a low track does not cut the button. The background has the height of the clips. */
    :host {
      --_bk-sequence-gap-x: round(calc(100% * var(--_bk-sequence-gap-from, 0)), 1px);
      display: grid; grid-template-rows: 100%; place-items: center; overflow: clip; container-type: inline-size; position: absolute; z-index: -1; inset-block: 0; padding-block: var(--bk-space-1); inset-inline-start: var(--_bk-sequence-gap-x);
      inline-size: max(calc(round(calc(100% * var(--_bk-sequence-gap-to, 0)), 1px) - var(--_bk-sequence-gap-x) - var(--bk-border-width)), 0px);
      background: var(--bk-sequence-gap-bg, none) content-box;
    }
    /* Far from the view, the browser leaves out the content: see the clip. */
    :host(:not(:state(near))) { content-visibility: auto; }
    /* The focus ring is outside the button. */
    :host(:focus-within) { overflow: visible; }
    .content { display: flex; pointer-events: none; opacity: 0; }
    ::slotted(*) { pointer-events: auto; scroll-margin-inline-start: var(--_bk-sequence-head, 0px); }
    :host(:is([marked], :focus-within)) .content:not(.busy) { opacity: 1; }
    @media (hover: hover) { :host(:hover) .content:not(.busy) { opacity: 1; } }
    @media (hover: none) { .content:not(.busy) { opacity: 1; } }
    .busy ::slotted(*) { pointer-events: none; }
    @container (inline-size < 2rem) { .content { display: none; } }
  `];
	setSequenceState(e) {
		let t = {
			...this.state,
			...e
		};
		(t.basis !== this.state.basis || t.busy !== this.state.busy) && (this.state = t, this.requestUpdate());
	}
	near = !1;
	setSequenceNear(e) {
		e !== this.near && (this.near = e, e ? this.internals.states.add("near") : this.internals.states.delete("near"));
	}
	updated(e) {
		let { basis: t } = this.state;
		a(this, {
			"--_bk-sequence-gap-from": o(this.start / t),
			"--_bk-sequence-gap-to": o(this.end / t)
		}), e.size && this.closest("bk-sequence")?.itemChanged?.(this.parentElement);
	}
	render() {
		return i`<div class="content ${this.state.busy ? "busy" : ""}"><slot></slot></div>`;
	}
};
e("bk-sequence-gap", s);
export { s as BkSequenceGap };
