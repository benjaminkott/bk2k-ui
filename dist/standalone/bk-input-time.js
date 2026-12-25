import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/slots-Cd1uug7b.js";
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
import "./chunks/form-control-Br-yW5kK.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/calendar-CKEqX7RM.js";
import { a as e, u as t } from "./chunks/lit-CE6ENMV5.js";
import { t as n } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as r } from "./chunks/live-ISisUpQe.js";
import { c as i, f as a, l as o } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/define-C1_30Ewy.js";
import { t as c } from "./chunks/events-CslF_ewR.js";
import { n as l } from "./chunks/date-field-Djm0ZO-o.js";
import { t as u } from "./chunks/text-field-DlHT_Mam.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import { r as d } from "./chunks/submit-BjBGB8OW.js";
// dist/i18n/parts/load/components/bk-input-time.js
o("en", "components/bk-input-time", {
	timeDayPeriod: "AM/PM",
	timeEmpty: "empty",
	timeHours: "Hours",
	timeInvalid: "Enter a complete time.",
	timeMinutes: "Minutes",
	timeOverflow: "Select {time} or earlier.",
	timeSeconds: "Seconds",
	timeStep: "Select a valid time, for example {time}.",
	timeUnderflow: "Select {time} or later.",
	valueRequired: "Enter a value."
}), i("components/bk-input-time", { de: () => import("./chunks/bk-input-time-BB4z7nZn.js") });
// dist/components/bk-input-time.js
var f = /* @__PURE__ */ new Map(), p = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?$/, m = (e) => String(e).padStart(2, "0");
function h(e) {
	let t = e ? p.exec(e) : null;
	if (!t) return null;
	let n = +t[1], r = +t[2], i = t[3] ? +t[3] : 0;
	return n < 24 && r < 60 && i < 60 ? n * 3600 + r * 60 + i : null;
}
var g = {
	hour: "timeHours",
	minute: "timeMinutes",
	second: "timeSeconds",
	dayPeriod: "timeDayPeriod"
}, _ = /* @__PURE__ */ new Set([
	":",
	".",
	",",
	" ",
	"/",
	"-",
	"h"
]), v = class extends u {
	static properties = {
		...u.properties,
		value: { noAccessor: !0 },
		min: {},
		max: {},
		step: { type: Number },
		hourCycle: { attribute: "hour-cycle" },
		readonly: {
			type: Boolean,
			reflect: !0
		},
		enterKeyHint: { attribute: "enterkeyhint" },
		locale: {},
		autofocus: { type: Boolean },
		segs: { state: !0 }
	};
	defaultValue = "";
	segCycle = "h23";
	valueSeconds = !1;
	buffer = "";
	lastValue = "";
	constructor() {
		super(), this.step = 60, this.readonly = !1, this.enterKeyHint = "", this.autofocus = !1, this.segs = {
			hour: null,
			minute: null,
			second: null,
			dayPeriod: null
		};
	}
	get showSeconds() {
		let e = this.validStep;
		return e !== null && e % 60 != 0 || this.valueSeconds;
	}
	get validStep() {
		return Number.isFinite(this.step) && this.step > 0 ? this.step : null;
	}
	get loc() {
		return function(e, t, n) {
			let r = `${e}|${t}|${n ?? ""}`, i = f.get(r);
			if (i) return i;
			let a = {
				hour: "2-digit",
				minute: "2-digit",
				...t ? { second: "2-digit" } : {},
				timeZone: "UTC",
				...n ? { hourCycle: n } : {}
			}, o;
			try {
				o = new Intl.DateTimeFormat(e, a);
			} catch {
				o = new Intl.DateTimeFormat("en", a);
			}
			let s = o.resolvedOptions().hourCycle, c = s === "h11" ? "h11" : s === "h12" ? "h12" : "h23", l = (e) => o.formatToParts(Date.UTC(2e3, 0, 1, e, 5, 7)), u = l(13).filter((e) => [
				"hour",
				"minute",
				"second",
				"dayPeriod",
				"literal"
			].includes(e.type)).map((e) => ({
				type: e.type,
				value: e.value
			})), d = (e) => l(e).find((e) => e.type === "dayPeriod")?.value ?? (e < 12 ? "AM" : "PM");
			return i = {
				parts: u,
				cycle: c,
				am: d(1),
				pm: d(13),
				num: new Intl.NumberFormat(o.resolvedOptions().locale, {
					minimumIntegerDigits: 2,
					useGrouping: !1
				}),
				format: new Intl.DateTimeFormat(o.resolvedOptions().locale, {
					hour: "2-digit",
					minute: "2-digit",
					...t ? { second: "2-digit" } : {},
					timeZone: "UTC",
					...n ? { hourCycle: n } : {}
				})
			}, f.set(r, i), i;
		}(this.locale || this.i18n.locale, this.showSeconds, this.hourCycle === "h12" || this.hourCycle === "h23" ? this.hourCycle : void 0);
	}
	get seconds() {
		let { hour: e, minute: t, second: n, dayPeriod: r } = this.segs;
		if (e === null || t === null || this.showSeconds && n === null) return null;
		let i = e;
		if (this.segCycle !== "h23") {
			if (r === null) return null;
			i = e % 12 + (r === 1 ? 12 : 0);
		}
		return i * 3600 + t * 60 + (this.showSeconds ? n ?? 0 : 0);
	}
	fromSeconds(e, t) {
		if (e === null) return {
			hour: null,
			minute: null,
			second: null,
			dayPeriod: null
		};
		let n = Math.floor(e / 3600), r = Math.floor(e / 60) % 60, i = e % 60;
		return {
			hour: t === "h23" ? n : t === "h12" ? n % 12 || 12 : n % 12,
			minute: r,
			second: i,
			dayPeriod: t === "h23" ? null : +(n >= 12)
		};
	}
	get value() {
		let e = this.seconds;
		if (e === null) return "";
		let t = `${m(Math.floor(e / 3600))}:${m(Math.floor(e / 60) % 60)}`;
		return this.showSeconds ? `${t}:${m(e % 60)}` : t;
	}
	set value(e) {
		let t = this.value, n = h(e);
		this.valueSeconds = n !== null && n % 60 != 0, this.segCycle = this.loc.cycle, this.segs = this.fromSeconds(n, this.segCycle), this.lastValue = this.value, this.requestUpdate("value", t);
	}
	get valueAsNumber() {
		let e = this.seconds;
		return e === null ? NaN : e * 1e3;
	}
	set valueAsNumber(e) {
		if (!Number.isFinite(e)) {
			this.value = "";
			return;
		}
		let t = Math.floor((e / 1e3 % 86400 + 86400) % 86400);
		this.value = `${m(Math.floor(t / 3600))}:${m(Math.floor(t / 60) % 60)}:${m(t % 60)}`;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "";
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = this.loc.cycle;
		if (t !== this.segCycle) {
			let e = this.seconds, n = e === null ? {
				...this.segs,
				hour: null,
				dayPeriod: null
			} : this.fromSeconds(e, t);
			this.segCycle = t, this.segs = n;
		}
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
	tr(e, t) {
		return this.locale ? a(this.locale, e, t) : this.i18n.t(e, t);
	}
	formatTime(e) {
		return this.loc.format.format(Date.UTC(2e3, 0, 1, 0, 0, e));
	}
	computeValidity() {
		let e = this.seconds, t = Object.values(this.segs).some((e) => e !== null);
		if (e === null && t) return {
			flags: { badInput: !0 },
			message: this.tr("timeInvalid")
		};
		if (e === null) return this.required ? {
			flags: { valueMissing: !0 },
			message: this.tr("valueRequired")
		} : {
			flags: {},
			message: ""
		};
		let n = h(this.min), r = h(this.max), i = n !== null && e < n, a = r !== null && e > r;
		if (n !== null && r !== null && n > r) {
			if (i && a) return {
				flags: {
					rangeUnderflow: !0,
					rangeOverflow: !0
				},
				message: this.tr("timeUnderflow", { time: this.formatTime(n) })
			};
		} else {
			if (i) return {
				flags: { rangeUnderflow: !0 },
				message: this.tr("timeUnderflow", { time: this.formatTime(n) })
			};
			if (a) return {
				flags: { rangeOverflow: !0 },
				message: this.tr("timeOverflow", { time: this.formatTime(r) })
			};
		}
		let o = this.validStep, s = n ?? 0;
		if (o !== null && (e - s) % o !== 0) {
			let t = s + Math.round((e - s) / o) * o;
			return {
				flags: { stepMismatch: !0 },
				message: this.tr("timeStep", { time: this.formatTime((t % 86400 + 86400) % 86400) })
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
	bounds(e) {
		let t = this.validStep ?? 60;
		if (e === "dayPeriod") return [
			0,
			1,
			1
		];
		if (e === "second") return [
			0,
			59,
			t < 60 ? t : 1
		];
		if (e === "minute") return [
			0,
			59,
			t >= 60 && t % 60 == 0 && t < 3600 ? t / 60 : 1
		];
		let n = t >= 3600 && t % 3600 == 0 ? t / 3600 : 1;
		return this.segCycle === "h23" ? [
			0,
			23,
			n
		] : this.segCycle === "h12" ? [
			1,
			12,
			n
		] : [
			0,
			11,
			n
		];
	}
	set(e, t) {
		if (this.segs[e] === t) return;
		this.segs = {
			...this.segs,
			[e]: t
		}, c(this, "input");
		let n = this.value;
		n !== this.lastValue && (this.lastValue = n, c(this, "change"));
	}
	stepSegment(e, t, n = !1) {
		let [r, i, a] = this.bounds(e), o = n && (e === "minute" || e === "second") ? a * Math.max(1, Math.round(10 / a)) : a, s = this.segs[e];
		if (s === null) return this.set(e, t > 0 ? r : r + Math.floor((i - r) / o) * o);
		let c = i - r + 1, l = s - r, u = l % o, d = t > 0 ? l - u + o : u ? l - u : l - o;
		this.set(e, r + (d % c + c) % c);
	}
	move(e, t) {
		let n = this.segments, r = n[n.indexOf(e) + t];
		return r?.focus(), !!r;
	}
	onSegmentFocus() {
		this.buffer = "";
	}
	typeDigit(e, t, n) {
		if (t === "dayPeriod") return;
		let [r, i] = this.bounds(t), a = this.buffer ? +(this.buffer + n) : NaN;
		this.buffer && a <= i && a >= r ? (this.buffer = "", this.set(t, a), this.move(e, 1)) : (this.buffer = String(n), n >= r && this.set(t, n), n * 10 > i && (this.buffer = "", n >= r && this.move(e, 1)));
	}
	typeText(e, t, n) {
		for (let r of l(n)) {
			let n = "0123456789".indexOf(r);
			if (n >= 0) this.typeDigit(e, t, n);
			else if (t === "dayPeriod") {
				let n = r.toLocaleLowerCase(), { am: i, pm: a } = this.loc;
				if (n === "a" || i.toLocaleLowerCase().startsWith(n)) this.set(t, 0);
				else if (n === "p" || a.toLocaleLowerCase().startsWith(n)) this.set(t, 1);
				else continue;
				this.move(e, 1);
			} else _.has(r) && this.segs[t] !== null && (this.buffer = "", this.move(e, 1));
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
		let r = !this.readonly && !this.isDisabled, [i, a] = this.bounds(n);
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
				r && this.set(n, e.key === "Home" ? i : a), this.buffer = "";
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
		return Object.values(this.segs).some((e) => e !== null);
	}
	get changeable() {
		return super.changeable && !this.readonly;
	}
	emptyValue() {
		this.buffer = "", this.segs = {
			hour: null,
			minute: null,
			second: null,
			dayPeriod: null
		}, this.lastValue = "";
	}
	onLabelClick(e) {
		e.target.closest("label") && this.focus();
	}
	static styles = [u.styles, t`
    :host { --_bk-text-field-font-size: var(--bk-input-time-font-size); }
    .box { cursor: text; }
    :host .box:has(.action) { padding-inline-end: var(--bk-space-1); }
    .segments {
      flex: 1; min-width: 0; display: flex; align-items: center; white-space: nowrap;
      font-size: var(--_bk-text-field-fs); font-variant-numeric: tabular-nums;
      --_bk-input-time-seg-pad: var(--bk-input-time-segment-padding, var(--bk-space-0));
    }
    /* The first text lines up with the text of the other fields; the focus box of the segment reaches into the field padding. */
    .segments > .segment:first-child { margin-inline-start: calc(-1 * var(--_bk-input-time-seg-pad)); }
    .segment {
      display: inline-flex; align-items: center; justify-content: center; position: relative; min-block-size: var(--bk-space-6);
      padding-inline: var(--_bk-input-time-seg-pad);
      border-radius: var(--bk-input-time-segment-radius, var(--bk-radius-xs));
      caret-color: transparent; outline: none; text-align: center; -webkit-tap-highlight-color: transparent;
    }
    .segment::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    /* A number segment is a target of at least --bk-target-floor (WCAG 2.5.8). The first one reaches into the field
       padding by the extra width, so its digits line up with the text of the other fields. */
    .segment[data-seg="hour"], .segment[data-seg="minute"], .segment[data-seg="second"] {
      --_bk-input-time-seg-w: max(calc(2ch + 2 * var(--_bk-input-time-seg-pad)), var(--bk-target-floor));
      min-inline-size: var(--_bk-input-time-seg-w);
    }
    .segments > .segment:is([data-seg="hour"], [data-seg="minute"], [data-seg="second"]):first-child {
      margin-inline-start: calc((2ch - var(--_bk-input-time-seg-w)) / 2);
    }
    .segment::selection { background: transparent; }
    .segment.empty { color: var(--bk-input-time-placeholder, var(--bk-field-placeholder, var(--bk-text-faint))); }
    .segment:focus {
      background: var(--bk-input-time-segment-focus-bg, var(--bk-accent-solid));
      color: var(--bk-input-time-segment-focus-fg, var(--bk-on-accent));
    }
    .literal { color: var(--bk-input-time-literal-color, var(--bk-text-muted)); white-space: pre; }
    :host([disabled]) .box { cursor: not-allowed; }
    @media (forced-colors: active) {
      .segment:focus { background: Highlight; color: HighlightText; forced-color-adjust: none; }
    }
  `];
	renderSegment(t, i) {
		let a = this.loc, o = this.segs[t], [s, c] = this.bounds(t), l = o === null ? "--" : t === "dayPeriod" ? o ? a.pm : a.am : a.num.format(o), u = this.isDisabled, d = !u && !this.readonly;
		return e`<span role="spinbutton" part="segment segment-${t}" class="segment ${o === null ? "empty" : ""}" data-seg=${t}
      id=${n(t === "hour" ? "control" : void 0)} tabindex=${u ? "-1" : "0"}
      contenteditable=${d ? "true" : "false"} inputmode=${t === "dayPeriod" ? "text" : "numeric"} spellcheck="false"
      autocapitalize="off" autocorrect="off" enterkeyhint=${this.enterKeyHint || "next"} aria-label=${this.tr(g[t])}
      aria-valuenow=${n(o === null ? void 0 : o)} aria-valuemin=${s} aria-valuemax=${c}
      aria-valuetext=${o === null ? this.tr("timeEmpty") : l} aria-invalid=${i ? "true" : "false"}
      aria-required=${this.required ? "true" : "false"} aria-readonly=${n(this.readonly ? "true" : void 0)}
      aria-disabled=${n(u ? "true" : void 0)}
      .textContent=${r(l)} @keydown=${this.onSegmentKeydown} @beforeinput=${this.onBeforeInput} @focus=${this.onSegmentFocus}></span>`;
	}
	render() {
		let t = this.descriptionIds(), r = this.showInvalid, i = this.segCycle, a = this.loc.parts.filter((e) => e.type !== "dayPeriod" || i !== "h23");
		return e`<div class="field-root" @click=${this.onLabelClick}>
      ${this.renderField(e`<div class=${this.boxClass} part="box" role="group"
            aria-labelledby=${n(this.label ? "label" : void 0)} aria-label=${n(this.label ? void 0 : this.forwardedName)}
            aria-describedby=${n(t)} aria-disabled=${n(this.isDisabled ? "true" : void 0)}>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <div class="segments" dir="ltr">
            ${a.map((t) => t.type === "literal" ? e`<span class="literal" aria-hidden="true">${t.value}</span>` : this.renderSegment(t.type, r))}
          </div>
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
        </div>`)}
    </div>`;
	}
};
s("bk-input-time", v);
export { v as BkInputTime, h as parseTime };
