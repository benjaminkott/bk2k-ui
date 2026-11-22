import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/if-defined-V0NKH5eD.js";
import { n as a, t as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/slots-CS9tU4ID.js";
import { p as c, t as l } from "./chunks/styles-DGcyDZbc.js";
import { i as u, t as d } from "./chunks/i18n-1ETkcsDi.js";
import "./chunks/bk-icon-BAW6f1lK.js";
// dist/components/bk-calendar.js
var f = /^(\d{4})-(\d{2})-(\d{2})$/, p = (e, t = 2) => String(e).padStart(t, "0"), m = (e, t, n) => `${p(e, 4)}-${p(t)}-${p(n)}`, h = (e) => e % 4 == 0 && e % 100 != 0 || e % 400 == 0, g = (e, t) => t === 2 ? h(e) ? 29 : 28 : [
	31,
	0,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
][t - 1];
function _(e) {
	let [t, n, r] = e.split("-").map(Number);
	return {
		y: t,
		m: n,
		d: r
	};
}
function v(e) {
	let t = e ? f.exec(e) : null;
	if (!t) return null;
	let n = +t[1], r = +t[2], i = +t[3];
	return n >= 1 && r >= 1 && r <= 12 && i >= 1 && i <= g(n, r) ? e : null;
}
function y(e) {
	let { y: t, m: n, d: r } = _(e), i = /* @__PURE__ */ new Date(0);
	return i.setUTCFullYear(t, n - 1, r), i;
}
function b(e) {
	return m(e.getUTCFullYear(), e.getUTCMonth() + 1, e.getUTCDate());
}
function x(e, t) {
	let n = y(e);
	return n.setUTCDate(n.getUTCDate() + t), b(n);
}
function S(e, t) {
	let { y: n, m: r, d: i } = _(e), a = n * 12 + (r - 1) + t, o = Math.floor(a / 12), s = a % 12 + 1;
	return o < 1 || o > 9999 ? e : m(o, s, Math.min(i, g(o, s)));
}
var C = (e) => y(e).getUTCDay();
function w() {
	let e = /* @__PURE__ */ new Date();
	return m(e.getFullYear(), e.getMonth() + 1, e.getDate());
}
var T = /* @__PURE__ */ new Map();
function E(e) {
	let t = T.get(e);
	if (t) return t;
	let n = e;
	try {
		n = Intl.DateTimeFormat.supportedLocalesOf(e)[0] ?? new Intl.DateTimeFormat().resolvedOptions().locale;
	} catch {
		n = "en";
	}
	let r = (e) => new Intl.DateTimeFormat(n, {
		timeZone: "UTC",
		...e
	}), i = r({
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}), a = i.formatToParts(Date.UTC(2033, 10, 22)), o = a.filter((e) => e.type === "day" || e.type === "month" || e.type === "year").map((e) => e.type), s = a.find((e) => e.type === "literal")?.value ?? "/", c = new Intl.Locale(n), l = (c.getWeekInfo?.() ?? c.weekInfo)?.firstDay ?? 1;
	return t = {
		locale: n,
		numeric: i,
		order: o.length === 3 ? o : [
			"year",
			"month",
			"day"
		],
		separator: s,
		monthYear: r({
			month: "long",
			year: "numeric"
		}),
		monthLong: r({ month: "long" }),
		num: new Intl.NumberFormat(n, { useGrouping: !1 }),
		weekdayShort: r({ weekday: "short" }),
		weekdayLong: r({ weekday: "long" }),
		full: r({ dateStyle: "full" }),
		long: r({ dateStyle: "long" }),
		firstDay: l % 7
	}, T.set(e, t), t;
}
var D = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1']), bk-button", O = class extends e {
	static properties = {
		value: { noAccessor: !0 },
		startValue: {
			attribute: "start-value",
			noAccessor: !0
		},
		endValue: {
			attribute: "end-value",
			noAccessor: !0
		},
		range: {
			type: Boolean,
			reflect: !0
		},
		months: { type: Number },
		min: {},
		max: {},
		isDateDisabled: { attribute: !1 },
		locale: {},
		firstDayOfWeek: {
			type: Number,
			attribute: "first-day-of-week"
		},
		size: { reflect: !0 },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		view: { state: !0 },
		focusDate: { state: !0 },
		pageStart: { state: !0 },
		previewDate: { state: !0 },
		announcement: { state: !0 }
	};
	_value = "";
	_start = "";
	_end = "";
	focusPending = !1;
	focusForced = !1;
	focusOptions;
	i18n = new d(this);
	slots = new s(this);
	constructor() {
		super(), this.range = !1, this.months = 1, this.size = "md", this.disabled = !1, this.view = "days", this.focusDate = w(), this.pageStart = "", this.previewDate = "", this.announcement = "";
	}
	get value() {
		return this._value;
	}
	set value(e) {
		let t = this._value;
		this._value = v(e) ?? "", this._value && this._value !== t && !this.range && (this.focusDate = this.clamp(this._value)), this.requestUpdate("value", t);
	}
	get startValue() {
		return this._start;
	}
	set startValue(e) {
		let t = this._start;
		this._start = v(e) ?? "", this._start && this._start !== t && (this.focusDate = this.clamp(this._start)), this.requestUpdate("startValue", t);
	}
	get endValue() {
		return this._end;
	}
	set endValue(e) {
		let t = this._end;
		this._end = v(e) ?? "", this.requestUpdate("endValue", t);
	}
	static styles = [
		l,
		c,
		t`
    :host {
      display: inline-block; vertical-align: top;
      color: var(--bk-calendar-fg, var(--bk-text)); font-size: var(--bk-type-body);
      --_size-day: var(--bk-control-md);
      --_day: var(--bk-calendar-day-size, var(--_size-day));
      --_gap: var(--bk-calendar-day-gap, var(--bk-space-0));
      --_radius: var(--bk-calendar-day-radius, var(--bk-radius-sm));
    }
    :host([size="sm"]) { --_size-day: var(--bk-control-sm); }
    :host([size="lg"]) { --_size-day: var(--bk-control-lg); }
    :host([disabled]) { opacity: var(--bk-disabled-opacity); }
    :host([disabled]) .header, :host([disabled]) [role="grid"], :host([disabled]) .presets { pointer-events: none; }

    button { font: inherit; color: inherit; margin: 0; -webkit-tap-highlight-color: transparent; }
    button:focus, .cell:focus { outline: none; }
    button:focus-visible, .cell:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    /* Presets and months wrap below each other where there is no room. */
    .layout, .pages { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--bk-calendar-month-gap, var(--bk-space-components)); }
    .presets { display: flex; flex-direction: column; align-items: stretch; gap: var(--bk-calendar-presets-gap, var(--bk-space-1)); }

    .header { display: flex; align-items: center; gap: var(--bk-space-1); margin-block-end: var(--bk-calendar-header-gap, var(--bk-space-2)); }
    .title { flex: 1; margin: 0; display: flex; justify-content: center; font: inherit; }
    .heading, .nav {
      display: inline-flex; align-items: center; justify-content: center; gap: var(--bk-space-1);
      min-block-size: var(--bk-control-sm); padding: 0 var(--bk-space-2); border: 0; cursor: pointer;
      border-radius: var(--bk-radius-sm); background: none;
      transition: background-color var(--bk-duration-fast);
    }
    .heading {
      font-size: var(--bk-calendar-heading-size, var(--bk-text-md)); font-weight: var(--bk-weight-semibold);
      white-space: nowrap; --bk-icon-size: var(--bk-icon-sm);
    }
    .heading.text { cursor: default; }
    .heading bk-icon { color: var(--bk-text-muted); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    .heading[aria-pressed="true"] bk-icon { rotate: 180deg; }
    .nav, .nav-space { flex: none; inline-size: var(--bk-control-sm); padding: 0; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-md); }
    @media (hover: hover) {
      button.heading:hover, .nav:hover { background: var(--bk-calendar-day-hover-bg, var(--bk-hover)); color: var(--bk-calendar-fg, var(--bk-text)); }
    }
    button.heading:active, .nav:active { background: var(--bk-calendar-day-pressed-bg, var(--bk-pressed)); }
    :host(:dir(rtl)) .nav bk-icon { scale: -1 1; }

    [role="grid"] { display: grid; gap: var(--_gap); inline-size: calc(7 * var(--_day) + 6 * var(--_gap)); }
    [role="row"] { display: grid; grid-template-columns: repeat(var(--_cols, 7), 1fr); gap: var(--_gap); }
    /* A range is one band: no space between the days of a week. */
    :host([range]) .days [role="row"] { column-gap: 0; }
    /* Month and year grids fill the height of the day grid, so the calendar never jumps. */
    .months, .years {
      --_cols: 3; align-content: center; row-gap: var(--bk-space-3);
      block-size: calc(var(--bk-control-sm) + 6 * var(--_day) + 6 * var(--_gap));
    }
    [role="columnheader"] {
      display: grid; place-items: center; block-size: var(--bk-control-sm); font-size: var(--bk-text-xs);
      font-weight: var(--bk-weight-medium); color: var(--bk-calendar-weekday-color, var(--bk-text-muted));
      text-transform: capitalize;
    }
    .cell, .blank { block-size: var(--_day); min-inline-size: var(--_day); }
    .cell {
      position: relative; display: grid; place-items: center;
      border-radius: var(--_radius); cursor: pointer; user-select: none;
      font-size: var(--bk-calendar-day-font-size, var(--bk-text-sm)); font-variant-numeric: tabular-nums;
      -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .months .cell, .years .cell { block-size: calc(var(--_day) + var(--bk-space-1)); text-transform: capitalize; }
    @media (hover: hover) { .cell:not([aria-disabled="true"]):hover { background: var(--bk-calendar-day-hover-bg, var(--bk-hover)); } }
    .cell:not([aria-disabled="true"]):not([aria-selected="true"]):active { background: var(--bk-calendar-day-pressed-bg, var(--bk-pressed)); }
    .cell.muted { color: var(--bk-calendar-day-muted-fg, var(--bk-text-muted)); }
    .cell[aria-current] {
      color: var(--bk-calendar-today-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold);
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-calendar-today-ring, var(--bk-accent-solid));
    }
    .cell[aria-selected="true"] {
      background: var(--bk-calendar-day-selected-bg, var(--bk-accent-solid)); color: var(--bk-calendar-day-selected-fg, var(--bk-on-accent));
      font-weight: var(--bk-weight-semibold); box-shadow: none;
    }
    @media (hover: hover) { .cell[aria-selected="true"]:hover { background: var(--bk-calendar-day-selected-hover-bg, var(--bk-accent-hover)); } }
    .cell[aria-selected="true"]:active { background: var(--bk-calendar-day-selected-pressed-bg, var(--bk-accent-active)); }

    /* Range: solid ends, a soft band between them; square where the band continues. */
    .cell.in-range {
      --_band: var(--bk-calendar-range-bg, var(--bk-accent-soft));
      background: var(--_band); color: var(--bk-calendar-range-fg, var(--bk-text)); font-weight: inherit; border-radius: 0;
    }
    .cell.in-range.preview { --_band: var(--bk-calendar-range-preview-bg, var(--bk-accent-soft)); }
    .cell.in-range[aria-current] {
      color: var(--bk-calendar-today-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold);
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-calendar-today-ring, var(--bk-accent-solid));
    }
    @media (hover: hover) {
      .cell.in-range:hover { background: linear-gradient(var(--bk-calendar-day-hover-bg, var(--bk-hover)) 0 0) var(--_band); }
    }
    .cell.in-range:active { background: linear-gradient(var(--bk-calendar-day-pressed-bg, var(--bk-pressed)) 0 0) var(--_band); }
    .cell.preview.range-end:not([aria-selected="true"]), .cell.preview.range-start:not([aria-selected="true"]) {
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-calendar-range-preview-ring, var(--bk-accent-solid));
    }
    .cell.range-start:not(.range-end) { border-start-end-radius: 0; border-end-end-radius: 0; }
    .cell.range-end:not(.range-start) { border-start-start-radius: 0; border-end-start-radius: 0; }
    [role="row"] > .cell.in-range:first-child, [role="row"] > .cell.range-end:first-child, .cell.month-first:is(.in-range, .range-end) {
      border-start-start-radius: var(--_radius); border-end-start-radius: var(--_radius);
    }
    [role="row"] > .cell.in-range:last-child, [role="row"] > .cell.range-start:last-child, .cell.month-last:is(.in-range, .range-start) {
      border-start-end-radius: var(--_radius); border-end-end-radius: var(--_radius);
    }

    .cell[aria-disabled="true"] { opacity: var(--bk-calendar-disabled-opacity, var(--bk-disabled-opacity)); cursor: not-allowed; background: none; }
    .cell.in-range[aria-disabled="true"] { background: var(--_band); }

    @media (forced-colors: active) {
      .cell[aria-current] { box-shadow: none; outline: var(--bk-border-width) solid CanvasText; outline-offset: -1px; }
      .cell[aria-selected="true"], .cell.in-range[aria-selected="true"] { background: Highlight; color: HighlightText; forced-color-adjust: none; }
      .cell.preview { outline: var(--bk-border-width) dashed CanvasText; outline-offset: -1px; }
      .cell[aria-disabled="true"] { color: GrayText; opacity: 1; }
      .cell:focus-visible, button:focus-visible { outline: 2px solid Highlight; }
    }
  `
	];
	reset() {
		this.view = "days", this.focusDate = this.clamp((this.range ? this._start : this._value) || w()), this.pageStart = "", this.previewDate = "";
	}
	focus(e) {
		this.focusPending = !0, this.focusForced = !0, this.focusOptions = e, this.requestUpdate();
	}
	get tabStops() {
		return [...((this.renderRoot?.querySelector("slot[name=\"presets\"]"))?.assignedElements({ flatten: !0 }) ?? []).flatMap((e) => [e, ...e.querySelectorAll(D)]).filter((e) => e instanceof HTMLElement && e.matches(D) && !e.matches(":disabled, [disabled]")), ...this.renderRoot?.querySelectorAll(".header button, .cell[tabindex=\"0\"]") ?? []];
	}
	get monthCount() {
		return Math.max(1, Math.min(12, Math.floor(this.months) || 1));
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = `${this.focusDate.slice(0, 7)}-01`, n = this.monthCount;
		!this.pageStart || t < this.pageStart ? this.pageStart = t : t > S(this.pageStart, n - 1) && (this.pageStart = S(t, 1 - n)), n > 1 && this.view !== "days" && (this.view = "days");
	}
	updated(e) {
		super.updated(e), this.focusPending && ((this.focusForced || this.matches(":focus-within")) && this.renderRoot.querySelector(".cell[tabindex=\"0\"]")?.focus(this.focusOptions), this.focusPending = !1, this.focusForced = !1, this.focusOptions = void 0);
	}
	get loc() {
		return E(this.locale || this.i18n.locale);
	}
	tr(e, t) {
		return this.locale ? u(this.locale, e, t) : this.i18n.t(e, t);
	}
	get weekStart() {
		let e = this.firstDayOfWeek;
		return typeof e == "number" && e >= 0 && e <= 7 ? e % 7 : this.loc.firstDay;
	}
	inRange(e) {
		let t = v(this.min), n = v(this.max);
		return (!t || e >= t) && (!n || e <= n);
	}
	selectable(e) {
		return this.inRange(e) && !this.isDateDisabled?.(e);
	}
	clamp(e) {
		let t = v(this.min), n = v(this.max);
		return t && e < t ? t : n && e > n ? n : e;
	}
	moveFocus(e) {
		this.focusDate = this.clamp(e), this.focusPending = !0;
	}
	get pending() {
		return this.range && !!this._start && !this._end;
	}
	pick(e) {
		if (this.disabled || !this.selectable(e)) return;
		if (this.moveFocus(e), this.range) {
			let t = this._start, [n, r] = this.pending ? e < t ? [e, t] : [t, e] : [e, ""];
			this.applyRange(e, n, r);
			return;
		}
		if (!a(this, "select", { value: e }, !0)) return;
		let t = e !== this._value;
		this.value = e, t && o(this, "change");
	}
	applyRange(e, t, n) {
		if (!a(this, "select", {
			value: e,
			start: t,
			end: n
		}, !0)) return;
		let r = t !== this._start || n !== this._end, i = [this._start, this._end];
		this._start = t, this._end = n, this.requestUpdate("startValue", i[0]), this.requestUpdate("endValue", i[1]), this.previewDate = "";
		let s = this.loc.long;
		this.announcement = n ? this.tr("rangeChosen", { range: s.formatRange(y(t), y(n)) }) : this.tr("rangeStartChosen", { date: s.format(y(t)) }), r && n && o(this, "change");
	}
	onPresetClick(e) {
		if (this.disabled) return;
		let t = e.composedPath().find((e) => e instanceof HTMLElement && e.matches("[data-start], [data-value]"));
		if (t && !t.matches(":disabled, [disabled]")) {
			if (this.range) {
				let e = v(t.dataset.start), n = v(t.dataset.end) ?? e;
				if (!e || !n) return;
				let [r, i] = e <= n ? [e, n] : [n, e];
				this.applyRange(r, r, i), this.focusDate = this.clamp(r), this.pageStart = "";
			} else {
				let e = v(t.dataset.value);
				if (!e || !a(this, "select", { value: e }, !0)) return;
				let n = e !== this._value;
				this.value = e, n && o(this, "change");
			}
		}
	}
	page(e) {
		if (this.view === "days") {
			this.pageStart = S(this.pageStart, e), this.focusDate = this.clamp(S(this.focusDate, e));
			return;
		}
		let t = this.view === "months" ? 12 : 144;
		this.focusDate = this.clamp(S(this.focusDate, e * t));
	}
	onHeadingClick() {
		this.view = this.view === "days" ? "months" : this.view === "months" ? "years" : "days", this.focusPending = !0, this.focusForced = !0;
	}
	onCellActivate(e) {
		if (this.view === "days") return this.pick(e);
		let { m: t, d: n } = _(this.focusDate);
		if (this.focusForced = !0, this.view === "months") {
			let [t, r] = e.split("-").map(Number);
			this.moveFocus(m(t, r, Math.min(n, g(t, r)))), this.view = "days";
		} else {
			let r = +e;
			this.moveFocus(m(r, t, Math.min(n, g(r, t)))), this.view = "months";
		}
	}
	onGridClick(e) {
		let t = e.target.closest(".cell");
		t && t.getAttribute("aria-disabled") !== "true" && !this.disabled && this.onCellActivate(t.dataset.key);
	}
	onPointerOver(e) {
		if (!this.pending || this.disabled || this.view !== "days") return;
		let t = e.target.closest(".cell");
		t && t.getAttribute("aria-disabled") !== "true" && (this.previewDate = t.dataset.key);
	}
	onPointerLeave() {
		this.previewDate &&= this.pending && this.matches(":focus-within") ? this.focusDate : "";
	}
	onGridKeydown(e) {
		if (this.disabled) return;
		let t = this.focusDate, n = this.matches(":dir(rtl)") ? -1 : 1, r = this.view, { y: i, m: a } = _(t), o;
		switch (e.key) {
			case "ArrowLeft":
			case "ArrowRight": {
				let i = (e.key === "ArrowRight" ? 1 : -1) * n;
				o = r === "days" ? x(t, i) : S(t, i * (r === "months" ? 1 : 12));
				break;
			}
			case "ArrowUp":
			case "ArrowDown": {
				let n = e.key === "ArrowDown" ? 1 : -1;
				o = r === "days" ? x(t, n * 7) : S(t, n * (r === "months" ? 3 : 36));
				break;
			}
			case "Home":
			case "End": {
				let n = e.key === "End";
				if (r === "days") {
					let e = (C(t) - this.weekStart + 7) % 7;
					o = x(t, n ? 6 - e : -e);
				} else if (r === "months") {
					let e = (a - 1) % 3;
					o = S(t, n ? 2 - e : -e);
				} else {
					let e = (i - this.yearPageStart(i)) % 3;
					o = S(t, (n ? 2 - e : -e) * 12);
				}
				break;
			}
			case "PageUp":
			case "PageDown":
				o = S(t, (e.key === "PageDown" ? 1 : -1) * (r === "days" ? e.shiftKey ? 12 : 1 : r === "months" ? 12 : 144));
				break;
			case "Enter":
			case " ":
				e.preventDefault(), (this.inRange(t) || r !== "days") && this.onCellActivate(this.cellKey(t));
				return;
			default: return;
		}
		e.preventDefault(), this.moveFocus(o), this.focusForced = !0, this.pending && r === "days" && (this.previewDate = this.focusDate);
	}
	cellKey(e) {
		return this.view === "days" ? e : this.view === "months" ? e.slice(0, 7) : String(_(e).y);
	}
	yearPageStart(e) {
		return Math.max(1, Math.floor(e / 12) * 12);
	}
	renderCell(e, t, r, a) {
		let o = !this.disabled && e === this.cellKey(this.focusDate);
		return n`<div role="gridcell" part="day" class="cell ${a.cls ?? ""}" data-key=${e}
        tabindex=${o ? "0" : "-1"} aria-label=${i(r)} aria-selected=${a.selected ? "true" : "false"}
        aria-current=${i(a.current ? "date" : void 0)} aria-disabled=${i(a.disabled ? "true" : void 0)}><span aria-hidden=${i(r ? "true" : void 0)}>${t}</span></div>`;
	}
	band() {
		let e = this._start, t = this._end;
		if (!this.range || !e) return [];
		if (t) return e <= t ? [
			e,
			t,
			!1
		] : [
			t,
			e,
			!1
		];
		let n = this.previewDate;
		return n && n !== e ? n < e ? [
			n,
			e,
			!0
		] : [
			e,
			n,
			!0
		] : [
			e,
			e,
			!1
		];
	}
	renderDays(e, t) {
		let r = this.loc, { y: i, m: a } = _(e), o = x(e, -((C(e) - this.weekStart + 7) % 7)), s = w(), [c, l, u] = this.band(), d = this.range && !!this._end, f = [];
		for (let e = 0; e < 7; e++) {
			let t = y(x(o, e));
			f.push(n`<div role="columnheader"><span aria-hidden="true">${r.weekdayShort.format(t).replace(/\.$/, "")}</span><span class="sr-only">${r.weekdayLong.format(t)}</span></div>`);
		}
		let p = g(i, a), m = [], h = o;
		for (let e = 0; e < 6; e++) {
			let e = [];
			for (let i = 0; i < 7; i++) {
				let { m: i, d: o } = _(h);
				if (t && i !== a) e.push(n`<div role="gridcell" class="blank"></div>`);
				else {
					let n = r.full.format(y(h)), f = i === a ? "" : "muted", m = h === this._value && !this.range;
					c && l && (h === c && (f += " range-start"), h === l && (f += " range-end"), h > c && h < l && (f += " in-range"), u && h >= c && h <= l && (f += " preview"), t && o === 1 && (f += " month-first"), t && o === p && (f += " month-last"), m = d ? h >= c && h <= l : h === this._start, m && h === c && (n += `, ${this.tr("rangeStartDate")}`), m && h === l && (d || c !== l) && (n += `, ${this.tr("rangeEndDate")}`)), e.push(this.renderCell(h, r.num.format(o), n, {
						selected: m,
						current: h === s,
						disabled: !this.selectable(h),
						cls: f
					}));
				}
				h = x(h, 1);
			}
			m.push(n`<div role="row">${e}</div>`);
		}
		return n`<div role="row">${f}</div>${m}`;
	}
	monthInRange(e, t) {
		let n = v(this.min), r = v(this.max);
		return (!n || m(e, t, g(e, t)) >= n) && (!r || m(e, t, 1) <= r);
	}
	renderMonths() {
		let e = this.loc, { y: t } = _(this.focusDate), r = this._value.slice(0, 7), i = w().slice(0, 7), a = [];
		for (let o = 0; o < 4; o++) {
			let s = [];
			for (let n = 1; n <= 3; n++) {
				let a = o * 3 + n, c = `${p(t, 4)}-${p(a)}`;
				s.push(this.renderCell(c, e.monthLong.format(y(`${c}-01`)), void 0, {
					selected: c === r,
					current: c === i,
					disabled: !this.monthInRange(t, a)
				}));
			}
			a.push(n`<div role="row">${s}</div>`);
		}
		return a;
	}
	renderYears() {
		let { y: e } = _(this.focusDate), t = this.yearPageStart(e), r = v(this.min), i = v(this.max), a = this._value ? _(this._value).y : 0, o = _(w()).y, s = [];
		for (let e = 0; e < 4; e++) {
			let c = [];
			for (let n = 0; n < 3; n++) {
				let s = t + e * 3 + n, l = s > 9999 || !!r && s < _(r).y || !!i && s > _(i).y;
				c.push(this.renderCell(String(s), String(s), void 0, {
					selected: s === a,
					current: s === o,
					disabled: l
				}));
			}
			s.push(n`<div role="row">${c}</div>`);
		}
		return s;
	}
	renderPage(e, t, r) {
		let a = this.view, { y: o } = _(this.focusDate), s = this.yearPageStart(o), c = a === "days" ? this.loc.monthYear.format(y(e)) : a === "months" ? String(o) : `${s} – ${s + 11}`, [l, u] = a === "days" ? [this.tr("previousMonth"), this.tr("nextMonth")] : a === "months" ? [this.tr("previousYear"), this.tr("nextYear")] : [this.tr("previousYears"), this.tr("nextYears")], d = a === "years" ? void 0 : this.tr("selectMonthYear"), f = this.disabled ? "-1" : void 0, p = t ? `heading-${t}` : "heading", m = n`<span class="nav-space" aria-hidden="true"></span>`;
		return n`<div class="page">
      <div class="header" part="header">
        ${t === 0 ? n`<button type="button" class="nav" part="nav" tabindex=${i(f)} aria-label=${l} @click=${() => this.page(-1)}><bk-icon name="chevron-left"></bk-icon></button>` : m}
        <h2 class="title">${r === 1 ? n`<button type="button" class="heading" part="heading" id=${p} tabindex=${i(f)} aria-pressed=${a === "days" ? "false" : "true"}
              aria-label=${d ? `${c}, ${d}` : c} @click=${this.onHeadingClick}>${c}<bk-icon name="chevron-down"></bk-icon></button>` : n`<span class="heading text" part="heading" id=${p}>${c}</span>`}</h2>
        ${t === r - 1 ? n`<button type="button" class="nav" part="nav" tabindex=${i(f)} aria-label=${u} @click=${() => this.page(1)}><bk-icon name="chevron-right"></bk-icon></button>` : m}
      </div>
      <div role="grid" part="grid" class=${a} aria-labelledby=${p} aria-disabled=${i(this.disabled ? "true" : void 0)}
          @click=${this.onGridClick} @keydown=${this.onGridKeydown}>
        ${a === "days" ? this.renderDays(e, r > 1) : a === "months" ? this.renderMonths() : this.renderYears()}
      </div>
    </div>`;
	}
	render() {
		let e = this.view === "days" ? this.monthCount : 1, t = Array.from({ length: e }, (e, t) => S(this.pageStart, t)), r = this.loc, { y: i } = _(this.focusDate), a = this.yearPageStart(i), o = this.view === "months" ? String(i) : this.view === "years" ? `${a} – ${a + 11}` : e > 1 ? r.monthYear.formatRange(y(t[0]), y(t[e - 1])) : r.monthYear.format(y(t[0]));
		return n`<div class="layout">
        <div class="presets" part="presets" ?hidden=${!this.slots.has("presets")} @click=${this.onPresetClick}><slot name="presets"></slot></div>
        <div class="pages" @pointerover=${this.onPointerOver} @pointerleave=${this.onPointerLeave}>
          ${t.map((t, n) => this.renderPage(t, n, e))}
        </div>
      </div>
      <div class="sr-only" aria-live="polite">${o}</div>
      <div class="sr-only" aria-live="polite">${this.announcement}</div>`;
	}
};
r("bk-calendar", O);
export { O as BkCalendar, x as addDays, S as addMonths, E as dateLocaleData, _ as dateParts, g as daysIn, b as fromUtc, m as toIso, w as todayIso, y as utc, v as validIso };
