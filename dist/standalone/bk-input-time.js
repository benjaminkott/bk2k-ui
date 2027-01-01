import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
import "./bk-calendar.js";
import "./chunks/sheet-cM8QaBrB.js";
import { K as e, c as t, ct as n, d as r, it as i } from "./chunks/base-s3v2ML2a.js";
import { m, st as o } from "./chunks/common-_JV9Pund.js";
import { f, t as c } from "./chunks/parts-Dij-JSZL.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { n as u } from "./chunks/date-field-F1bTpt9f.js";
// dist/i18n/parts/en/components/bk-input-time.js
t("en", "components/bk-input-time", {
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
});
// dist/components/bk-input-time.js
var d = /* @__PURE__ */ new Map(), s = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?$/, p = (e) => String(e).padStart(2, "0");
function a(e) {
	let t = e ? s.exec(e) : null;
	if (!t) return null;
	let n = +t[1], r = +t[2], i = t[3] ? +t[3] : 0;
	return n < 24 && r < 60 && i < 60 ? n * 3600 + r * 60 + i : null;
}
var h = {
	hour: "timeHours",
	minute: "timeMinutes",
	second: "timeSeconds",
	dayPeriod: "timeDayPeriod"
}, l = /* @__PURE__ */ new Set([
	":",
	".",
	",",
	" ",
	"/",
	"-",
	"h"
]), _ = class extends c {
	static properties = {
		...c.properties,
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
			let r = `${e}|${t}|${n ?? ""}`, i = d.get(r);
			if (i) return i;
			let m = {
				hour: "2-digit",
				minute: "2-digit",
				...t ? { second: "2-digit" } : {},
				timeZone: "UTC",
				...n ? { hourCycle: n } : {}
			}, o;
			try {
				o = new Intl.DateTimeFormat(e, m);
			} catch {
				o = new Intl.DateTimeFormat("en", m);
			}
			let f = o.resolvedOptions().hourCycle, c = f === "h11" ? "h11" : f === "h12" ? "h12" : "h23", g = (e) => o.formatToParts(Date.UTC(2e3, 0, 1, e, 5, 7)), u = g(13).filter((e) => [
				"hour",
				"minute",
				"second",
				"dayPeriod",
				"literal"
			].includes(e.type)).map((e) => ({
				type: e.type,
				value: e.value
			})), s = (e) => g(e).find((e) => e.type === "dayPeriod")?.value ?? (e < 12 ? "AM" : "PM");
			return i = {
				parts: u,
				cycle: c,
				am: s(1),
				pm: s(13),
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
			}, d.set(r, i), i;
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
		let t = `${p(Math.floor(e / 3600))}:${p(Math.floor(e / 60) % 60)}`;
		return this.showSeconds ? `${t}:${p(e % 60)}` : t;
	}
	set value(e) {
		let t = this.value, n = a(e);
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
		this.value = `${p(Math.floor(t / 3600))}:${p(Math.floor(t / 60) % 60)}:${p(t % 60)}`;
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
		return this.locale ? r(this.locale, e, t) : this.i18n.t(e, t);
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
		let n = a(this.min), r = a(this.max), i = n !== null && e < n, m = r !== null && e > r;
		if (n !== null && r !== null && n > r) {
			if (i && m) return {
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
			if (m) return {
				flags: { rangeOverflow: !0 },
				message: this.tr("timeOverflow", { time: this.formatTime(r) })
			};
		}
		let o = this.validStep, f = n ?? 0;
		if (o !== null && (e - f) % o !== 0) {
			let t = f + Math.round((e - f) / o) * o;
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
		}, g(this, "input");
		let n = this.value;
		n !== this.lastValue && (this.lastValue = n, g(this, "change"));
	}
	stepSegment(e, t, n = !1) {
		let [r, i, m] = this.bounds(e), o = n && (e === "minute" || e === "second") ? m * Math.max(1, Math.round(10 / m)) : m, f = this.segs[e];
		if (f === null) return this.set(e, t > 0 ? r : r + Math.floor((i - r) / o) * o);
		let c = i - r + 1, g = f - r, u = g % o, d = t > 0 ? g - u + o : u ? g - u : g - o;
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
		let [r, i] = this.bounds(t), m = this.buffer ? +(this.buffer + n) : NaN;
		this.buffer && m <= i && m >= r ? (this.buffer = "", this.set(t, m), this.move(e, 1)) : (this.buffer = String(n), n >= r && this.set(t, n), n * 10 > i && (this.buffer = "", n >= r && this.move(e, 1)));
	}
	typeText(e, t, n) {
		for (let r of u(n)) {
			let n = "0123456789".indexOf(r);
			if (n >= 0) this.typeDigit(e, t, n);
			else if (t === "dayPeriod") {
				let n = r.toLocaleLowerCase(), { am: i, pm: m } = this.loc;
				if (n === "a" || i.toLocaleLowerCase().startsWith(n)) this.set(t, 0);
				else if (n === "p" || m.toLocaleLowerCase().startsWith(n)) this.set(t, 1);
				else continue;
				this.move(e, 1);
			} else l.has(r) && this.segs[t] !== null && (this.buffer = "", this.move(e, 1));
		}
	}
	onSegmentKeydown(e) {
		let t = e.currentTarget, n = t.dataset.seg;
		if (e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey) return;
		if (e.key === "Enter") {
			e.preventDefault(), m(e, this.internals.form);
			return;
		}
		let r = !this.readonly && !this.isDisabled, [i, o] = this.bounds(n);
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
				r && this.set(n, e.key === "Home" ? i : o), this.buffer = "";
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
	static styles = [c.styles, n`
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
	renderSegment(e, t) {
		let n = this.loc, r = this.segs[e], [m, c] = this.bounds(e), g = r === null ? "--" : e === "dayPeriod" ? r ? n.pm : n.am : n.num.format(r), u = this.isDisabled, d = !u && !this.readonly;
		return i`<span role="spinbutton" part="segment segment-${e}" class="segment ${r === null ? "empty" : ""}" data-seg=${e}
      id=${o(e === "hour" ? "control" : void 0)} tabindex=${u ? "-1" : "0"}
      contenteditable=${d ? "true" : "false"} inputmode=${e === "dayPeriod" ? "text" : "numeric"} spellcheck="false"
      autocapitalize="off" autocorrect="off" enterkeyhint=${this.enterKeyHint || "next"} aria-label=${this.tr(h[e])}
      aria-valuenow=${o(r === null ? void 0 : r)} aria-valuemin=${m} aria-valuemax=${c}
      aria-valuetext=${r === null ? this.tr("timeEmpty") : g} aria-invalid=${t ? "true" : "false"}
      aria-required=${this.required ? "true" : "false"} aria-readonly=${o(this.readonly ? "true" : void 0)}
      aria-disabled=${o(u ? "true" : void 0)}
      .textContent=${f(g)} @keydown=${this.onSegmentKeydown} @beforeinput=${this.onBeforeInput} @focus=${this.onSegmentFocus}></span>`;
	}
	render() {
		let e = this.descriptionIds(), t = this.showInvalid, n = this.segCycle, r = this.loc.parts.filter((e) => e.type !== "dayPeriod" || n !== "h23");
		return i`<div class="field-root" @click=${this.onLabelClick}>
      ${this.renderField(i`<div class=${this.boxClass} part="box" role="group"
            aria-labelledby=${o(this.label ? "label" : void 0)} aria-label=${o(this.label ? void 0 : this.forwardedName)}
            aria-describedby=${o(e)} aria-disabled=${o(this.isDisabled ? "true" : void 0)}>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <div class="segments" dir="ltr">
            ${r.map((e) => e.type === "literal" ? i`<span class="literal" aria-hidden="true">${e.value}</span>` : this.renderSegment(e.type, t))}
          </div>
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
        </div>`)}
    </div>`;
	}
};
e("bk-input-time", _);
export { _ as BkInputTime, a as parseTime };
