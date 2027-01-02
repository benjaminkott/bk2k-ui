import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { E as e, T as t, _, at as f, c, lt as u, nt as o, q as h, t as l } from "./chunks/base-BHYrK8c5.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a, n, r } from "./chunks/parts-wdcVs4U-.js";
import { a as p, t as m } from "./chunks/common-DByvcmBg.js";
import { s } from "./chunks/slider-CmPx-Wue.js";
import { i, n as d, r as v, t as y } from "./chunks/wheel-CWlrsx0t.js";
// dist/i18n/parts/en/components/bk-input-dial.js
c("en", "components/bk-input-dial", { options: "Options" });
// dist/components/bk-input-dial.js
var b = { fromAttribute(e) {
	try {
		let t = JSON.parse(e ?? "[]");
		return Array.isArray(t) ? t.map((e) => typeof e == "object" && e ? e : { value: String(e) }) : [];
	} catch {
		return [];
	}
} }, x = class extends a {
	static properties = {
		...a.properties,
		value: {},
		options: {
			converter: b,
			hasChanged: p
		},
		label: {},
		hint: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		...v
	};
	i18n = new l(this);
	answer = new d(this);
	defaultValue;
	constructor() {
		super(), this.value = "", this.options = [], this.label = "", this.hint = "", this.size = "md", this.pending = !1, this.refused = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ??= this.getAttribute("value") ?? void 0;
	}
	static styles = [
		_,
		t,
		e,
		i,
		u`
    :host { display: block; min-inline-size: 0; --_bk-input-dial-h: var(--bk-input-dial-height, calc(1.5 * var(--bk-control-md))); --_bk-input-dial-dir: 1; }
    :host([size="sm"]) { --_bk-input-dial-h: var(--bk-input-dial-height, calc(1.5 * var(--bk-control-sm))); }
    :host([size="lg"]) { --_bk-input-dial-h: var(--bk-input-dial-height, calc(1.5 * var(--bk-control-lg))); }
    :host(:dir(rtl)) { --_bk-input-dial-dir: -1; }
    .dial {
      --_bk-input-dial-w: var(--bk-input-dial-step, var(--bk-space-16));
      position: relative; block-size: var(--_bk-input-dial-h); overflow: clip; cursor: ew-resize; touch-action: pan-y; user-select: none; -webkit-user-select: none;
      background: var(--bk-input-dial-bg, transparent); border-radius: var(--bk-input-dial-radius, var(--bk-radius-md));
      -webkit-tap-highlight-color: transparent;
    }
    .dial:focus { outline: none; }
    .dial:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .dial[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .view {
      --_bk-input-dial-fade: var(--bk-input-dial-fade, 18%);
      position: absolute; inset: 0;
      mask: linear-gradient(90deg, transparent, currentColor var(--_bk-input-dial-fade), currentColor calc(100% - var(--_bk-input-dial-fade)), transparent);
    }
    /* The strip starts in the middle. It moves by whole values, and during a drag by the part of a value too. */
    .strip {
      position: absolute; inset-block: 0; inset-inline-start: 50%; display: flex;
      translate: calc(var(--_bk-input-dial-dir) * -1 * (var(--_bk-input-dial-at, 0) + 0.5) * var(--_bk-input-dial-w)) 0;
      transition: translate var(--bk-duration-fast) var(--bk-ease);
    }
    .strip.held { transition: none; }
    .strip.rolls { transition: translate var(--bk-duration-slow) var(--bk-ease-enter); }
    .option {
      position: relative; flex: none; inline-size: var(--_bk-input-dial-w); text-align: center; white-space: nowrap;
      font-size: var(--bk-input-dial-font-size, var(--bk-type-small)); line-height: round(calc(var(--_bk-input-dial-h) * 0.6), 1px); font-variant-numeric: tabular-nums;
      color: var(--bk-input-dial-color, var(--bk-text-muted)); transition: color var(--bk-duration-fast);
    }
    @media (hover: hover) { .dial:not([aria-disabled="true"]) .option:hover { color: var(--bk-text); } }
    .option.current { color: var(--bk-input-dial-active, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold); }
    .option.refused { color: var(--bk-input-dial-refused-color, var(--bk-danger-text)); text-decoration: line-through; }
    .option::after, .mark {
      content: ""; position: absolute; inset-block-end: round(calc(var(--_bk-input-dial-h) * 0.14), 1px);
      inset-inline-start: round(calc((100% - var(--_bk-input-dial-line)) / 2), 1px); inline-size: var(--_bk-input-dial-line);
    }
    .option::after { --_bk-input-dial-line: var(--bk-border-width); block-size: round(calc(var(--_bk-input-dial-h) * 0.14), 1px); background: var(--bk-input-dial-tick, var(--bk-line-strong)); }
    .option.major::after { block-size: round(calc(var(--_bk-input-dial-h) * 0.22), 1px); background: var(--bk-input-dial-major-tick, var(--bk-text-muted)); }
    .mark {
      --_bk-input-dial-line: var(--bk-input-dial-mark-width, var(--bk-indicator-width));
      block-size: round(calc(var(--_bk-input-dial-h) * 0.3), 1px); border-radius: var(--bk-radius-full);
      background: var(--bk-input-dial-active, var(--bk-accent-text)); pointer-events: none;
    }
    .colors { position: absolute; inset-inline: 0; inset-block-end: 0; block-size: var(--bk-space-1); background: linear-gradient(to right, var(--_bk-input-dial-colors)); }
    :host(:dir(rtl)) .colors { background: linear-gradient(to left, var(--_bk-input-dial-colors)); }
    @media (forced-colors: active) { .option::after { background: CanvasText; } .mark { background: Highlight; } .option.current { color: Highlight; } .colors { forced-color-adjust: none; } }
  `
	];
	get index() {
		return Math.max(0, this.options.findIndex((e) => e.value === this.value));
	}
	willUpdate(e) {
		super.willUpdate(e), (e.has("value") || e.has("options")) && this.options.length && (this.value = this.options[this.index].value);
		let t = (e) => this.options.find((t) => t.value === e)?.label ?? e;
		this.answer.update(e, this.i18n, () => ({
			label: this.label || this.forwardedName || "",
			refused: t(this.refused),
			value: t(this.value)
		}));
	}
	get control() {
		return this.renderRoot?.querySelector(".dial") ?? null;
	}
	computeValidity() {
		return {
			flags: {},
			message: ""
		};
	}
	formValue() {
		return this.value;
	}
	resetValue() {
		this.value = this.defaultValue ?? "";
	}
	restoreValue(e) {
		this.value = e;
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	stepUp(e = 1) {
		this.go(this.index + e);
	}
	stepDown(e = 1) {
		this.go(this.index - e);
	}
	clamp(e) {
		return Math.min(this.options.length - 1, Math.max(0, e));
	}
	go(e) {
		let t = this.options[this.clamp(Math.round(e))]?.value;
		return t === void 0 || t === this.value ? !1 : (this.value = t, !0);
	}
	goFromUser(e) {
		return this.go(e) ? (g(this, "input"), !0) : !1;
	}
	onKeydown(e) {
		if (this.isDisabled || this.dragging || e.ctrlKey || e.altKey || e.metaKey) return;
		let t = this.index, _ = this.matches(":dir(rtl)") ? -1 : 1, f = {
			ArrowRight: t + _,
			ArrowLeft: t - _,
			ArrowUp: t + 1,
			ArrowDown: t - 1,
			PageUp: t + 5,
			PageDown: t - 5,
			Home: 0,
			End: this.options.length - 1
		}[e.key];
		f !== void 0 && (e.preventDefault(), this.goFromUser(f) && g(this, "change"));
	}
	wheel = new y();
	onWheel(e) {
		if (this.isDisabled || this.dragging) return;
		let t = this.wheel.take(e);
		t && this.goFromUser(this.index + t) && g(this, "change");
	}
	dragging = !1;
	onPointerdown(e) {
		if (e.button !== 0 || this.isDisabled || this.dragging || !this.options.length) return;
		let t = e.currentTarget, _ = t.querySelector(".strip"), f = e.target.closest(".option");
		e.preventDefault();
		let c = _.firstElementChild.getBoundingClientRect().width || 1, u = this.matches(":dir(rtl)") ? 1 : -1, o = this.value, h = this.index, l = this.options.length - 1, a = e.clientX, n = h, r = !1, p = [], m = (e) => _.style.setProperty("--_bk-input-dial-at", String(e));
		s(e, t, !1, {
			start: (e) => {
				a = e, this.control?.focus({ preventScroll: !0 }), this.dragging = !0;
			},
			move: (e) => {
				!r && Math.abs(e - a) < 3 || (r = !0, _.classList.remove("rolls"), _.classList.add("held"), n = h + u * (e - a) / c, p = [...p.slice(-4), [performance.now(), n]], m(n < 0 ? n / 3 : n > l ? l + (n - l) / 3 : n), this.goFromUser(n));
			},
			end: (e) => {
				if (this.dragging = !1, _.classList.remove("held"), e) this.value !== o && (this.value = o, g(this, "input"));
				else if (r) {
					let [e, t] = [p[0], p.at(-1)], f = performance.now() - t[0] < 60 && t[0] > e[0] ? (t[1] - e[1]) / (t[0] - e[0]) : 0;
					_.classList.toggle("rolls", Math.abs(f) > .004), this.goFromUser(n + Math.min(6, Math.max(-6, f * 140)));
				} else f && this.goFromUser([..._.querySelectorAll(".option")].indexOf(f));
				m(this.index), !e && this.value !== o && g(this, "change");
			}
		});
	}
	updated(e) {
		super.updated(e), !this.dragging && (e.has("value") || e.has("options")) && this.renderRoot.querySelector(".strip")?.style.setProperty("--_bk-input-dial-at", String(this.index));
	}
	strip() {
		let e = this.options.filter((e) => e.color).map((e) => e.color), t = this.index;
		return f`<div class="view" aria-hidden="true"><div class="strip" part="strip">
      ${this.options.map((e, _) => f`<span class="option ${_ === t ? `current ${this.answer.waits ? "waits" : ""}` : ""} ${this.refused && e.value === this.refused ? "refused" : ""} ${e.major ? "major" : ""}" part="option">${e.label ?? e.value}</span>`)}
      ${e.length > 1 ? f`<span class="colors" style=${m({ "--_bk-input-dial-colors": e.join(", ") })}></span>` : o}
    </div></div>`;
	}
	render() {
		let e = this.index, t = this.options[e], _ = this.validationText, c = this.fieldHint(this.hint);
		return r({
			label: this.label,
			hint: c,
			error: _,
			labelFor: "dial",
			control: f`<div id="dial" class="dial" part="control" role="slider" tabindex=${this.isDisabled ? "-1" : "0"}
        aria-labelledby=${this.label ? "label" : o} aria-label=${this.label ? o : this.forwardedName ?? o}
        aria-describedby=${n(c, _) ?? o} aria-disabled=${this.isDisabled ? "true" : o} aria-busy=${this.pending ? "true" : o}
        aria-valuemin="0" aria-valuemax=${Math.max(0, this.options.length - 1)} aria-valuenow=${e} aria-valuetext=${t?.label ?? t?.value ?? ""}
        @keydown=${this.onKeydown} @pointerdown=${this.onPointerdown} @wheel=${this.onWheel}
        @pointermove=${this.wheel.move} @pointerleave=${this.wheel.leave}>${this.strip()}<span class="mark" part="mark"></span></div>`
		});
	}
};
h("bk-input-dial", x);
export { x as BkInputDial };
