import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/styles-BFPFCrrC.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/grid-C88MnI00.js";
import "./bk-calendar.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-8bjDarmA.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/calendar-CKEqX7RM.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a as e, u as t } from "./chunks/lit-CE6ENMV5.js";
import { t as n } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as r } from "./chunks/live-ISisUpQe.js";
import { c as i, f, l } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/define-WfZfIn-y.js";
import { t as c } from "./chunks/events-CslF_ewR.js";
import { n as o } from "./chunks/date-field-CM2422-D.js";
import { t as u } from "./chunks/text-field-DTflR3o7.js";
import { a } from "./chunks/format-BNlDjox6.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import { r as d } from "./chunks/submit-BjBGB8OW.js";
// dist/i18n/parts/load/components/bk-input-duration.js
l("en", "components/bk-input-duration", {
	durationOverflow: "Enter {duration} or less.",
	durationStep: "Enter a valid duration, for example {duration}.",
	durationUnderflow: "Enter {duration} or more.",
	timeEmpty: "empty",
	timeHours: "Hours",
	timeMinutes: "Minutes",
	valueRequired: "Enter a value."
}), i("components/bk-input-duration", { de: () => import("./chunks/bk-input-duration-DLIJ_nt0.js") });
// dist/components/bk-input-duration.js
var p = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:[.,]\d+)?)S)?)?$/i;
function m(e) {
	let t = e ? p.exec(e.trim()) : null;
	if (!t || e.trim().toUpperCase() === "P" || /T$/i.test(e.trim())) return null;
	let [, n, r, i, f] = t;
	return (n ?? 0) * 1440 + (r ?? 0) * 60 + +(i ?? 0) + Math.floor((f?.replace(",", ".") ?? 0) / 60);
}
function h(e) {
	let t = Math.max(0, Math.floor(e)), n = Math.floor(t / 60), r = t % 60;
	return n && r ? `PT${n}H${r}M` : n ? `PT${n}H` : `PT${r}M`;
}
var g = {
	hour: "timeHours",
	minute: "timeMinutes"
}, _ = /* @__PURE__ */ new Set([
	":",
	".",
	",",
	" ",
	"/",
	"-",
	"h"
]), v = 99, y = class extends u {
	static properties = {
		...u.properties,
		value: { noAccessor: !0 },
		min: {},
		max: {},
		step: {},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		enterKeyHint: { attribute: "enterkeyhint" },
		locale: {},
		segs: { state: !0 }
	};
	defaultValue = "";
	buffer = "";
	lastValue = "";
	constructor() {
		super(), this.readonly = !1, this.enterKeyHint = "", this.segs = {
			hour: null,
			minute: null
		};
	}
	get minutes() {
		let { hour: e, minute: t } = this.segs;
		return e === null && t === null ? null : (e ?? 0) * 60 + (t ?? 0);
	}
	fromMinutes(e) {
		return e === null ? {
			hour: null,
			minute: null
		} : {
			hour: Math.floor(e / 60),
			minute: e % 60
		};
	}
	get value() {
		let e = this.minutes;
		return e === null ? "" : h(e);
	}
	set value(e) {
		let t = this.value;
		this.segs = this.fromMinutes(m(e)), this.lastValue = this.value, this.requestUpdate("value", t);
	}
	get valueAsNumber() {
		let e = this.minutes;
		return e === null ? NaN : e * 6e4;
	}
	set valueAsNumber(e) {
		this.value = Number.isFinite(e) && e >= 0 ? h(e / 6e4) : "";
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "";
	}
	get control() {
		return this.renderRoot?.querySelector(".segment") ?? null;
	}
	formValue() {
		return this.value || null;
	}
	resetValue() {
		this.value = this.defaultValue;
	}
	restoreValue(e) {
		this.value = e;
	}
	get localeName() {
		return this.locale || this.i18n.locale;
	}
	tr(e, t) {
		return this.locale ? f(this.locale, e, t) : this.i18n.t(e, t);
	}
	unitText(e, t, n) {
		return x(this.localeName, t, n).format(e);
	}
	formatMinutes(e) {
		return a(e * 6e4, { locale: this.localeName });
	}
	get stepMinutes() {
		let e = m(this.step);
		return e && e > 0 ? e : 1;
	}
	computeValidity() {
		let e = this.minutes;
		if (e === null) return this.required ? {
			flags: { valueMissing: !0 },
			message: this.tr("valueRequired")
		} : {
			flags: {},
			message: ""
		};
		let t = m(this.min), n = m(this.max);
		if (t !== null && e < t) return {
			flags: { rangeUnderflow: !0 },
			message: this.tr("durationUnderflow", { duration: this.formatMinutes(t) })
		};
		if (n !== null && e > n) return {
			flags: { rangeOverflow: !0 },
			message: this.tr("durationOverflow", { duration: this.formatMinutes(n) })
		};
		let r = this.stepMinutes, i = t ?? 0;
		if ((e - i) % r !== 0) {
			let t = i + Math.round((e - i) / r) * r;
			return {
				flags: { stepMismatch: !0 },
				message: this.tr("durationStep", { duration: this.formatMinutes(t) })
			};
		}
		return {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		let t = this.segments;
		(t.find((e) => this.segs[e.dataset.seg] === null) ?? t[0])?.focus(e);
	}
	blur() {
		this.shadowRoot?.activeElement?.blur();
	}
	get segments() {
		return [...this.renderRoot?.querySelectorAll(".segment") ?? []];
	}
	get maxHours() {
		let e = m(this.max);
		return e === null ? v : Math.floor(e / 60);
	}
	bounds(e) {
		return e === "hour" ? [0, this.maxHours] : [0, 59];
	}
	set(e, t) {
		if (this.segs[e] === t) return;
		let n = {
			...this.segs,
			[e]: t
		};
		if (t !== null && this.minutes === null) for (let e of Object.keys(n)) n[e] ??= 0;
		this.segs = n, this.changed();
	}
	setMinutes(e) {
		let t = this.fromMinutes(e);
		(t.hour !== this.segs.hour || t.minute !== this.segs.minute) && (this.segs = t, this.changed());
	}
	changed() {
		c(this, "input");
		let e = this.value;
		e !== this.lastValue && (this.lastValue = e, c(this, "change"));
	}
	stepSegment(e, t, n = !1) {
		let r = m(this.max) ?? 5999, i = e === "hour" ? 60 : this.stepMinutes < 60 ? this.stepMinutes : 1, f = i * (n ? 10 : 1), l = this.minutes;
		if (l === null) return this.setMinutes(t > 0 ? Math.min(i, r) : 0);
		let s = e === "minute" ? l % i : 0, c = t > 0 ? l - s + f : s ? l - s : l - f;
		this.setMinutes(Math.min(r, Math.max(0, c)));
	}
	move(e, t) {
		let n = this.segments, r = n[n.indexOf(e) + t];
		return r?.focus(), !!r;
	}
	onSegmentFocus() {
		this.buffer = "";
	}
	typeDigit(e, t, n) {
		let [, r] = this.bounds(t), i = this.buffer ? +(this.buffer + n) : NaN;
		this.buffer && i <= r ? (this.buffer += String(n), this.set(t, i), i * 10 > r && (this.buffer = "", this.move(e, 1))) : (this.buffer = String(n), this.set(t, Math.min(n, r)), n * 10 > r && (this.buffer = "", this.move(e, 1)));
	}
	typeText(e, t, n) {
		for (let r of o(n)) {
			let n = "0123456789".indexOf(r);
			n >= 0 ? this.typeDigit(e, t, n) : _.has(r.toLowerCase()) && this.segs[t] !== null && (this.buffer = "", this.move(e, 1));
		}
	}
	onSegmentKeydown(e) {
		let t = e.currentTarget, n = t.dataset.seg;
		if (e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey) return;
		if (e.key === "Enter") {
			e.preventDefault();
			let t = this.internals.form;
			t && setTimeout(() => d(t));
			return;
		}
		let r = !this.readonly && !this.isDisabled, [i, f] = this.bounds(n);
		switch (e.key) {
			case "ArrowLeft":
			case "ArrowRight":
				this.move(t, e.key === "ArrowRight" ? 1 : -1);
				break;
			case "ArrowUp":
			case "ArrowDown":
				r && this.stepSegment(n, e.key === "ArrowUp" ? 1 : -1), this.buffer = "";
				break;
			case "PageUp":
			case "PageDown":
				r && this.stepSegment(n, e.key === "PageUp" ? 1 : -1, !0), this.buffer = "";
				break;
			case "Home":
			case "End":
				r && this.set(n, e.key === "Home" ? i : f), this.buffer = "";
				break;
			case "Backspace":
			case "Delete":
				if (this.buffer = "", !r) break;
				this.segs[n] === null && e.key === "Backspace" ? this.move(t, -1) : this.set(n, null);
				break;
			default:
				if (e.key.length !== 1) return;
				r && this.typeText(t, n, e.key);
		}
		e.preventDefault();
	}
	onBeforeInput(e) {
		if (e.preventDefault(), this.readonly || this.isDisabled) return;
		let t = e.currentTarget, n = t.dataset.seg;
		e.inputType.startsWith("delete") ? (this.buffer = "", this.set(n, null)) : e.data && this.typeText(t, n, e.data);
	}
	get filled() {
		return this.minutes !== null;
	}
	get changeable() {
		return super.changeable && !this.readonly;
	}
	emptyValue() {
		this.buffer = "", this.segs = {
			hour: null,
			minute: null
		}, this.lastValue = "";
	}
	onLabelClick(e) {
		e.target.closest("label") && this.focus();
	}
	static styles = [u.styles, t`
    :host { --_bk-text-field-font-size: var(--bk-input-duration-font-size); }
    .box { cursor: text; }
    :host .box:has(.action) { padding-inline-end: var(--bk-space-1); }
    .segments {
      flex: 1; min-width: 0; display: flex; align-items: center; white-space: nowrap;
      font-size: var(--_bk-text-field-fs); font-variant-numeric: tabular-nums;
      --_bk-input-duration-seg-pad: var(--bk-input-duration-segment-padding, var(--bk-space-0));
    }
    /* The first text lines up with the text of the other fields; the focus box of the segment reaches into the field padding. */
    .segments > .segment:first-child { margin-inline-start: calc((2ch - var(--_bk-input-duration-seg-w)) / 2); }
    .segment {
      display: inline-flex; align-items: center; justify-content: center; position: relative; min-block-size: var(--bk-space-6);
      padding-inline: var(--_bk-input-duration-seg-pad);
      /* A segment is a target of at least --bk-target-floor (WCAG 2.5.8). */
      --_bk-input-duration-seg-w: max(calc(2ch + 2 * var(--_bk-input-duration-seg-pad)), var(--bk-target-floor));
      min-inline-size: var(--_bk-input-duration-seg-w);
      border-radius: var(--bk-input-duration-segment-radius, var(--bk-radius-xs));
      caret-color: transparent; outline: none; text-align: center; -webkit-tap-highlight-color: transparent;
    }
    .segment::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .segment::selection { background: transparent; }
    .segment.empty { color: var(--bk-input-duration-placeholder, var(--bk-field-placeholder, var(--bk-text-faint))); }
    .segment:focus {
      background: var(--bk-input-duration-segment-focus-bg, var(--bk-accent-solid));
      color: var(--bk-input-duration-segment-focus-fg, var(--bk-on-accent));
    }
    .unit {
      color: var(--bk-input-duration-unit-color, var(--bk-text-muted)); white-space: pre;
      margin-inline-start: var(--bk-input-duration-unit-gap, var(--bk-space-1));
    }
    .unit:not(:last-child) { margin-inline-end: var(--bk-input-duration-gap, var(--bk-space-2)); }
    :host([disabled]) .box { cursor: not-allowed; }
    @media (forced-colors: active) {
      .segment:focus { background: Highlight; color: HighlightText; forced-color-adjust: none; }
    }
  `];
	unitLabel(e, t) {
		return x(this.localeName, e, "short").formatToParts(t).find((e) => e.type === "unit")?.value ?? "";
	}
	renderSegment(t, i) {
		let f = this.segs[t], [l, s] = this.bounds(t), c = f ?? (this.minutes === null ? null : 0), o = t === "minute" ? 2 : 1, u = f === null ? "-".repeat(o) : function(e, t) {
			let n = `${e}|${t}`, r = S.get(n);
			if (!r) {
				try {
					r = new Intl.NumberFormat(e, {
						minimumIntegerDigits: t,
						useGrouping: !1
					});
				} catch {
					r = new Intl.NumberFormat("en", {
						minimumIntegerDigits: t,
						useGrouping: !1
					});
				}
				S.set(n, r);
			}
			return r;
		}(this.localeName, o).format(f), a = this.isDisabled, d = !a && !this.readonly;
		return e`<span role="spinbutton" part="segment segment-${t}" class="segment ${f === null ? "empty" : ""}" data-seg=${t}
      id=${n(t === "hour" ? "control" : void 0)} tabindex=${a ? "-1" : "0"}
      contenteditable=${d ? "true" : "false"} inputmode="numeric" spellcheck="false"
      autocapitalize="off" autocorrect="off" enterkeyhint=${this.enterKeyHint || "next"} aria-label=${this.tr(g[t])}
      aria-valuenow=${n(c === null ? void 0 : c)} aria-valuemin=${l} aria-valuemax=${s}
      aria-valuetext=${c === null ? this.tr("timeEmpty") : this.unitText(c, t, "long")} aria-invalid=${i ? "true" : "false"}
      aria-required=${this.required ? "true" : "false"} aria-readonly=${n(this.readonly ? "true" : void 0)}
      aria-disabled=${n(a ? "true" : void 0)}
      .textContent=${r(u)} @keydown=${this.onSegmentKeydown} @beforeinput=${this.onBeforeInput} @focus=${this.onSegmentFocus}></span>
      <span class="unit" part="unit" aria-hidden="true">${this.unitLabel(t, f ?? 2)}</span>`;
	}
	render() {
		let t = this.descriptionIds(), r = this.showInvalid;
		return e`<div class="field-root" @click=${this.onLabelClick}>
      ${this.renderField(e`<div class=${this.boxClass} part="box" role="group"
            aria-labelledby=${n(this.label ? "label" : void 0)} aria-label=${n(this.label ? void 0 : this.forwardedName)}
            aria-describedby=${n(t)} aria-disabled=${n(this.isDisabled ? "true" : void 0)}>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <div class="segments" dir="ltr">
            ${this.renderSegment("hour", r)}${this.renderSegment("minute", r)}
          </div>
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
        </div>`)}
    </div>`;
	}
}, b = /* @__PURE__ */ new Map();
function x(e, t, n) {
	let r = `${e}|${t}|${n}`, i = b.get(r);
	if (!i) {
		try {
			i = new Intl.NumberFormat(e, {
				style: "unit",
				unit: t,
				unitDisplay: n
			});
		} catch {
			i = new Intl.NumberFormat("en", {
				style: "unit",
				unit: t,
				unitDisplay: n
			});
		}
		b.set(r, i);
	}
	return i;
}
var S = /* @__PURE__ */ new Map();
s("bk-input-duration", y);
export { y as BkInputDuration, h as formatIsoDuration, m as parseIsoDuration };
