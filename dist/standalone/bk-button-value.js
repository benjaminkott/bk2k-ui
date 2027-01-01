import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { K as e, Y as t, _ as n, ct as r, it as i, tt as a } from "./chunks/base-DaKMC_vQ.js";
import { U as o, st as s } from "./chunks/common-YuB8hGS8.js";
// dist/components/bk-button-value.js
var c = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		label: {},
		value: {},
		note: {},
		pressed: {
			type: Boolean,
			reflect: !0
		},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		align: {
			reflect: !0,
			useDefault: !0
		}
	};
	forwarded = {};
	constructor() {
		super(), this.label = "", this.value = "", this.pressed = !1, this.readonly = !1, this.disabled = !1, this.size = "md", this.align = "start";
	}
	static styles = [n, r`
    :host { display: inline-block; min-inline-size: 0; --_bk-button-value-size: var(--bk-button-value-size, var(--bk-type-h3)); }
    :host([size="sm"]) { --_bk-button-value-size: var(--bk-button-value-size, var(--bk-type-body)); }
    :host([size="lg"]) { --_bk-button-value-size: var(--bk-button-value-size, var(--bk-type-h1)); }
    .control {
      position: relative; display: grid; justify-items: start; align-content: center; gap: var(--bk-space-0); inline-size: 100%; min-inline-size: var(--bk-target-min); min-block-size: var(--bk-target-min);
      margin: 0; padding: var(--bk-button-value-padding, var(--bk-space-1-5)) 0; border: 0; background: none; font: inherit; color: inherit; text-align: start; cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    /* The text stands on the edge of its column. The tint and the focus ring reach over it, by at most half the gap of a row. */
    .control::before { content: ""; position: absolute; inset: 0 calc(-1 * var(--bk-space-1)); border-radius: var(--bk-button-value-radius, var(--bk-radius-control, var(--bk-radius-md))); transition: background-color var(--bk-duration-fast); }
    .control > * { position: relative; }
    @media (hover: hover) { .control:hover:not(:disabled, [aria-disabled="true"])::before { background: var(--bk-button-value-hover, var(--bk-hover)); } }
    .control:active:not(:disabled, [aria-disabled="true"])::before { background: var(--bk-button-value-active-bg, var(--bk-pressed)); }
    .control:focus { outline: none; }
    .control:focus-visible::before { outline: var(--bk-focus-ring); outline-offset: 0; }
    .control:disabled { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([align="center"]) .control { justify-items: center; text-align: center; }
    :host([align="end"]) .control { justify-items: end; text-align: end; }
    .label { font-size: var(--bk-button-value-label-size, var(--bk-text-xs)); line-height: var(--bk-line-height-body); color: var(--bk-button-value-label-color, var(--bk-text-muted)); white-space: nowrap; transition: color var(--bk-duration-fast); }
    .value { font-size: var(--_bk-button-value-size); line-height: var(--bk-line-height-tight); font-weight: var(--bk-button-value-weight, var(--bk-weight-medium)); letter-spacing: var(--bk-tracking-heading); color: var(--bk-button-value-color, var(--bk-text)); white-space: nowrap; font-variant-numeric: tabular-nums; transition: color var(--bk-duration-fast); }
    :host([size="sm"]) .value { letter-spacing: normal; }
    :host([pressed]) :is(.label, .value) { color: var(--bk-button-value-active, var(--bk-accent-text)); }
    :host([readonly]) .control { cursor: default; }
    :host([readonly]) .value { color: var(--bk-text-muted); }
    @media (forced-colors: active) { :host([pressed]) :is(.label, .value) { color: Highlight; } }
  `];
	forwardAria(e) {
		let t = Object.fromEntries(Object.entries(e).filter(([, e]) => e !== void 0));
		this.forwarded = {
			...this.forwarded,
			...t
		}, this.requestUpdate();
	}
	click() {
		this.renderRoot?.querySelector(".control")?.click();
	}
	onClick(e) {
		this.readonly && (e.preventDefault(), e.stopImmediatePropagation());
	}
	render() {
		let e = this.forwarded, t = e.haspopup != null || e.expanded != null;
		return i`<button class="control" part="control" type="button" ?disabled=${this.disabled} aria-disabled=${this.readonly ? "true" : a}
      aria-pressed=${t ? a : String(this.pressed)} aria-haspopup=${s(e.haspopup ?? void 0)} aria-expanded=${s(e.expanded == null ? void 0 : String(e.expanded))}
      .ariaControlsElements=${o(e.controls)} aria-description=${s(e.description ?? void 0)}
      @click=${this.onClick}><span class="label" part="label">${this.label}${this.note ? i` ${this.note}` : a}</span> <span class="value" part="value">${this.value}</span></button>`;
	}
};
e("bk-button-value", c);
export { c as BkButtonValue };
