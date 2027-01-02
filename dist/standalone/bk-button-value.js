import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { B as e, X as f, _ as p, at as m, c, lt as a, nt as o, q as s, t } from "./chunks/base-BHYrK8c5.js";
import { U as l, st as u } from "./chunks/common-DByvcmBg.js";
import { _ as d } from "./chunks/state-C5jUTwtS.js";
import { i, n, r, t as h } from "./chunks/wheel-CWlrsx0t.js";
// dist/i18n/parts/en/components/bk-button-value.js
c("en", "components/bk-button-value", { valueRefused: "{value} refused" });
// dist/components/bk-button-value.js
var g = class extends f {
	static shadowRootOptions = {
		...f.shadowRootOptions,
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
		steppable: { type: Boolean },
		size: {
			reflect: !0,
			useDefault: !0
		},
		align: {
			reflect: !0,
			useDefault: !0
		},
		...r
	};
	i18n = new t(this);
	answer = new n(this);
	forwarded = {};
	constructor() {
		super(), this.label = "", this.value = "", this.pressed = !1, this.readonly = !1, this.disabled = !1, this.steppable = !1, this.size = "md", this.align = "start", this.pending = !1, this.refused = "";
	}
	static styles = [
		p,
		e,
		i,
		a`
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
    /* Over the name, without a width of its own: the columns of a row stay. */
    .refused { grid-area: 1 / 1; inline-size: 0; display: flex; font-size: var(--bk-button-value-label-size, var(--bk-text-xs)); line-height: var(--bk-line-height-body); color: var(--bk-button-value-refused-color, var(--bk-danger-text)); white-space: nowrap; }
    :host([align="center"]) .refused { justify-content: center; }
    :host([align="end"]) .refused { justify-content: end; }
    .control.no .label { grid-area: 1 / 1; opacity: 0; }
    .control.no .value { grid-row: 2; }
    .value { font-size: var(--_bk-button-value-size); line-height: var(--bk-line-height-tight); font-weight: var(--bk-button-value-weight, var(--bk-weight-medium)); letter-spacing: var(--bk-tracking-heading); color: var(--bk-button-value-color, var(--bk-text)); white-space: nowrap; font-variant-numeric: tabular-nums; transition: color var(--bk-duration-fast); }
    :host([size="sm"]) .value { letter-spacing: normal; }
    :host([pressed]) :is(.label, .value) { color: var(--bk-button-value-active, var(--bk-accent-text)); }
    :host([readonly]) .control { cursor: default; }
    :host([readonly]) .value { color: var(--bk-text-muted); }
    @media (forced-colors: active) { :host([pressed]) :is(.label, .value) { color: Highlight; } }
  `
	];
	willUpdate(e) {
		super.willUpdate(e), this.answer.update(e, this.i18n, () => ({
			label: this.label,
			refused: this.refused,
			value: this.value
		}));
	}
	forwardAria(e) {
		let f = Object.fromEntries(Object.entries(e).filter(([, e]) => e !== void 0));
		this.forwarded = {
			...this.forwarded,
			...f
		}, this.requestUpdate();
	}
	click() {
		this.renderRoot?.querySelector(".control")?.click();
	}
	onClick(e) {
		this.readonly && (e.preventDefault(), e.stopImmediatePropagation());
	}
	wheel = new h();
	onWheel(e) {
		if (!this.steppable || this.readonly || this.disabled) return;
		let f = this.wheel.take(e);
		f && d(this, "step", { steps: f });
	}
	render() {
		let e = this.forwarded, f = e.haspopup != null || e.expanded != null;
		return m`<button class="control ${this.refused ? "no" : ""}" part="control" type="button" ?disabled=${this.disabled} aria-disabled=${this.readonly ? "true" : o} aria-busy=${this.pending ? "true" : o}
      aria-pressed=${f ? o : String(this.pressed)} aria-haspopup=${u(e.haspopup ?? void 0)} aria-expanded=${u(e.expanded == null ? void 0 : String(e.expanded))}
      .ariaControlsElements=${l(e.controls)} aria-description=${u(e.description ?? void 0)}
      @click=${this.onClick} @wheel=${this.onWheel} @pointermove=${this.wheel.move} @pointerleave=${this.wheel.leave}><span class="label" part="label">${this.label}${this.note ? m` ${this.note}` : o}</span>${this.refused ? m` <span class="refused" part="refused"><s aria-hidden="true">${this.refused}</s><span class="sr-only">${this.i18n.t("valueRefused", { value: this.refused })}</span></span>` : o} <span class="value ${this.answer.waits ? "waits" : ""}" part="value">${this.value}</span></button>`;
	}
};
s("bk-button-value", g);
export { g as BkButtonValue };
