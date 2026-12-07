import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { t as a } from "./chunks/define-BvAAyfAu.js";
import { n as o, t as s } from "./chunks/events-CslF_ewR.js";
import { t as c } from "./chunks/slots-KrBbC9yh.js";
import { t as l, x as u } from "./chunks/styles-DasXxGNe.js";
import { c as d, f, l as p, t as m } from "./chunks/i18n-D71puL-b.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/grid-BV0_DQ5v.js";
// dist/i18n/parts/load/components/bk-calendar.js
p("en", "components/bk-calendar", {
	calendarLegend: "Legend",
	nextMonth: "Next month",
	nextYear: "Next year",
	nextYears: "Later years",
	previousMonth: "Previous month",
	previousYear: "Previous year",
	previousYears: "Earlier years",
	rangeChosen: "Selected: {range}",
	rangeEndDate: "end date",
	rangeStartChosen: "Start date {date}. Now select the end date.",
	rangeStartDate: "start date",
	selectMonthYear: "Select month and year",
	week: "Week",
	weekNumber: "Wk",
	weekNumberOf: "Week {n}"
}), d("components/bk-calendar", { de: () => import("./chunks/bk-calendar-2S5wCKWO.js") });
// dist/components/bk-calendar.js
var h = /^(\d{4})-(\d{2})-(\d{2})$/, g = (e, t = 2) => String(e).padStart(t, "0"), _ = (e, t, n) => `${g(e, 4)}-${g(t)}-${g(n)}`, v = (e) => e % 4 == 0 && e % 100 != 0 || e % 400 == 0, y = (e, t) => t === 2 ? v(e) ? 29 : 28 : [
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
function b(e) {
	let [t, n, r] = e.split("-").map(Number);
	return {
		y: t,
		m: n,
		d: r
	};
}
function x(e) {
	let t = e ? h.exec(e) : null;
	if (!t) return null;
	let n = +t[1], r = +t[2], i = +t[3];
	return n >= 1 && r >= 1 && r <= 12 && i >= 1 && i <= y(n, r) ? e : null;
}
function S(e) {
	let { y: t, m: n, d: r } = b(e), i = /* @__PURE__ */ new Date(0);
	return i.setUTCFullYear(t, n - 1, r), i;
}
function C(e) {
	return _(e.getUTCFullYear(), e.getUTCMonth() + 1, e.getUTCDate());
}
function w(e, t) {
	let n = S(e);
	return n.setUTCDate(n.getUTCDate() + t), C(n);
}
function T(e, t) {
	let { y: n, m: r, d: i } = b(e), a = n * 12 + (r - 1) + t, o = Math.floor(a / 12), s = a % 12 + 1;
	return o < 1 || o > 9999 ? e : _(o, s, Math.min(i, y(o, s)));
}
var E = (e) => S(e).getUTCDay();
function D(e) {
	let t = S(e), n = new Date(t.getTime() + (4 - (t.getUTCDay() || 7)) * 864e5), r = Date.UTC(n.getUTCFullYear(), 0, 1);
	return Math.ceil(((n.getTime() - r) / 864e5 + 1) / 7);
}
function O(e) {
	let t = S(e);
	return `${C(new Date(t.getTime() + (4 - (t.getUTCDay() || 7)) * 864e5)).slice(0, 4)}-W${g(D(e))}`;
}
var k = /^(\d{4})-W(\d{2})$/, A = /^(\d{4})-(\d{2})$/;
function j(e) {
	let t = e ? k.exec(e) : null;
	if (!t) return null;
	let n = +t[1], r = +t[2];
	if (n < 1 || r < 1) return null;
	let i = _(n, 1, 4), a = w(i, 1 - (E(i) || 7) + (r - 1) * 7);
	return O(a) === e ? a : null;
}
function M(e) {
	let t = e ? A.exec(e) : null;
	return t && +t[1] >= 1 && +t[2] >= 1 && +t[2] <= 12 ? e : null;
}
function N(e) {
	return j(e) ? e : null;
}
function P(e) {
	return x(e) ? e : M(e) ? `${e}-01` : j(e);
}
function F() {
	let e = /* @__PURE__ */ new Date();
	return _(e.getFullYear(), e.getMonth() + 1, e.getDate());
}
var I = /* @__PURE__ */ new Map();
function L(e) {
	let t = I.get(e);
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
	}), a = i.formatToParts(Date.UTC(2033, 10, 22)), o = a.filter((e) => e.type === "day" || e.type === "month" || e.type === "year").map((e) => e.type), s = a.find((e) => e.type === "literal")?.value ?? "/", c = new Intl.Locale(n), l = (c.getWeekInfo?.() ?? c.weekInfo)?.firstDay ?? 1, u = r({ weekday: "short" }), d = Math.max(...[
		7,
		8,
		9,
		10,
		11,
		12,
		13
	].map((e) => [...u.format(Date.UTC(2024, 0, e)).replace(/\.$/, "")].length));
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
		weekdayShort: u,
		weekdayHead: d > 4 ? r({ weekday: "narrow" }) : u,
		weekdayLong: r({ weekday: "long" }),
		full: r({ dateStyle: "full" }),
		long: r({ dateStyle: "long" }),
		firstDay: l % 7
	}, I.set(e, t), t;
}
var R = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1']), bk-button", z = class extends n {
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
		dayInfo: { attribute: !1 },
		legend: {
			type: Boolean,
			reflect: !0
		},
		locale: {},
		firstDay: {
			type: Number,
			attribute: "first-day"
		},
		weekNumbers: {
			type: Boolean,
			attribute: "week-numbers",
			reflect: !0
		},
		selection: {
			reflect: !0,
			useDefault: !0
		},
		values: { converter: { fromAttribute: (e) => e ? e.split(/[\s,]+/).filter(Boolean) : [] } },
		size: {
			reflect: !0,
			useDefault: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		view: { state: !0 },
		focusDate: { state: !0 },
		pageStart: { state: !0 },
		previewDate: { state: !0 },
		announcement: { state: !0 },
		slide: { state: !0 }
	};
	_value = "";
	_start = "";
	_end = "";
	marks = /* @__PURE__ */ new Map();
	swipe;
	focusPending = !1;
	focusForced = !1;
	focusOptions;
	i18n = new m(this);
	slots = new c(this);
	constructor() {
		super(), this.range = !1, this.weekNumbers = !1, this.selection = "single", this.values = [], this.months = 1, this.size = "md", this.disabled = !1, this.view = "days", this.focusDate = F(), this.pageStart = "", this.previewDate = "", this.announcement = "", this.slide = "", this.legend = !1;
	}
	get value() {
		let e = this._value;
		return e ? this.selection === "week" ? O(e) : this.selection === "month" ? e.slice(0, 7) : e : "";
	}
	set value(e) {
		let t = this.value, n = P(e) ?? "", r = n !== this._value;
		this._value = n, n && r && !this.range && (this.focusDate = this.clamp(n)), this.requestUpdate("value", t);
	}
	get startValue() {
		return this._start;
	}
	set startValue(e) {
		let t = this._start;
		this._start = x(e) ?? "", this._start && this._start !== t && (this.focusDate = this.clamp(this._start)), this.requestUpdate("startValue", t);
	}
	get endValue() {
		return this._end;
	}
	set endValue(e) {
		let t = this._end;
		this._end = x(e) ?? "", this.requestUpdate("endValue", t);
	}
	static styles = [
		l,
		u,
		r`
    :host {
      display: inline-block; vertical-align: top;
      color: var(--bk-calendar-fg, var(--bk-text)); font-size: var(--bk-type-body);
      --_bk-calendar-size-day: var(--bk-control-md);
      --_bk-calendar-day: var(--bk-calendar-day-size, var(--_bk-calendar-size-day));
      --_bk-calendar-gap: var(--bk-calendar-day-gap, var(--bk-space-0));
      --_bk-calendar-radius: var(--bk-calendar-day-radius, var(--bk-radius-sm));
    }
    :host([size="sm"]) { --_bk-calendar-size-day: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-calendar-size-day: var(--bk-control-lg); }
    :host([disabled]) { opacity: var(--bk-disabled-opacity); }
    :host([disabled]) .header, :host([disabled]) [role="grid"], :host([disabled]) .presets { pointer-events: none; }

    button { font: inherit; color: inherit; margin: 0; -webkit-tap-highlight-color: transparent; }
    button:focus, .cell:focus { outline: none; }
    button:focus-visible, .cell:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    /* Presets and months wrap below each other where there is no room. */
    .layout, .pages { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--bk-calendar-month-gap, var(--bk-space-components)); }
    .pages { touch-action: pan-y; }
    .pages.slide-next { --_bk-calendar-slide-from: var(--bk-space-6); }
    .pages.slide-prev { --_bk-calendar-slide-from: calc(-1 * var(--bk-space-6)); }
    :host(:dir(rtl)) .pages.slide-next { --_bk-calendar-slide-from: calc(-1 * var(--bk-space-6)); }
    :host(:dir(rtl)) .pages.slide-prev { --_bk-calendar-slide-from: var(--bk-space-6); }
    .pages.slide-next, .pages.slide-prev { animation: bk-calendar-slide var(--bk-calendar-slide-duration, var(--bk-duration)) var(--bk-ease-enter, ease-out); }
    @keyframes bk-calendar-slide { from { opacity: 0; translate: var(--_bk-calendar-slide-from) 0; } }
    @media (prefers-reduced-motion: reduce) { .pages.slide-next, .pages.slide-prev { animation: none; } }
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

    [role="grid"] { display: grid; gap: var(--_bk-calendar-gap); inline-size: calc(7 * var(--_bk-calendar-day) + 6 * var(--_bk-calendar-gap)); }
    [role="row"] { display: grid; grid-template-columns: repeat(var(--_bk-calendar-cols, 7), 1fr); gap: var(--_bk-calendar-gap); }
    /* A range is one band: no space between the days of a week. */
    :host([range]) .days [role="row"], :host([selection="week"]) .days [role="row"] { column-gap: 0; }
    /* A week picker: the pointer shows the whole week that a click picks. */
    @media (hover: hover) {
      :host([selection="week"]) .days [role="row"]:hover > .cell:not([aria-disabled="true"]):not([aria-selected="true"]) { background: var(--bk-calendar-day-hover-bg, var(--bk-hover)); border-radius: 0; }
      :host([selection="week"]) .days [role="row"]:hover > .cell:not([aria-disabled="true"]):not([aria-selected="true"]):first-of-type { border-start-start-radius: var(--_bk-calendar-radius); border-end-start-radius: var(--_bk-calendar-radius); }
      :host([selection="week"]) .days [role="row"]:hover > .cell:not([aria-disabled="true"]):not([aria-selected="true"]):last-of-type { border-start-end-radius: var(--_bk-calendar-radius); border-end-end-radius: var(--_bk-calendar-radius); }
    }
    /* Month and year grids fill the height of the day grid, so the calendar never jumps. */
    .months, .years {
      --_bk-calendar-cols: 3; align-content: center; row-gap: var(--bk-space-3);
      block-size: calc(var(--bk-control-sm) + 6 * var(--_bk-calendar-day) + 6 * var(--_bk-calendar-gap));
    }
    [role="columnheader"] {
      display: grid; place-items: center; block-size: var(--bk-control-sm); font-size: var(--bk-text-xs);
      font-weight: var(--bk-weight-medium); color: var(--bk-calendar-weekday-color, var(--bk-text-muted));
      text-transform: capitalize;
    }
    /* Week numbers: a first column of row headers (spans, so the day cells stay the first and last div of a row). */
    .weeks { --_bk-calendar-wn: var(--bk-calendar-week-width, var(--bk-control-sm)); inline-size: calc(var(--_bk-calendar-wn) + var(--_bk-calendar-gap) + 7 * var(--_bk-calendar-day) + 6 * var(--_bk-calendar-gap)); }
    .weeks [role="row"] { grid-template-columns: var(--_bk-calendar-wn) repeat(7, 1fr); }
    .week-no { display: grid; place-items: center; block-size: var(--_bk-calendar-day); font-size: var(--bk-calendar-week-size, var(--bk-text-xs)); font-variant-numeric: tabular-nums; color: var(--bk-calendar-week-color, var(--bk-text-muted)); }
    .week-head { color: var(--bk-calendar-week-color, var(--bk-text-muted)); }
    .cell, .blank { block-size: var(--_bk-calendar-day); min-inline-size: var(--_bk-calendar-day); }
    .cell {
      position: relative; display: grid; place-items: center;
      border-radius: var(--_bk-calendar-radius); cursor: pointer; user-select: none;
      font-size: var(--bk-calendar-day-font-size, var(--bk-text-sm)); font-variant-numeric: tabular-nums;
      -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    /* The mark is a dot under the day number; on a selected day it takes the text colour of the day. */
    .mark {
      position: absolute; inset-block-end: var(--bk-space-0); inset-inline-start: 50%; translate: -50% 0;
      inline-size: var(--bk-calendar-mark-size, var(--bk-space-1)); block-size: var(--bk-calendar-mark-size, var(--bk-space-1));
      border-radius: 50%; background: var(--_bk-calendar-mark, var(--bk-neutral-solid)); pointer-events: none;
    }
    :host(:dir(rtl)) .mark { translate: 50% 0; }
    .cell[aria-selected="true"] .mark { background: currentColor; }
    .mark.neutral { --_bk-calendar-mark: var(--bk-neutral-solid); } .mark.accent { --_bk-calendar-mark: var(--bk-accent-solid); }
    .mark.info { --_bk-calendar-mark: var(--bk-info-solid); } .mark.success { --_bk-calendar-mark: var(--bk-success-solid); }
    .mark.warning { --_bk-calendar-mark: var(--bk-warning-solid); } .mark.danger { --_bk-calendar-mark: var(--bk-danger-solid); }
    .mark.attention { --_bk-calendar-mark: var(--bk-attention-solid); }
    .legend {
      display: flex; flex-wrap: wrap; gap: var(--bk-calendar-legend-gap, var(--bk-space-2)) var(--bk-space-3); margin: 0; padding: 0; list-style: none;
      margin-block-start: var(--bk-calendar-legend-gap, var(--bk-space-2));
      color: var(--bk-calendar-legend-color, var(--bk-text-muted)); font-size: var(--bk-calendar-legend-font-size, var(--bk-text-xs));
    }
    .legend li { display: inline-flex; align-items: center; gap: var(--bk-space-1-5); }
    .legend .mark { position: static; translate: none; flex: none; }
    .months .cell, .years .cell { block-size: calc(var(--_bk-calendar-day) + var(--bk-space-1)); text-transform: capitalize; }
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
      --_bk-calendar-band: var(--bk-calendar-range-bg, var(--bk-accent-soft));
      background: var(--_bk-calendar-band); color: var(--bk-calendar-range-fg, var(--bk-text)); font-weight: inherit; border-radius: 0;
    }
    .cell.in-range.preview { --_bk-calendar-band: var(--bk-calendar-range-preview-bg, var(--bk-accent-soft)); }
    .cell.in-range[aria-current] {
      color: var(--bk-calendar-today-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold);
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-calendar-today-ring, var(--bk-accent-solid));
    }
    @media (hover: hover) {
      .cell.in-range:hover { background: linear-gradient(var(--bk-calendar-day-hover-bg, var(--bk-hover)) 0 0) var(--_bk-calendar-band); }
    }
    .cell.in-range:active { background: linear-gradient(var(--bk-calendar-day-pressed-bg, var(--bk-pressed)) 0 0) var(--_bk-calendar-band); }
    .cell.preview.range-end:not([aria-selected="true"]), .cell.preview.range-start:not([aria-selected="true"]) {
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-calendar-range-preview-ring, var(--bk-accent-solid));
    }
    .cell.range-start:not(.range-end) { border-start-end-radius: 0; border-end-end-radius: 0; }
    .cell.range-end:not(.range-start) { border-start-start-radius: 0; border-end-start-radius: 0; }
    [role="row"] > .cell.in-range:first-of-type, [role="row"] > .cell.range-end:first-of-type, .cell.month-first:is(.in-range, .range-end) {
      border-start-start-radius: var(--_bk-calendar-radius); border-end-start-radius: var(--_bk-calendar-radius);
    }
    [role="row"] > .cell.in-range:last-of-type, [role="row"] > .cell.range-start:last-of-type, .cell.month-last:is(.in-range, .range-start) {
      border-start-end-radius: var(--_bk-calendar-radius); border-end-end-radius: var(--_bk-calendar-radius);
    }

    .cell[aria-disabled="true"] { opacity: var(--bk-calendar-disabled-opacity, var(--bk-disabled-opacity)); cursor: not-allowed; background: none; }
    .cell.in-range[aria-disabled="true"] { background: var(--_bk-calendar-band); }

    @media (forced-colors: active) {
      .cell[aria-current] { box-shadow: none; outline: var(--bk-border-width) solid CanvasText; outline-offset: -1px; }
      .cell[aria-selected="true"], .cell.in-range[aria-selected="true"] { background: Highlight; color: HighlightText; forced-color-adjust: none; }
      .cell.preview { outline: var(--bk-border-width) dashed CanvasText; outline-offset: -1px; }
      .cell[aria-disabled="true"] { color: GrayText; opacity: 1; }
      .cell:focus-visible, button:focus-visible { outline: 2px solid Highlight; }
      .mark { background: CanvasText; forced-color-adjust: none; }
      .cell[aria-selected="true"] .mark { background: HighlightText; }
    }
  `
	];
	reset() {
		this.view = this.monthMode ? "months" : "days", this.focusDate = this.clamp((this.range ? this._start : this.multiple ? this.values[0] : this._value) || F()), this.pageStart = "", this.previewDate = "";
	}
	focus(e) {
		this.focusPending = !0, this.focusForced = !0, this.focusOptions = e, this.requestUpdate();
	}
	get tabStops() {
		return [...((this.renderRoot?.querySelector("slot[name=\"presets\"]"))?.assignedElements({ flatten: !0 }) ?? []).flatMap((e) => [e, ...e.querySelectorAll(R)]).filter((e) => e instanceof HTMLElement && e.matches(R) && !e.matches(":disabled, [disabled]")), ...this.renderRoot?.querySelectorAll(".header button, .cell[tabindex=\"0\"]") ?? []];
	}
	get monthCount() {
		return this.monthMode ? 1 : Math.max(1, Math.min(12, Math.floor(this.months) || 1));
	}
	get weekMode() {
		return this.selection === "week" && !this.range;
	}
	get monthMode() {
		return this.selection === "month" && !this.range;
	}
	get multiple() {
		return this.selection === "multiple" && !this.range;
	}
	willUpdate(e) {
		if (super.willUpdate(e), e.has("values")) {
			let t = [...new Set((this.values ?? []).map((e) => x(e)).filter((e) => !!e))].sort();
			(t.length !== this.values.length || t.some((e, t) => e !== this.values[t])) && (this.values = t), t.length && this.multiple && !e.get("values")?.length && (this.focusDate = this.clamp(t[0]));
		}
		let t = `${this.focusDate.slice(0, 7)}-01`, n = this.monthCount;
		!this.pageStart || t < this.pageStart ? this.pageStart = t : t > T(this.pageStart, n - 1) && (this.pageStart = T(t, 1 - n)), n > 1 && this.view !== "days" && (this.view = "days"), this.monthMode && this.view === "days" && (this.view = "months");
	}
	updated(e) {
		super.updated(e), this.focusPending && ((this.focusForced || this.matches(":focus-within")) && this.renderRoot.querySelector(".cell[tabindex=\"0\"]")?.focus(this.focusOptions), this.focusPending = !1, this.focusForced = !1, this.focusOptions = void 0);
	}
	get loc() {
		return L(this.locale || this.i18n.locale);
	}
	tr(e, t) {
		return this.locale ? f(this.locale, e, t) : this.i18n.t(e, t);
	}
	get weekStart() {
		if (this.weekMode) return 1;
		let e = this.firstDay;
		return typeof e == "number" && e >= 0 && e <= 7 ? e % 7 : this.loc.firstDay;
	}
	inRange(e) {
		let t = x(this.min), n = x(this.max);
		return (!t || e >= t) && (!n || e <= n);
	}
	selectable(e) {
		return this.inRange(e) && !this.isDateDisabled?.(e);
	}
	clamp(e) {
		let t = x(this.min), n = x(this.max);
		return t && e < t ? t : n && e > n ? n : e;
	}
	moveFocus(e) {
		this.focusDate = this.clamp(e), this.focusPending = !0;
	}
	get pending() {
		return this.range && !!this._start && !this._end;
	}
	pick(e) {
		if (!this.disabled && this.selectable(e)) {
			if (this.moveFocus(e), this.range) {
				let t = this._start, [n, r] = this.pending ? e < t ? [e, t] : [t, e] : [e, ""];
				this.applyRange(e, n, r);
			} else if (this.multiple) {
				let t = this.values.includes(e) ? this.values.filter((t) => t !== e) : [...this.values, e].sort();
				if (!o(this, "select", {
					value: e,
					values: t
				}, !0)) return;
				this.values = t, s(this, "change");
			} else this.commit(e);
		}
	}
	commit(e) {
		let t = this.weekMode ? w(e, -((E(e) + 6) % 7)) : this.monthMode ? `${e.slice(0, 7)}-01` : e, n = { value: t };
		if (this.weekMode && Object.assign(n, {
			value: O(t),
			start: t,
			end: w(t, 6)
		}), this.monthMode) {
			let { y: e, m: r } = b(t);
			Object.assign(n, {
				value: t.slice(0, 7),
				start: t,
				end: _(e, r, y(e, r))
			});
		}
		if (!o(this, "select", n, !0)) return;
		let r = t !== this._value;
		this.value = t, r && s(this, "change");
	}
	applyRange(e, t, n) {
		if (!o(this, "select", {
			value: e,
			start: t,
			end: n
		}, !0)) return;
		let r = t !== this._start || n !== this._end, i = [this._start, this._end];
		this._start = t, this._end = n, this.requestUpdate("startValue", i[0]), this.requestUpdate("endValue", i[1]), this.previewDate = "";
		let a = this.loc.long;
		this.announcement = n ? this.tr("rangeChosen", { range: a.formatRange(S(t), S(n)) }) : this.tr("rangeStartChosen", { date: a.format(S(t)) }), r && n && s(this, "change");
	}
	onPresetClick(e) {
		if (this.disabled) return;
		let t = e.composedPath().find((e) => e instanceof HTMLElement && e.matches("[data-start], [data-value]"));
		if (t && !t.matches(":disabled, [disabled]")) {
			if (this.range) {
				let e = x(t.dataset.start), n = x(t.dataset.end) ?? e;
				if (!e || !n) return;
				let [r, i] = e <= n ? [e, n] : [n, e];
				this.applyRange(r, r, i), this.focusDate = this.clamp(r), this.pageStart = "";
			} else if (!this.multiple) {
				let e = P(t.dataset.value);
				e && this.commit(e);
			}
		}
	}
	page(e) {
		if (this.slide = e === 1 ? "next" : "prev", this.view === "days") {
			this.pageStart = T(this.pageStart, e), this.focusDate = this.clamp(T(this.focusDate, e));
			return;
		}
		let t = this.view === "months" ? 12 : 144;
		this.focusDate = this.clamp(T(this.focusDate, e * t));
	}
	onHeadingClick() {
		this.view = this.view === "days" ? "months" : this.view === "months" ? "years" : this.monthMode ? "months" : "days", this.focusPending = !0, this.focusForced = !0;
	}
	onCellActivate(e) {
		if (this.view === "days") return this.pick(e);
		let { m: t, d: n } = b(this.focusDate);
		if (this.focusForced = !0, this.view === "months") {
			let [t, r] = e.split("-").map(Number);
			if (this.monthMode) {
				if (this.disabled || !this.monthInRange(t, r)) return;
				this.moveFocus(this.clamp(_(t, r, 1))), this.commit(_(t, r, 1));
				return;
			}
			this.moveFocus(_(t, r, Math.min(n, y(t, r)))), this.view = "days";
		} else {
			let r = +e;
			this.moveFocus(_(r, t, Math.min(n, y(r, t)))), this.view = "months";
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
	onSwipeStart(e) {
		!this.disabled && e.pointerType !== "mouse" && e.isPrimary && (this.swipe = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY
		});
	}
	onSwipeEnd(e) {
		let t = this.swipe;
		if (this.swipe = void 0, !t || t.id !== e.pointerId || e.type === "pointercancel") return;
		let n = e.clientX - t.x, r = e.clientY - t.y, i = this.renderRoot.querySelector(".pages")?.getBoundingClientRect().width ?? 0;
		if (Math.abs(n) < i / 5 || Math.abs(n) < 2 * Math.abs(r)) return;
		let a = this.matches(":dir(rtl)");
		this.page(n < 0 === a ? -1 : 1);
	}
	onPointerLeave() {
		this.previewDate &&= this.pending && this.matches(":focus-within") ? this.focusDate : "";
	}
	onGridKeydown(e) {
		if (this.disabled) return;
		let t = this.focusDate, n = this.matches(":dir(rtl)") ? -1 : 1, r = this.view, { y: i, m: a } = b(t), o;
		switch (e.key) {
			case "ArrowLeft":
			case "ArrowRight": {
				let i = (e.key === "ArrowRight" ? 1 : -1) * n;
				o = r === "days" ? w(t, i) : T(t, i * (r === "months" ? 1 : 12));
				break;
			}
			case "ArrowUp":
			case "ArrowDown": {
				let n = e.key === "ArrowDown" ? 1 : -1;
				o = r === "days" ? w(t, n * 7) : T(t, n * (r === "months" ? 3 : 36));
				break;
			}
			case "Home":
			case "End": {
				let n = e.key === "End";
				if (r === "days") {
					let e = (E(t) - this.weekStart + 7) % 7;
					o = w(t, n ? 6 - e : -e);
				} else if (r === "months") {
					let e = (a - 1) % 3;
					o = T(t, n ? 2 - e : -e);
				} else {
					let e = (i - this.yearPageStart(i)) % 3;
					o = T(t, (n ? 2 - e : -e) * 12);
				}
				break;
			}
			case "PageUp":
			case "PageDown":
				o = T(t, (e.key === "PageDown" ? 1 : -1) * (r === "days" ? e.shiftKey ? 12 : 1 : r === "months" ? 12 : 144));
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
		return this.view === "days" ? e : this.view === "months" ? e.slice(0, 7) : String(b(e).y);
	}
	yearPageStart(e) {
		return Math.max(1, Math.floor(e / 12) * 12);
	}
	renderCell(n, r, a, o) {
		let s = !this.disabled && n === this.cellKey(this.focusDate);
		return e`<div role="gridcell" part="day" class="cell ${o.cls ?? ""}" data-key=${n}
        tabindex=${s ? "0" : "-1"} aria-label=${i(a)} aria-selected=${o.selected ? "true" : "false"}
        aria-current=${i(o.current ? "date" : void 0)} aria-disabled=${i(o.disabled ? "true" : void 0)}><span aria-hidden=${i(a ? "true" : void 0)}>${r}</span>${o.mark ? e`<span class="mark ${o.mark}" part="mark" aria-hidden="true"></span>` : t}</div>`;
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
	renderDays(t, n) {
		let r = this.loc, { y: i, m: a } = b(t), o = w(t, -((E(t) - this.weekStart + 7) % 7)), s = F(), [c, l, u] = this.band(), d = this.range && !!this._end, f = this.weekNumbers, p = this.weekMode && this._value ? O(this._value) : "", m = f ? [e`<div role="columnheader" class="week-head"><span aria-hidden="true">${this.tr("weekNumber")}</span><span class="sr-only">${this.tr("week")}</span></div>`] : [];
		for (let t = 0; t < 7; t++) {
			let n = S(w(o, t));
			m.push(e`<div role="columnheader"><span aria-hidden="true">${r.weekdayHead.format(n).replace(/\.$/, "")}</span><span class="sr-only">${r.weekdayLong.format(n)}</span></div>`);
		}
		let h = y(i, a), g = [], _ = o;
		for (let t = 0; t < 6; t++) {
			let t = [];
			if (f) {
				let i = w(_, (4 - this.weekStart + 7) % 7), o = !n || [
					0,
					1,
					2,
					3,
					4,
					5,
					6
				].some((e) => b(w(_, e)).m === a), s = D(i);
				t.push(o ? e`<span role="rowheader" class="week-no" part="week"><span aria-hidden="true">${r.num.format(s)}</span><span class="sr-only">${this.tr("weekNumberOf", { n: r.num.format(s) })}</span></span>` : e`<span role="gridcell" class="week-no"></span>`);
			}
			for (let i = 0; i < 7; i++) {
				let { m: o, d: f } = b(_);
				if (n && o !== a) t.push(e`<div role="gridcell" class="blank"></div>`);
				else {
					let e = r.full.format(S(_)), m = o === a ? "" : "muted", g = this.multiple ? this.values.includes(_) : _ === this._value && !this.range;
					if (this.weekMode) {
						let t = O(_);
						e += `, ${this.tr("weekNumberOf", { n: r.num.format(D(_)) })}`, g = t === p, g && (m += i === 0 ? " range-start" : i === 6 ? " range-end" : " in-range");
					}
					c && l && (_ === c && (m += " range-start"), _ === l && (m += " range-end"), _ > c && _ < l && (m += " in-range"), u && _ >= c && _ <= l && (m += " preview"), n && f === 1 && (m += " month-first"), n && f === h && (m += " month-last"), g = d ? _ >= c && _ <= l : _ === this._start, g && _ === c && (e += `, ${this.tr("rangeStartDate")}`), g && _ === l && (d || c !== l) && (e += `, ${this.tr("rangeEndDate")}`));
					let v = this.dayInfo?.(_);
					v && (e += `, ${v.label}`, this.marks.set(`${v.tone}|${v.label}`, v)), t.push(this.renderCell(_, r.num.format(f), e, {
						selected: g,
						current: _ === s,
						disabled: !this.selectable(_),
						cls: m,
						mark: v?.tone
					}));
				}
				_ = w(_, 1);
			}
			g.push(e`<div role="row">${t}</div>`);
		}
		return e`<div role="row">${m}</div>${g}`;
	}
	monthInRange(e, t) {
		let n = x(this.min), r = x(this.max);
		return (!n || _(e, t, y(e, t)) >= n) && (!r || _(e, t, 1) <= r);
	}
	renderMonths() {
		let t = this.loc, { y: n } = b(this.focusDate), r = this._value.slice(0, 7), i = F().slice(0, 7), a = [];
		for (let o = 0; o < 4; o++) {
			let s = [];
			for (let e = 1; e <= 3; e++) {
				let a = o * 3 + e, c = `${g(n, 4)}-${g(a)}`;
				s.push(this.renderCell(c, t.monthLong.format(S(`${c}-01`)), void 0, {
					selected: c === r,
					current: c === i,
					disabled: !this.monthInRange(n, a)
				}));
			}
			a.push(e`<div role="row">${s}</div>`);
		}
		return a;
	}
	renderYears() {
		let { y: t } = b(this.focusDate), n = this.yearPageStart(t), r = x(this.min), i = x(this.max), a = this._value ? b(this._value).y : 0, o = b(F()).y, s = [];
		for (let t = 0; t < 4; t++) {
			let c = [];
			for (let e = 0; e < 3; e++) {
				let s = n + t * 3 + e, l = s > 9999 || !!r && s < b(r).y || !!i && s > b(i).y;
				c.push(this.renderCell(String(s), String(s), void 0, {
					selected: s === a,
					current: s === o,
					disabled: l
				}));
			}
			s.push(e`<div role="row">${c}</div>`);
		}
		return s;
	}
	renderPage(t, n, r) {
		let a = this.view, { y: o } = b(this.focusDate), s = this.yearPageStart(o), c = a === "days" ? this.loc.monthYear.format(S(t)) : a === "months" ? String(o) : `${s} – ${s + 11}`, [l, u] = a === "days" ? [this.tr("previousMonth"), this.tr("nextMonth")] : a === "months" ? [this.tr("previousYear"), this.tr("nextYear")] : [this.tr("previousYears"), this.tr("nextYears")], d = a === "years" ? void 0 : this.tr("selectMonthYear"), f = this.disabled ? "-1" : void 0, p = n ? `heading-${n}` : "heading", m = e`<span class="nav-space" aria-hidden="true"></span>`;
		return e`<div class="page">
      <div class="header" part="header">
        ${n === 0 ? e`<button type="button" class="nav" part="nav" tabindex=${i(f)} aria-label=${l} @click=${() => this.page(-1)}><bk-icon name="chevron-left"></bk-icon></button>` : m}
        <h2 class="title">${r === 1 ? e`<button type="button" class="heading" part="heading" id=${p} tabindex=${i(f)} aria-pressed=${a === "days" ? "false" : "true"}
              aria-label=${d ? `${c}, ${d}` : c} @click=${this.onHeadingClick}>${c}<bk-icon name="chevron-down"></bk-icon></button>` : e`<span class="heading text" part="heading" id=${p}>${c}</span>`}</h2>
        ${n === r - 1 ? e`<button type="button" class="nav" part="nav" tabindex=${i(f)} aria-label=${u} @click=${() => this.page(1)}><bk-icon name="chevron-right"></bk-icon></button>` : m}
      </div>
      <div role="grid" part="grid" class=${a === "days" && this.weekNumbers ? "days weeks" : a} aria-labelledby=${p} aria-multiselectable=${i(this.multiple ? "true" : void 0)} aria-disabled=${i(this.disabled ? "true" : void 0)}
          @click=${this.onGridClick} @keydown=${this.onGridKeydown}>
        ${a === "days" ? this.renderDays(t, r > 1) : a === "months" ? this.renderMonths() : this.renderYears()}
      </div>
    </div>`;
	}
	render() {
		let n = this.view === "days" ? this.monthCount : 1, r = Array.from({ length: n }, (e, t) => T(this.pageStart, t)), i = this.loc, { y: a } = b(this.focusDate), o = this.yearPageStart(a), s = this.view === "months" ? String(a) : this.view === "years" ? `${o} – ${o + 11}` : n > 1 ? i.monthYear.formatRange(S(r[0]), S(r[n - 1])) : i.monthYear.format(S(r[0]));
		this.marks = /* @__PURE__ */ new Map();
		let c = r.map((e, t) => this.renderPage(e, t, n)), l = this.slide;
		return e`<div class="layout">
        <div class="presets" part="presets" ?hidden=${!this.slots.has("presets")} @click=${this.onPresetClick}><slot name="presets"></slot></div>
        <div>
          <div class="pages ${l ? `slide-${l}` : ""}" @pointerover=${this.onPointerOver} @pointerleave=${this.onPointerLeave}
              @pointerdown=${this.onSwipeStart} @pointerup=${this.onSwipeEnd} @pointercancel=${this.onSwipeEnd}
              @animationend=${(e) => e.target === e.currentTarget && (this.slide = "")}>
            ${c}
          </div>
          ${this.legend && this.view === "days" && this.marks.size ? e`<ul class="legend" part="legend" aria-label=${this.tr("calendarLegend")}>${[...this.marks.values()].map((t) => e`<li><span class="mark ${t.tone}" part="mark" aria-hidden="true"></span>${t.label}</li>`)}</ul>` : t}
        </div>
      </div>
      <div class="sr-only" aria-live="polite">${s}</div>
      <div class="sr-only" aria-live="polite">${this.announcement}</div>`;
	}
};
a("bk-calendar", z);
export { z as BkCalendar, w as addDays, T as addMonths, L as dateLocaleData, b as dateParts, y as daysIn, P as firstDayOf, C as fromUtc, D as isoWeek, _ as toIso, F as todayIso, S as utc, x as validIso, M as validMonth, N as validWeek, j as weekStartOf, O as weekValue };
