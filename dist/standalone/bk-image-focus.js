import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Y as o, _ as d, c, ct as i, it as f, t, tt as s, z as r } from "./chunks/base-BmP-RTiA.js";
import { g as l } from "./chunks/state-C5jUTwtS.js";
import { v as u } from "./chunks/parts-Ck7O1K0a.js";
import { n } from "./chunks/slider-g4LrxRsw.js";
import { a, t as p } from "./chunks/common-CB91Ehn2.js";
// dist/i18n/parts/en/components/bk-image-focus.js
c("en", "components/bk-image-focus", {
	focusArea: "Focus area",
	focusAreaValue: "{x} from the left, {y} from the top",
	focusFailed: "Cannot focus",
	focusLocked: "In focus",
	focusSeeking: "Focusing…"
});
// dist/components/bk-image-focus.js
var m = class extends o {
	static properties = {
		x: { type: Number },
		y: { type: Number },
		width: { type: Number },
		height: { type: Number },
		status: {
			reflect: !0,
			useDefault: !0
		},
		movable: {
			type: Boolean,
			reflect: !0
		},
		fields: {
			attribute: !1,
			hasChanged: a
		},
		label: {}
	};
	internals = this.attachInternals();
	i18n = new t(this);
	constructor() {
		super(), this.x = 50, this.y = 50, this.width = 8, this.height = 12, this.status = "idle", this.movable = !1, this.fields = [];
	}
	static styles = [
		d,
		r,
		i`
    :host { position: absolute; inset: 0; pointer-events: none !important; /* also in the overlay of bk-stage */ --_bk-image-focus-c: var(--bk-image-focus-color, var(--bk-on-media)); }
    :host([status="locked"]) { --_bk-image-focus-c: var(--bk-image-focus-locked, var(--bk-on-media-success)); }
    :host(:state(fields)) { --_bk-image-focus-c: var(--bk-image-focus-color, var(--bk-on-media)); }
    :host([status="failed"]) { --_bk-image-focus-c: var(--bk-image-focus-failed, var(--bk-on-media-danger)); }
    .frame {
      --_bk-image-focus-l: var(--bk-image-focus-line, var(--bk-indicator-width)); --_bk-image-focus-k: var(--bk-image-focus-corner, 26%);
      --_bk-image-focus-w: calc(var(--_bk-image-focus-width) * 1%); --_bk-image-focus-h: calc(var(--_bk-image-focus-height) * 1%);
      position: absolute; box-sizing: border-box; inline-size: var(--_bk-image-focus-w); block-size: var(--_bk-image-focus-h);
      /* A place in a picture: it does not follow the writing direction. */
      left: calc(var(--_bk-image-focus-x) * 1% - var(--_bk-image-focus-w) / 2); top: calc(var(--_bk-image-focus-y) * 1% - var(--_bk-image-focus-h) / 2);
      color: var(--_bk-image-focus-c); filter: drop-shadow(0 0 1px var(--bk-image-focus-shadow, var(--bk-media-backdrop)));
      background:
        linear-gradient(currentColor, currentColor) 0 0 / var(--_bk-image-focus-k) var(--_bk-image-focus-l), linear-gradient(currentColor, currentColor) 0 0 / var(--_bk-image-focus-l) var(--_bk-image-focus-k),
        linear-gradient(currentColor, currentColor) 100% 0 / var(--_bk-image-focus-k) var(--_bk-image-focus-l), linear-gradient(currentColor, currentColor) 100% 0 / var(--_bk-image-focus-l) var(--_bk-image-focus-k),
        linear-gradient(currentColor, currentColor) 0 100% / var(--_bk-image-focus-k) var(--_bk-image-focus-l), linear-gradient(currentColor, currentColor) 0 100% / var(--_bk-image-focus-l) var(--_bk-image-focus-k),
        linear-gradient(currentColor, currentColor) 100% 100% / var(--_bk-image-focus-k) var(--_bk-image-focus-l), linear-gradient(currentColor, currentColor) 100% 100% / var(--_bk-image-focus-l) var(--_bk-image-focus-k);
      background-repeat: no-repeat; transition: color var(--bk-duration-fast), scale var(--bk-duration) var(--bk-ease);
    }
    :host([status="seeking"]) .frame { scale: 1.18; }
    :host([movable]) .frame { pointer-events: auto; cursor: move; touch-action: none; }
    /* A small frame keeps a target that a finger hits. */
    :host([movable]) .frame::after { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .field {
      position: absolute; box-sizing: border-box; left: calc((var(--_bk-image-focus-field-x) - var(--_bk-image-focus-field-w) / 2) * 1%); top: calc((var(--_bk-image-focus-field-y) - var(--_bk-image-focus-field-h) / 2) * 1%);
      inline-size: calc(var(--_bk-image-focus-field-w) * 1%); block-size: calc(var(--_bk-image-focus-field-h) * 1%); border: var(--bk-image-focus-field-line, var(--bk-border-width)) solid var(--bk-image-focus-color, var(--bk-on-media));
      filter: drop-shadow(0 0 1px var(--bk-image-focus-shadow, var(--bk-media-backdrop)));
    }
    .field.locked { border-color: var(--bk-image-focus-locked, var(--bk-on-media-success)); border-width: calc(2 * var(--bk-image-focus-field-line, var(--bk-border-width))); }
    .field.failed { border-color: var(--bk-image-focus-failed, var(--bk-on-media-danger)); }
    .frame:focus { outline: none; }
    .frame:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) { .frame, .field { forced-color-adjust: none; } }
  `
	];
	willUpdate(e) {
		super.willUpdate(e), this.fields?.length ? this.internals.states.add("fields") : this.internals.states.delete("fields"), u(this, {
			"--_bk-image-focus-x": String(this.x),
			"--_bk-image-focus-y": String(this.y),
			"--_bk-image-focus-width": String(this.width),
			"--_bk-image-focus-height": String(this.height)
		});
	}
	moveTo(e, o) {
		let d = (e, o) => Math.round(Math.min(100 - o / 2, Math.max(o / 2, e)) * 10) / 10, c = d(e, this.width), i = d(o, this.height);
		return c === this.x && i === this.y ? !1 : (this.x = c, this.y = i, l(this, "input"), !0);
	}
	onKeydown(e) {
		if (!this.movable || e.ctrlKey || e.altKey || e.metaKey) return;
		let o = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1]
		}[e.key];
		if (!o) return;
		e.preventDefault();
		let d = e.shiftKey ? 10 : 1;
		this.moveTo(this.x + o[0] * d, this.y + o[1] * d) && l(this, "change");
	}
	onPointerdown(e) {
		if (!this.movable || e.button !== 0) return;
		e.preventDefault();
		let o = e.currentTarget, d = this.getBoundingClientRect(), { x: c, y: i } = this;
		o.focus({ preventScroll: !0 }), n(e, o, (o, f) => {
			this.moveTo(c + (o - e.clientX) / (d.width || 1) * 100, i + (f - e.clientY) / (d.height || 1) * 100);
		}, (e) => {
			(this.x !== c || this.y !== i) && (e ? this.moveTo(c, i) : l(this, "change"));
		});
	}
	render() {
		let e = (e) => new Intl.NumberFormat(this.i18n.locale, { style: "percent" }).format(Math.round(e) / 100), o = this.label || this.i18n.t("focusArea"), d = {
			idle: "",
			seeking: this.i18n.t("focusSeeking"),
			locked: this.i18n.t("focusLocked"),
			failed: this.i18n.t("focusFailed")
		}[this.status] ?? "";
		return f`${this.fields?.map((e) => f`<span class="field ${e.status ?? ""}" part="field" aria-hidden="true" style=${p({
			"--_bk-image-focus-field-x": String(e.x),
			"--_bk-image-focus-field-y": String(e.y),
			"--_bk-image-focus-field-w": String(e.width),
			"--_bk-image-focus-field-h": String(e.height)
		})}></span>`)}<div class="frame" part="frame" role=${this.movable ? "slider" : "img"} tabindex=${this.movable ? "0" : s} aria-label=${o}
      aria-valuemin=${this.movable ? "0" : s} aria-valuemax=${this.movable ? "100" : s} aria-valuenow=${this.movable ? Math.round(this.x) : s}
      aria-valuetext=${this.movable ? this.i18n.t("focusAreaValue", {
			x: e(this.x),
			y: e(this.y)
		}) : s}
      @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown}></div><span class="sr-only" role="status">${d}</span>`;
	}
};
e("bk-image-focus", m);
export { m as BkImageFocus };
