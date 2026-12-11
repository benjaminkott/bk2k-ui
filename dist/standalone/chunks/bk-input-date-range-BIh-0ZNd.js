import "./tokens-DG-CTQUZ.js";
import "./if-defined-z_20pBRr.js";
import "./directive-CwRgozUW.js";
import "./directive-helpers-BWELZlCh.js";
import "./live-CgLyfc6z.js";
import "./events-CslF_ewR.js";
import "./slots-KIBWtW6G.js";
import "./styles-R5Ao6OjN.js";
import "./registry-BTiSxoP0.js";
import "./bk-icon-4h4PQF9W.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./chevron-down-CpVEjEyi.js";
import "./chevron-left-BHF34JzQ.js";
import "./chevron-right-CxqvZ6TS.js";
import "./grid-BV0_DQ5v.js";
import "./anchor-CNX3nt2F.js";
import "./sheet-BFSt2x3d.js";
import "./field-DkBkSgJI.js";
import "./form-control-D2cms1F3.js";
import "./close-CcDDKPf9.js";
import "./text-field-cJ-b2mq0.js";
import "./submit-BjBGB8OW.js";
import "./calendar-Bbk8blkz.js";
import "./link-B4wBIz9J.js";
import "./loading-B37QBUkv.js";
import "./../bk-spinner.js";
import "./resolve-length-CoBb_GtV.js";
import "./shortcuts-D7-yA44n.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./label-cokyRPHN.js";
import { a as e, n as t, u as n } from "./lit-D8x-qXgH.js";
import { t as r } from "./define-DLf_4gxE.js";
import { c as i, l as a, p as o, r as s, s as c, t as l } from "./date-field-B_71QLN4.js";
import { t as u } from "./state-D6tbJjnn.js";
import { utc as d, validIso as f } from "../bk-calendar.js";
import "../bk-button.js";
import "../bk-input-time.js";
import { c as p, l as m } from "./i18n-C25ICsGB.js";
// dist/internal/time-zone.js
var h = /* @__PURE__ */ new Map();
function g(e) {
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
}
function _(e, t) {
	let n = g(t);
	if (!n) return NaN;
	let r = Object.fromEntries(n.formatToParts(e).map((e) => [e.type, +e.value]));
	return Date.UTC(r.year, r.month - 1, r.day, r.hour % 24, r.minute, r.second, (e % 1e3 + 1e3) % 1e3);
}
function v(e, t, n, r) {
	let i = r ? _(t.getTime(), r) : NaN;
	if (!Number.isFinite(i)) return o(e, t, n);
	let a = new Date(i), s = new Date(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate(), a.getUTCHours(), a.getUTCMinutes(), a.getUTCSeconds(), a.getUTCMilliseconds()), c = o(e, s, n);
	if (!c) return null;
	let l = Date.UTC(c.getFullYear(), c.getMonth(), c.getDate(), c.getHours(), c.getMinutes(), c.getSeconds(), c.getMilliseconds()), u = l - (_(l, r) - l);
	return u = l - (_(u, r) - u), new Date(u);
}
function y(e, t) {
	let n = t ? _(e.getTime(), t) : NaN;
	return Number.isFinite(n) ? new Date(n).toISOString().slice(0, 10) : `${String(e.getFullYear()).padStart(4, "0")}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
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
}), p("components/bk-input-date-range", { de: () => import("./bk-input-date-range-96dutCQi.js") });
// dist/components/bk-input-date-range.js
var b = 5, x = /* @__PURE__ */ new Map();
function S(e, t) {
	let n = x.get(e);
	n || x.set(e, n = new Intl.DateTimeFormat(e, {
		hour: "2-digit",
		minute: "2-digit",
		timeZone: "UTC"
	}));
	let [r, i] = t.split(":").map(Number);
	return n.format(Date.UTC(2e3, 0, 1, r, i));
}
var C = class extends l {
	static properties = {
		...l.properties,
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
		this.setRange(i(e), this._end);
	}
	get endValue() {
		return this._end;
	}
	set endValue(e) {
		this.setRange(this._start, i(e));
	}
	setRange(e, t, n = !0) {
		let r = [this._start, this._end];
		this._start = e, this._end = t, n && (this.text = this.displayText()), this.requestUpdate("startValue", r[0]), this.requestUpdate("endValue", r[1]);
	}
	connectedCallback() {
		this.defaultStartValue ||= i(this.getAttribute("start-value")), this.defaultEndValue ||= i(this.getAttribute("end-value")), super.connectedCallback();
	}
	static styles = [l.styles, n`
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
		if (s(e)) return e;
		let [t, n] = e.split("T"), r = this.format(t);
		return n ? `${r} ${S(this.loc.locale, n)}` : r;
	}
	displayText() {
		let e = this._start, t = this._end;
		if (!e || !t) return "";
		if (s(e) || s(t) || e.includes("T") || t.includes("T")) return `${this.formatMoment(e)} – ${this.formatMoment(t)}`;
		let [n, r] = e <= t ? [e, t] : [t, e];
		return this.loc.numeric.formatRange(d(n), d(r));
	}
	parseText(e) {
		let t = this.relative || this.time ? a(e, this.loc.locale, {
			relative: this.relative,
			time: this.time
		}) : c(e, this.loc.locale);
		this.setRange(t?.[0] ?? "", t?.[1] ?? "", !1);
	}
	resolve(e = /* @__PURE__ */ new Date()) {
		let t = this._start && v(this._start, e, !1, this.timeZone), n = this._end && v(this._end, e, !0, this.timeZone);
		return t && n ? {
			start: t,
			end: n
		} : null;
	}
	dayOf(e) {
		if (!e) return "";
		let t = v(e, /* @__PURE__ */ new Date(), !1, this.timeZone);
		return t ? y(t, this.timeZone) : "";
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
		this.setRange(i(n), i(r));
	}
	computeValidity() {
		let e = this._start, t = this._end;
		if (this.text.trim() && !(e && t)) return {
			flags: { badInput: !0 },
			message: this.tr(this.relative ? "dateRangeRelativeInvalid" : "dateRangeInvalid")
		};
		if (e && t && (s(e) || s(t) || e.includes("T") || t.includes("T"))) {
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
		return e && n && !s(e) && e.slice(0, 10) < n ? {
			flags: { rangeUnderflow: !0 },
			message: this.tr("dateUnderflow", { date: this.longDate(n) })
		} : t && r && !s(t) && t.slice(0, 10) > r ? {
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
		let t = e.target, [n, r] = [this.stamp(t.startValue, this.startTime), this.stamp(t.endValue, this.endTime)], i = n !== this._start || r !== this._end || this.text !== this.displayText();
		this.setRange(n, r), this.committed(i), this.time || this.close();
	}
	onTimeChange(e) {
		e.stopPropagation();
		let t = e.target;
		if (t.dataset.part === "start" ? this.startTime = t.value || "00:00" : this.endTime = t.value || "23:59", !this._start || !this._end) return;
		let n = (e) => this.dayOf(e), [r, i] = [this.stamp(n(this._start), this.startTime), this.stamp(n(this._end), this.endTime)];
		(r !== this._start || i !== this._end) && (this.setRange(r, i), this.committed(!0));
	}
	onPopupClick(e) {
		let t = e.composedPath().find((e) => e instanceof HTMLElement && e.matches("[data-start], [data-recent]"));
		if (!t || t.matches(":disabled, [disabled]")) return;
		let n;
		if (t.dataset.recent === void 0 ? (s(t.dataset.start ?? "") || s(t.dataset.end ?? "")) && (n = [t.dataset.start, t.dataset.end ?? t.dataset.start]) : n = this.recent.value?.[+t.dataset.recent], !n) return;
		let [r, a] = [i(n[0]), i(n[1])];
		if (!r || !a) return;
		let o = r !== this._start || a !== this._end;
		this.setRange(r, a), this.committed(o), this.close();
	}
	onCommit() {
		let e = this._start, t = this._end;
		this.recentKey && e && t && this.recent.update((n) => [[e, t], ...(n ?? []).filter(([n, r]) => n !== e || r !== t)].slice(0, b));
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
r("bk-input-date-range", C);
export { C as t };
