import "./tokens-Chigt90c.js";
import "./if-defined-Jy3ojgpy.js";
import "./directive-CwRgozUW.js";
import "./directive-helpers-D1DWc3JQ.js";
import "./live-ISisUpQe.js";
import "./events-CslF_ewR.js";
import "./slots-BZFhndBA.js";
import "./styles-X0gPQvC3.js";
import "./registry-BWY8tU_Q.js";
import "./bk-icon-oxJRSr-w.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./chevron-down-EqO1rUOU.js";
import "./chevron-left-C4-IZ6bC.js";
import "./chevron-right-C5EFg70Y.js";
import "./grid-C88MnI00.js";
import "./anchor-C2IuVVOp.js";
import "./sheet-Cq4aw3kI.js";
import "./field-DvN_kc6t.js";
import "./form-control-C7OO2BV_.js";
import "./close-Bk0WdZF6.js";
import "./text-field-B1SV9dM1.js";
import "./submit-BjBGB8OW.js";
import "./calendar-CKEqX7RM.js";
import "./link--LWXu_Hm.js";
import "./loading-Dq5VQUWD.js";
import "./../bk-spinner.js";
import "./resolve-length-MVuEFs8f.js";
import "./shortcuts-CE-5UvY5.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./label-DmUQDmlB.js";
import { a as e, n as t, u as n } from "./lit-CE6ENMV5.js";
import { t as r } from "./define-BakTEp2d.js";
import { c, l, p, r as i, s, t as a } from "./date-field-BjHXtQmU.js";
import { t as u } from "./state-CaskPMOf.js";
import { utc as d, validIso as f } from "../bk-calendar.js";
import "../bk-button.js";
import "../bk-input-time.js";
import { c as o, l as m } from "./i18n-D3y5_9G0.js";
// dist/internal/time-zone.js
var h = /* @__PURE__ */ new Map();
function g(e, t) {
	let n = function(e) {
		let t = h.get(e);
		if (t === void 0) {
			try {
				t = new Intl.DateTimeFormat("en-CA", {
					timeZone: e,
					hourCycle: "h23",
					year: "numeric",
					month: "2-digit",
					day: "2-digit",
					hour: "2-digit",
					minute: "2-digit",
					second: "2-digit"
				});
			} catch {
				t = null;
			}
			h.set(e, t);
		}
		return t;
	}(t);
	if (!n) return NaN;
	let r = Object.fromEntries(n.formatToParts(e).map((e) => [e.type, +e.value]));
	return Date.UTC(r.year, r.month - 1, r.day, r.hour % 24, r.minute, r.second, (e % 1e3 + 1e3) % 1e3);
}
function _(e, t, n, r) {
	let c = r ? g(t.getTime(), r) : NaN;
	if (!Number.isFinite(c)) return p(e, t, n);
	let l = new Date(c), i = new Date(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate(), l.getUTCHours(), l.getUTCMinutes(), l.getUTCSeconds(), l.getUTCMilliseconds()), s = p(e, i, n);
	if (!s) return null;
	let a = Date.UTC(s.getFullYear(), s.getMonth(), s.getDate(), s.getHours(), s.getMinutes(), s.getSeconds(), s.getMilliseconds()), u = a - (g(a, r) - a);
	return u = a - (g(u, r) - u), new Date(u);
}
// dist/i18n/parts/load/components/bk-input-date-range.js
m("en", "components/bk-input-date-range", {
	chooseDateRange: "Select date range",
	dateOverflow: "Select {date} or earlier.",
	dateRangeInvalid: "Enter a start date and an end date.",
	dateRangeOrder: "The start must be before the end.",
	dateRangeRelativeInvalid: "Enter two dates or a relative range such as now-15m to now.",
	dateUnderflow: "Select {date} or later.",
	endTime: "End time",
	listSearchApply: "Apply",
	recentRanges: "Recent",
	startTime: "Start time",
	valueRequired: "Enter a value."
}), o("components/bk-input-date-range", { de: () => import("./bk-input-date-range-XLXwmhJo.js") });
// dist/components/bk-input-date-range.js
var v = 5, y = /* @__PURE__ */ new Map(), b = class extends a {
	static properties = {
		...a.properties,
		startValue: {
			attribute: "start-value",
			noAccessor: !0
		},
		endValue: {
			attribute: "end-value",
			noAccessor: !0
		},
		months: { type: Number },
		isDateDisabled: { attribute: !1 },
		relative: {
			type: Boolean,
			reflect: !0
		},
		timeZone: { attribute: "time-zone" },
		time: {
			type: Boolean,
			reflect: !0
		},
		recentKey: { attribute: "recent-key" }
	};
	defaultStartValue = "";
	defaultEndValue = "";
	_start = "";
	_end = "";
	startTime = "00:00";
	endTime = "23:59";
	recent = new u(this, () => this.recentKey && `date-range:${this.recentKey}`);
	constructor() {
		super(), this.months = 2, this.relative = !1, this.time = !1;
	}
	get startValue() {
		return this._start;
	}
	set startValue(e) {
		this.setRange(c(e), this._end);
	}
	get endValue() {
		return this._end;
	}
	set endValue(e) {
		this.setRange(this._start, c(e));
	}
	setRange(e, t, n = !0) {
		let r = [this._start, this._end];
		this._start = e, this._end = t, n && (this.text = this.displayText()), this.requestUpdate("startValue", r[0]), this.requestUpdate("endValue", r[1]);
	}
	connectedCallback() {
		this.defaultStartValue ||= c(this.getAttribute("start-value")), this.defaultEndValue ||= c(this.getAttribute("end-value")), super.connectedCallback();
	}
	static styles = [a.styles, n`
    :host {
      --_bk-text-field-font-size: var(--bk-input-date-font-size);
      --_bk-date-field-trigger-color: var(--bk-input-date-trigger-color);
    }
    [popover] {
      --_bk-popup-bg: var(--bk-input-date-popup-bg);
      --_bk-popup-border: var(--bk-input-date-popup-border);
      --_bk-popup-radius: var(--bk-input-date-popup-radius);
      --_bk-popup-shadow: var(--bk-input-date-popup-shadow);
      --_bk-date-field-padding: var(--bk-input-date-popup-padding);
      --_bk-popup-offset: var(--bk-input-date-popup-offset);
    }
    .recent { display: flex; flex-direction: column; align-items: stretch; gap: var(--bk-input-date-range-recent-gap, var(--bk-space-1)); }
    .recent-title { padding-inline: var(--bk-space-2); color: var(--bk-input-date-range-recent-color, var(--bk-text-muted)); font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium); }
    .times { display: flex; flex-wrap: wrap; align-items: end; gap: var(--bk-input-date-range-times-gap, var(--bk-space-3)); margin-block-start: var(--bk-input-date-range-times-gap, var(--bk-space-3)); }
    .times bk-input-time { flex: 1; min-inline-size: 0; }
  `];
	get chooseText() {
		return this.tr("chooseDateRange");
	}
	get placeholderText() {
		return this.relative ? "now-15m – now" : `${this.pattern} – ${this.pattern}`;
	}
	formatMoment(e) {
		if (i(e)) return e;
		let [t, n] = e.split("T"), r = this.format(t);
		return n ? `${r} ${function(e, t) {
			let n = y.get(e);
			n || y.set(e, n = new Intl.DateTimeFormat(e, {
				hour: "2-digit",
				minute: "2-digit",
				timeZone: "UTC"
			}));
			let [r, c] = t.split(":").map(Number);
			return n.format(Date.UTC(2e3, 0, 1, r, c));
		}(this.loc.locale, n)}` : r;
	}
	displayText() {
		let e = this._start, t = this._end;
		if (!e || !t) return "";
		if (i(e) || i(t) || e.includes("T") || t.includes("T")) return `${this.formatMoment(e)} – ${this.formatMoment(t)}`;
		let [n, r] = e <= t ? [e, t] : [t, e];
		return this.loc.numeric.formatRange(d(n), d(r));
	}
	parseText(e) {
		let t = this.relative || this.time ? l(e, this.loc.locale, {
			relative: this.relative,
			time: this.time
		}) : s(e, this.loc.locale);
		this.setRange(t?.[0] ?? "", t?.[1] ?? "", !1);
	}
	resolve(e = /* @__PURE__ */ new Date()) {
		let t = this._start && _(this._start, e, !1, this.timeZone), n = this._end && _(this._end, e, !0, this.timeZone);
		return t && n ? {
			start: t,
			end: n
		} : null;
	}
	dayOf(e) {
		if (!e) return "";
		let t = _(e, /* @__PURE__ */ new Date(), !1, this.timeZone);
		return t ? function(e, t) {
			let n = t ? g(e.getTime(), t) : NaN;
			return Number.isFinite(n) ? new Date(n).toISOString().slice(0, 10) : `${String(e.getFullYear()).padStart(4, "0")}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
		}(t, this.timeZone) : "";
	}
	formValue() {
		if (!this.name || !this._start) return null;
		let e = new FormData();
		return e.append(this.name, this._start), e.append(this.name, this._end), e;
	}
	formState() {
		return JSON.stringify([this._start, this._end]);
	}
	resetValue() {
		this.setRange(this.defaultStartValue, this.defaultEndValue);
	}
	restoreValue(e) {
		let t;
		try {
			t = JSON.parse(e);
		} catch {
			t = e.split("/");
		}
		let [n, r] = Array.isArray(t) ? t : [];
		this.setRange(c(n), c(r));
	}
	computeValidity() {
		let e = this._start, t = this._end;
		if (this.text.trim() && !(e && t)) return {
			flags: { badInput: !0 },
			message: this.tr(this.relative ? "dateRangeRelativeInvalid" : "dateRangeInvalid")
		};
		if (e && t && (i(e) || i(t) || e.includes("T") || t.includes("T"))) {
			let e = this.resolve();
			if (e && e.start > e.end) return {
				flags: { badInput: !0 },
				message: this.tr("dateRangeOrder")
			};
		}
		if (this.required && !(e && t)) return {
			flags: { valueMissing: !0 },
			message: this.tr("valueRequired")
		};
		let n = f(this.min), r = f(this.max);
		return e && n && !i(e) && e.slice(0, 10) < n ? {
			flags: { rangeUnderflow: !0 },
			message: this.tr("dateUnderflow", { date: this.longDate(n) })
		} : t && r && !i(t) && t.slice(0, 10) > r ? {
			flags: { rangeOverflow: !0 },
			message: this.tr("dateOverflow", { date: this.longDate(r) })
		} : {
			flags: {},
			message: ""
		};
	}
	prepareCalendar(e) {
		e.startValue = this.dayOf(this._start), e.endValue = this.dayOf(this._end), this.startTime = this._start.split("T")[1] ?? "00:00", this.endTime = this._end.split("T")[1] ?? "23:59";
	}
	stamp(e, t) {
		return this.time ? `${e}T${t}` : e;
	}
	onCalendarChange(e) {
		e.stopPropagation();
		let t = e.target, [n, r] = [this.stamp(t.startValue, this.startTime), this.stamp(t.endValue, this.endTime)], c = n !== this._start || r !== this._end || this.text !== this.displayText();
		this.setRange(n, r), this.committed(c), this.time || this.close();
	}
	onTimeChange(e) {
		e.stopPropagation();
		let t = e.target;
		if (t.dataset.part === "start" ? this.startTime = t.value || "00:00" : this.endTime = t.value || "23:59", !this._start || !this._end) return;
		let n = (e) => this.dayOf(e), [r, c] = [this.stamp(n(this._start), this.startTime), this.stamp(n(this._end), this.endTime)];
		(r !== this._start || c !== this._end) && (this.setRange(r, c), this.committed(!0));
	}
	onPopupClick(e) {
		let t = e.composedPath().find((e) => e instanceof HTMLElement && e.matches("[data-start], [data-recent]")), n;
		if (!t || t.matches(":disabled, [disabled]") || (t.dataset.recent === void 0 ? (i(t.dataset.start ?? "") || i(t.dataset.end ?? "")) && (n = [t.dataset.start, t.dataset.end ?? t.dataset.start]) : n = this.recent.value?.[+t.dataset.recent], !n)) return;
		let [r, l] = [c(n[0]), c(n[1])];
		if (!r || !l) return;
		let p = r !== this._start || l !== this._end;
		this.setRange(r, l), this.committed(p), this.close();
	}
	onCommit() {
		let e = this._start, t = this._end;
		this.recentKey && e && t && this.recent.update((n) => [[e, t], ...(n ?? []).filter(([n, r]) => n !== e || r !== t)].slice(0, v));
	}
	get tabStops() {
		let e = [...this.renderRoot?.querySelectorAll(".times bk-input-time, .times bk-button") ?? []];
		return [...super.tabStops, ...e];
	}
	renderRecent() {
		let n = this.recent.value ?? [];
		return !this.recentKey || !n.length ? t : e`<div class="recent" slot="presets" part="recent" role="group" aria-label=${this.tr("recentRanges")}>
      <span class="recent-title" aria-hidden="true">${this.tr("recentRanges")}</span>
      ${n.map(([t, n], r) => e`<bk-button variant="ghost" size="sm" data-recent=${r}>${this.formatMoment(t)} – ${this.formatMoment(n)}</bk-button>`)}
    </div>`;
	}
	renderCalendar() {
		return e`<bk-calendar range exportparts="heading, nav, day" .months=${this.months} .startValue=${this.dayOf(this._start)}
      .endValue=${this.dayOf(this._end)} .min=${this.min} .max=${this.max} .isDateDisabled=${this.isDateDisabled} .locale=${this.locale}
      .firstDay=${this.firstDay} .weekNumbers=${this.weekNumbers} @select=${(e) => e.stopPropagation()}
      @change=${this.onCalendarChange}><slot name="presets" slot="presets"></slot>${this.renderRecent()}</bk-calendar>
      ${this.time ? e`<div class="times" part="times">
        <bk-input-time size="sm" label=${this.tr("startTime")} data-part="start" .value=${this._start.split("T")[1] ?? this.startTime} .locale=${this.locale} @change=${this.onTimeChange}></bk-input-time>
        <bk-input-time size="sm" label=${this.tr("endTime")} data-part="end" .value=${this._end.split("T")[1] ?? this.endTime} .locale=${this.locale} @change=${this.onTimeChange}></bk-input-time>
        <bk-button size="sm" variant="solid" tone="accent" @click=${() => this.close()}>${this.tr("listSearchApply")}</bk-button>
      </div>` : t}`;
	}
};
r("bk-input-date-range", b);
export { b as t };
