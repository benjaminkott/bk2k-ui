import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-DZe6--6p.js";
import "./chunks/shortcuts-LAr51PqT.js";
import "./chunks/slots-vm7512S3.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-Dh8JGv_L.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as a } from "./chunks/style-map-BYZZXTL2.js";
import { c as o, l as s, t as c } from "./chunks/i18n-CdtuYB5A.js";
import { a as l, t as u } from "./chunks/define-Dq2bu-mJ.js";
import { n as d, t as f } from "./chunks/events-CslF_ewR.js";
import { o as p, t as m } from "./chunks/anchor-C2IuVVOp.js";
import { C, S, t as _ } from "./chunks/styles-BzahBZEO.js";
import { t as v } from "./chunks/announcer-ChnNRclB.js";
import { i as y } from "./chunks/drag-DfZO4OpH.js";
import { a as b, i as x, n as g, r as h, t as w } from "./chunks/event-move-B9WeBL0b.js";
import { a as T, n as E, r as D, t as O } from "./chunks/event-time-BXL8iY4C.js";
import { addDays as k, addMonths as A, dateLocaleData as j, dateParts as M, daysIn as N, utc as P, validIso as F } from "./bk-calendar.js";
import "./bk-button.js";
import "./bk-calendar-event.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/grid-C88MnI00.js";
// dist/i18n/parts/load/components/bk-calendar-month.js
s("en", "components/bk-calendar-month", {
	allDay: "All day",
	calendarMonthMoveInstructions: "To move the event, press {keys}. Choose the day with the arrow keys and press Enter.",
	calendarMoveCancelled: "Move cancelled. {item} stays at its time.",
	calendarMovePickedUp: "{item} picked up. Choose the new time with the arrow keys.",
	calendarMoveTarget: "{item}, {when}.",
	calendarMoved: "{item} moved to {when}.",
	dialog: "Dialog",
	eventCount: {
		one: "{count} event",
		other: "{count} events"
	},
	eventsMore: {
		one: "+{count} more",
		other: "+{count} more"
	},
	eventsMoreLabel: {
		one: "Show {count} more event, {date}",
		other: "Show {count} more events, {date}"
	},
	more: "More",
	nextMonth: "Next month",
	noEvents: "No events",
	previousMonth: "Previous month",
	today: "Today"
}), o("components/bk-calendar-month", { de: () => import("./chunks/bk-calendar-month-BcQLRgah.js") });
// dist/components/bk-calendar-month.js
var I = /* @__PURE__ */ new Map();
function L(e, t, n) {
	let r = `${e}|${t}`, i = I.get(r);
	return i || I.set(r, i = new Intl.DateTimeFormat(e, {
		...n,
		timeZone: "UTC"
	})), i;
}
function R(e) {
	let t = [...e].sort((e, t) => e.from - t.from || t.to - t.from - (e.to - e.from) || Number(t.ev.allDay) - Number(e.ev.allDay) || e.ev.s - t.ev.s), n = [];
	return t.map((e) => {
		let t = n.findIndex((t) => t < e.from);
		return t < 0 && (t = n.length), n[t] = e.to, {
			...e,
			lane: t
		};
	});
}
var z = class extends n {
	static properties = {
		value: { noAccessor: !0 },
		maxEvents: {
			type: Number,
			attribute: "max-events"
		},
		firstDay: {
			type: Number,
			attribute: "first-day"
		},
		locale: {},
		timeZone: { attribute: "time-zone" },
		movable: {
			type: Boolean,
			reflect: !0
		},
		uncontrolled: {
			type: Boolean,
			reflect: !0
		},
		childEvents: { state: !0 },
		moving: { state: !0 },
		focusDay: { state: !0 },
		sel: { state: !0 },
		moreDay: { state: !0 },
		tick: { state: !0 }
	};
	_value = "";
	anchor = "";
	drag;
	suppressClick = !1;
	tabBeforePress = "";
	focusPending = !1;
	popupPending = !1;
	returnFocus = !1;
	stopAnchor;
	timer;
	observer = l(() => this.childEvents = this.readEvents());
	i18n = new c(this);
	pressed;
	dragger = new w({
		dragStart: (e, t) => this.dragStart(e, t),
		dragMove: (e, t) => this.dragMove(e, t),
		dragEnd: (e) => this.finishMove(e)
	}, () => y(this));
	constructor() {
		super(), this.maxEvents = 3, this.movable = !1, this.uncontrolled = !1, this.childEvents = [], this.focusDay = "", this.moreDay = "", this.tick = Date.now();
	}
	get today() {
		return T(this.tick, this.timeZone).date;
	}
	get value() {
		return this._value || this.today;
	}
	set value(e) {
		let t = this._value;
		this._value = F(e) ?? "", this.focusDay = "", this.sel = void 0, this.anchor = "", this.requestUpdate("value", t);
	}
	readEvents() {
		return [...this.children].filter((e) => e.localName === "bk-calendar-event");
	}
	connectedCallback() {
		super.connectedCallback(), this.childEvents = this.readEvents(), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			characterData: !0
		}), this.timer = setInterval(() => this.tick = Date.now(), 6e4);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect(), clearInterval(this.timer), this.stopAnchor?.(), this.stopAnchor = void 0, this.dragger.cancel(), this.moving = void 0;
	}
	static styles = [
		_,
		C,
		S,
		r`
    :host {
      display: block; color: var(--bk-text); font-size: var(--bk-type-body);
      --_bk-calendar-month-head-h: var(--bk-calendar-month-head-height, var(--bk-control-sm));
      --_bk-calendar-month-num: var(--bk-calendar-month-number-size, var(--bk-control-sm));
      --_bk-calendar-month-pad: var(--bk-calendar-month-day-padding, var(--bk-space-1));
      --_bk-calendar-month-bar: var(--bk-calendar-month-event-height, var(--bk-target-min));
      --_bk-calendar-month-gap: var(--bk-calendar-month-event-gap, var(--bk-space-0));
      --_bk-calendar-month-inset: var(--bk-calendar-month-event-inset, var(--bk-space-1));
      --_bk-calendar-month-line: var(--bk-calendar-month-line, var(--bk-line));
    }
    slot { display: none; }
    .root {
      container-type: inline-size;
      /* The height of a day: the number, then the rows of bars. The root sets the number of rows (max-events), so the sum is here. */
      --_bk-calendar-month-day-h: calc(2 * var(--_bk-calendar-month-pad) + var(--_bk-calendar-month-num)
        + var(--_bk-calendar-month-rows, 3) * (var(--_bk-calendar-month-bar) + var(--_bk-calendar-month-gap)) + var(--_bk-calendar-month-gap));
    }
    .header { display: flex; align-items: center; gap: var(--bk-space-1); margin-block-end: var(--bk-space-2); }
    .title { flex: 1; margin: 0; font: inherit; font-size: var(--bk-calendar-month-title-size, var(--bk-text-md)); font-weight: var(--bk-weight-semibold); }
    :host(:dir(rtl)) .nav-flip { scale: -1 1; }
    .frame { position: relative; }
    .grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
    .row, [role="rowgroup"] { display: contents; }
    .head {
      box-sizing: border-box; block-size: var(--_bk-calendar-month-head-h); display: grid; place-items: center;
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium); color: var(--bk-calendar-month-weekday-color, var(--bk-text-muted));
      text-transform: capitalize;
    }
    .day {
      position: relative; box-sizing: border-box; block-size: var(--_bk-calendar-month-day-h); min-inline-size: 0; padding: var(--_bk-calendar-month-pad);
      border-block-start: var(--bk-border-width) solid var(--_bk-calendar-month-line); cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
    }
    .row > .day + .day { border-inline-start: var(--bk-border-width) solid var(--_bk-calendar-month-line); }
    @media (hover: hover) { .day:hover { background: var(--bk-hover); } }
    .day:active { background: var(--bk-pressed); }
    .day[aria-selected="true"] { background: var(--bk-calendar-month-selected-bg, var(--bk-selected)); }
    .day:focus { outline: none; }
    .day:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .num {
      display: inline-grid; place-items: center; min-inline-size: var(--_bk-calendar-month-num); block-size: var(--_bk-calendar-month-num);
      padding-inline: var(--bk-space-1); border-radius: var(--bk-radius-full); font-size: var(--bk-text-sm); font-weight: var(--bk-weight-medium);
      font-variant-numeric: tabular-nums; line-height: var(--bk-line-height-tight);
    }
    .day.muted .num { color: var(--bk-calendar-month-muted-fg, var(--bk-text-muted)); font-weight: var(--bk-weight-regular); }
    .day[aria-current="date"] .num {
      background: var(--bk-calendar-month-today-bg, var(--bk-accent-solid)); color: var(--bk-calendar-month-today-fg, var(--bk-on-accent)); font-weight: var(--bk-weight-semibold);
    }
    .dots { display: none; gap: var(--bk-space-0); justify-content: center; padding-block-start: var(--bk-space-0); }
    .dot {
      flex: none; inline-size: var(--bk-calendar-month-dot-size, var(--bk-space-1-5)); block-size: var(--bk-calendar-month-dot-size, var(--bk-space-1-5));
      border-radius: var(--bk-radius-full); background: var(--_bk-calendar-month-tone-line);
    }

    /* The bars: a layer over the weeks with the same rows and columns (week view: the same idea). */
    .events {
      position: absolute; inset-inline: 0; inset-block-start: var(--_bk-calendar-month-head-h); display: grid; pointer-events: none;
      grid-template-columns: repeat(7, minmax(0, 1fr)); grid-template-rows: repeat(var(--_bk-calendar-month-weeks), var(--_bk-calendar-month-day-h));
    }
    .event, .more {
      position: relative; align-self: start; box-sizing: border-box; block-size: var(--_bk-calendar-month-bar); min-inline-size: 0; pointer-events: auto;
      margin-block-start: calc(var(--_bk-calendar-month-pad) + var(--_bk-calendar-month-num) + var(--_bk-calendar-month-gap)
        + var(--_bk-calendar-month-lane, 0) * (var(--_bk-calendar-month-bar) + var(--_bk-calendar-month-gap)));
      margin-inline: var(--_bk-calendar-month-inset);
      font: inherit; font-size: var(--bk-calendar-event-font-size, var(--bk-text-xs)); line-height: var(--bk-line-height-tight); cursor: pointer;
    }
    .event {
      display: flex; align-items: center; gap: var(--bk-space-1); padding: 0 var(--bk-calendar-event-padding, var(--bk-space-1-5)); text-align: start;
      border-radius: var(--bk-calendar-event-radius, var(--bk-radius-sm));
      background: var(--bk-calendar-event-bg, var(--_bk-calendar-month-tone-bg)); color: var(--bk-calendar-event-fg, var(--_bk-calendar-month-tone-fg));
      border: var(--bk-border-width) solid var(--bk-calendar-event-border, var(--_bk-calendar-month-tone-line));
    }
    .event.before { border-start-start-radius: 0; border-end-start-radius: 0; border-inline-start-style: dashed; margin-inline-start: 0; }
    .event.after { border-start-end-radius: 0; border-end-end-radius: 0; border-inline-end-style: dashed; margin-inline-end: 0; }
    .tone {
      --_bk-calendar-month-tone-bg: var(--bk-accent-soft); --_bk-calendar-month-tone-fg: var(--bk-accent-text); --_bk-calendar-month-tone-line: var(--bk-accent-solid);
    }
    .tone.neutral { --_bk-calendar-month-tone-bg: var(--bk-neutral-soft); --_bk-calendar-month-tone-fg: var(--bk-neutral-text); --_bk-calendar-month-tone-line: var(--bk-neutral-solid); }
    .tone.info { --_bk-calendar-month-tone-bg: var(--bk-info-soft); --_bk-calendar-month-tone-fg: var(--bk-info-text); --_bk-calendar-month-tone-line: var(--bk-info-solid); }
    .tone.success { --_bk-calendar-month-tone-bg: var(--bk-success-soft); --_bk-calendar-month-tone-fg: var(--bk-success-text); --_bk-calendar-month-tone-line: var(--bk-success-solid); }
    .tone.warning { --_bk-calendar-month-tone-bg: var(--bk-warning-soft); --_bk-calendar-month-tone-fg: var(--bk-warning-text); --_bk-calendar-month-tone-line: var(--bk-warning-solid); }
    .tone.danger { --_bk-calendar-month-tone-bg: var(--bk-danger-soft); --_bk-calendar-month-tone-fg: var(--bk-danger-text); --_bk-calendar-month-tone-line: var(--bk-danger-solid); }
    .tone.attention { --_bk-calendar-month-tone-bg: var(--bk-attention-soft); --_bk-calendar-month-tone-fg: var(--bk-attention-text); --_bk-calendar-month-tone-line: var(--bk-attention-solid); }
    .event-title { flex: 0 1 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .event-time { flex: none; font-variant-numeric: tabular-nums; }
    .event[aria-disabled="true"], .item[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (hover: hover) { .event:not([aria-disabled="true"]):hover { background: linear-gradient(var(--bk-hover) 0 0) var(--bk-calendar-event-bg, var(--_bk-calendar-month-tone-bg)); } }
    .more {
      display: flex; align-items: center; padding: 0 var(--bk-calendar-event-padding, var(--bk-space-1-5)); border: 0; border-radius: var(--bk-calendar-event-radius, var(--bk-radius-sm));
      background: none; color: var(--bk-text-muted); font-weight: var(--bk-weight-medium); white-space: nowrap; overflow: hidden;
    }
    @media (hover: hover) { .more:hover { background: var(--bk-hover); color: var(--bk-text); } }
    .more:active, .event:not([aria-disabled="true"]):active { background: var(--bk-pressed); }
    .event:focus, .more:focus, .item:focus { outline: none; }
    .event.movable { -webkit-touch-callout: none; touch-action: manipulation; }
    /*
     * The moved event stays in place, dimmed: muted text that keeps 4.5:1 and a dashed frame. No opacity: it takes the
     * text below the contrast minimum. The preview bar has the colours of the event, a dashed frame and a shadow.
     */
    .event.dragging {
      background: none; color: var(--bk-calendar-month-event-dragging-fg, var(--bk-text-muted));
      border-style: dashed; border-color: var(--bk-calendar-month-event-dragging-border, var(--bk-line-strong));
    }
    .previews .event { pointer-events: none; cursor: inherit; }
    .event.preview {
      outline: var(--bk-focus-width) dashed var(--bk-calendar-month-preview-border, var(--bk-accent-solid)); outline-offset: calc(-1 * var(--bk-focus-width));
      box-shadow: var(--bk-calendar-month-preview-shadow, var(--bk-layer-raised-shadow));
    }
    .root.dragging, .root.dragging .event { cursor: grabbing; }
    .event:focus-visible, .more:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); z-index: 1; }

    /* The events of one day as a list: in the popup and under the grid on a narrow container. */
    .list-title { margin: 0; padding: var(--bk-space-1) var(--bk-space-2); font: inherit; font-size: var(--bk-text-sm); font-weight: var(--bk-weight-semibold); }
    .items { margin: 0; padding: 0; list-style: none; }
    .item {
      display: flex; align-items: center; gap: var(--bk-space-2); inline-size: 100%; min-block-size: var(--bk-target-min); margin: 0;
      padding: var(--bk-row-pad) var(--bk-space-2); border: 0; border-radius: var(--bk-row-radius, var(--bk-radius-sm)); background: none;
      color: inherit; font: inherit; font-size: var(--bk-text-sm); text-align: start; cursor: pointer;
    }
    @media (hover: hover) { .item:not([aria-disabled="true"]):hover { background: var(--bk-hover); } }
    .item:not([aria-disabled="true"]):active { background: var(--bk-pressed); }
    .item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .item .dot { flex: none; }
    .item-title { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .item-time { flex: none; color: var(--bk-text-muted); font-size: var(--bk-text-xs); font-variant-numeric: tabular-nums; }
    .empty { margin: 0; padding: var(--bk-row-pad) var(--bk-space-2); color: var(--bk-text-muted); font-size: var(--bk-text-sm); }
    [popover] {
      --_bk-popup-bg: var(--bk-calendar-month-popup-bg); --_bk-popup-border: var(--bk-calendar-month-popup-border);
      --_bk-popup-radius: var(--bk-calendar-month-popup-radius); --_bk-popup-shadow: var(--bk-calendar-month-popup-shadow);
      --_bk-popup-padding: var(--bk-calendar-month-popup-padding, var(--bk-space-2));
      inline-size: max-content; min-inline-size: var(--bk-popup-width-sm); max-inline-size: var(--bk-popup-width-md); font-size: var(--bk-type-body);
    }
    .agenda { display: none; margin-block-start: var(--bk-space-2); border-block-start: var(--bk-border-width) solid var(--_bk-calendar-month-line); padding-block-start: var(--bk-space-1); }

    /* A narrow container: dots in the days and a list of the focused day instead of bars. */
    @container (max-width: 36rem) {
      .day { block-size: var(--bk-calendar-month-compact-height, var(--bk-control-lg)); display: flex; flex-direction: column; align-items: center; }
      .dots { display: flex; }
      .events { display: none; }
      .agenda { display: block; }
    }

    @media (forced-colors: active) {
      .day[aria-selected="true"] { background: Highlight; forced-color-adjust: none; color: HighlightText; }
      .day[aria-current="date"] .num { forced-color-adjust: none; background: CanvasText; color: Canvas; }
      .event { forced-color-adjust: none; border-color: CanvasText; background: Canvas; color: CanvasText; }
      .dot { forced-color-adjust: none; background: CanvasText; }
      .day:focus-visible, .event:focus-visible, .more:focus-visible, .item:focus-visible { outline: 2px solid Highlight; }
      .event.dragging { color: GrayText; border-color: GrayText; }
      .event.preview { outline-color: Highlight; }
    }
  `
	];
	get loc() {
		return j(this.locale || this.i18n.locale);
	}
	get weekStart() {
		let e = this.firstDay;
		return typeof e == "number" && e >= 0 && e <= 7 ? e % 7 : this.loc.firstDay;
	}
	get rows() {
		return Math.max(1, Math.min(10, Math.floor(this.maxEvents) || 3));
	}
	get dayList() {
		let { y: e, m: t } = M(this.value), n = `${this.value.slice(0, 7)}-01`, r = (P(n).getUTCDay() - this.weekStart + 7) % 7, i = Math.ceil((r + N(e, t)) / 7), a = k(n, -r);
		return Array.from({ length: i * 7 }, (e, t) => k(a, t));
	}
	get tabDay() {
		return this.focusDay || this.value;
	}
	get events() {
		let e = [];
		for (let [t, n] of this.childEvents.entries()) {
			let r = F(n.start), i = F(n.end), a = !!r, o = r ? O(r) * 1440 : E(n.start, this.timeZone), s = a ? (i ? O(i) + 1 : o / 1440 + 1) * 1440 : E(n.end, this.timeZone);
			Number.isFinite(o) && (Number.isFinite(s) && s !== o || (s = o + 1), s < o || e.push({
				event: n,
				index: t,
				title: n.textContent?.trim() ?? "",
				s: o,
				e: s,
				first: Math.floor(o / 1440),
				last: Math.floor((s - 1) / 1440),
				allDay: a
			}));
		}
		return e.sort((e, t) => e.first - t.first || Number(t.allDay) - Number(e.allDay) || t.last - t.first - (e.last - e.first) || e.s - t.s);
	}
	layout(e, t) {
		let n = this.rows, r = [];
		for (let i = 0; i < e.length / 7; i++) {
			let a = O(e[i * 7]), o = t.filter((e) => e.first <= a + 6 && e.last >= a), s = R(o.map((e) => ({
				ev: e,
				from: Math.max(0, e.first - a),
				to: Math.min(6, e.last - a),
				before: e.first < a,
				after: e.last > a + 6
			}))), c = [
				0,
				1,
				2,
				3,
				4,
				5,
				6
			].map((e) => s.filter((t) => t.from <= e && t.to >= e).length), l = c.map((e) => e > n ? n - 1 : n), u = s.filter((e) => {
				for (let t = e.from; t <= e.to; t++) if (e.lane >= l[t]) return !1;
				return !0;
			}), d = c.map((e, t) => e - u.filter((e) => e.from <= t && e.to >= t).length), f = [
				0,
				1,
				2,
				3,
				4,
				5,
				6
			].map((e) => o.filter((t) => t.first <= a + e && t.last >= a + e));
			r.push({
				all: s,
				shown: u,
				more: d,
				perDay: f
			});
		}
		return r;
	}
	startTime(e) {
		return e.allDay ? "" : L(this.loc.locale, "time", {
			hour: "numeric",
			minute: "2-digit"
		}).format(e.s * 6e4);
	}
	timeText(e) {
		if (e.allDay) return this.i18n.t("allDay");
		let t = this.loc.locale;
		return e.first === e.last ? L(t, "time", {
			hour: "numeric",
			minute: "2-digit"
		}).formatRange(e.s * 6e4, e.e * 6e4) : L(t, "span", {
			day: "numeric",
			month: "short",
			hour: "numeric",
			minute: "2-digit"
		}).formatRange(e.s * 6e4, e.e * 6e4);
	}
	eventLabel(e, t = "", n = !1) {
		let r = this.loc;
		if (e.allDay) {
			let t = e.first === e.last ? r.full.format(e.s * 6e4) : r.long.formatRange(e.s * 6e4, e.last * 864e5);
			return n ? `${e.title} ${this.i18n.t("allDay")}, ${t}` : `${e.title}, ${t}, ${this.i18n.t("allDay")}`;
		}
		let i = L(r.locale, "when", {
			dateStyle: "long",
			timeStyle: "short"
		}).formatRange(e.s * 6e4, e.e * 6e4);
		return n ? e.first === e.last ? `${e.title} ${this.timeText(e)}, ${r.full.format(e.s * 6e4)}` : `${e.title} ${this.timeText(e)}` : t ? `${t} ${e.title}, ${i}` : `${e.title}, ${i}`;
	}
	show(e) {
		this.value = e, f(this, "change");
	}
	move(e) {
		this.show(A(this.tabDay, e));
	}
	goToday() {
		this.show(T(Date.now(), this.timeZone).date);
	}
	focus(e) {
		this.renderRoot?.querySelector(".day[tabindex=\"0\"]")?.focus(e);
	}
	updated(e) {
		super.updated(e), this.focusPending && (this.focusPending = !1, this.focus()), this.popupPending && (this.popupPending = !1, this.openPopup());
	}
	choose(e, t) {
		let [n, r] = e <= t ? [e, t] : [t, e];
		d(this, "select", {
			start: `${n}T00:00`,
			end: `${k(r, 1)}T00:00`
		}, !0) && (this.sel = {
			from: n,
			to: r
		}), this.anchor = "";
	}
	moveTo(e) {
		if (!this.dayList.includes(e)) {
			let t = this.sel, n = this.anchor;
			this.show(e), this.sel = t, this.anchor = n;
		}
		this.focusDay = e, this.focusPending = !0;
	}
	onKeydown(e) {
		let t = e.target.closest?.(".day");
		if (!t) return;
		let n = t.dataset.day, r = this.matches(":dir(rtl)") ? -1 : 1, i = (P(n).getUTCDay() - this.weekStart + 7) % 7, { y: a, m: o } = M(this.value), s;
		switch (e.key) {
			case "ArrowLeft":
				s = k(n, -r);
				break;
			case "ArrowRight":
				s = k(n, r);
				break;
			case "ArrowUp":
				s = k(n, -7);
				break;
			case "ArrowDown":
				s = k(n, 7);
				break;
			case "Home":
				s = e.ctrlKey ? `${this.value.slice(0, 7)}-01` : k(n, -i);
				break;
			case "End":
				s = e.ctrlKey ? `${this.value.slice(0, 7)}-${N(a, o)}` : k(n, 6 - i);
				break;
			case "PageUp":
			case "PageDown": {
				e.preventDefault();
				let t = A(n, (e.key === "PageDown" ? 1 : -1) * (e.shiftKey ? 12 : 1));
				this.show(t), this.focusDay = t, this.focusPending = !0;
				return;
			}
			case "Escape":
				(this.sel || this.anchor) && (e.preventDefault(), e.stopPropagation(), this.sel = void 0, this.anchor = "");
				return;
			case "Enter":
			case " ":
				e.preventDefault(), this.anchor && this.sel ? this.choose(this.sel.from, this.sel.to) : this.choose(n, n);
				return;
			default: return;
		}
		e.preventDefault(), e.shiftKey && e.key.startsWith("Arrow") ? (this.anchor ||= n, this.sel = this.anchor <= s ? {
			from: this.anchor,
			to: s
		} : {
			from: s,
			to: this.anchor
		}) : this.anchor = "", this.moveTo(s);
	}
	dayOf(e) {
		return e.target.closest?.(".day")?.dataset.day;
	}
	onPointerDown(e) {
		if (this.tabBeforePress = this.tabDay, e.button !== 0 || e.pointerType === "touch") return;
		let t = this.dayOf(e);
		t && (this.drag = {
			day: t,
			moved: !1
		});
	}
	onPointerOver(e) {
		let t = this.drag, n = this.dayOf(e);
		t && n && (n !== t.day && (t.moved = !0), t.moved && (this.sel = t.day <= n ? {
			from: t.day,
			to: n
		} : {
			from: n,
			to: t.day
		}));
	}
	onPointerUp() {
		let e = this.drag;
		this.drag = void 0, e?.moved && this.sel && (this.suppressClick = !0, this.focusDay = e.day === this.sel.from ? this.sel.to : this.sel.from, this.choose(this.sel.from, this.sel.to));
	}
	get compact() {
		let e = this.renderRoot?.querySelector(".agenda");
		return !!e && getComputedStyle(e).display !== "none";
	}
	onClick(e) {
		if (this.suppressClick) {
			this.suppressClick = !1;
			return;
		}
		let t = this.dayOf(e);
		if (!t) return;
		let n = this.tabBeforePress || this.tabDay;
		this.tabBeforePress = "", this.focusDay = t, (!this.compact || n === t || e.shiftKey) && this.choose(e.shiftKey ? n : t, t);
	}
	onDayFocus(e) {
		let t = this.dayOf(e);
		t && t !== this.focusDay && (this.focusDay = t);
	}
	onEventClick(e) {
		e.event.disabled || (this.moreDay && this.popup?.hidePopover(), d(this, "select", {
			start: e.event.start,
			end: e.event.end,
			event: e.event
		}, !0));
	}
	canMove(e) {
		return this.movable && !e.disabled && !e.fixed;
	}
	eventOf(e) {
		let t = e?.closest?.(".event[data-event]");
		return t ? this.events.find((e) => e.index === +t.dataset.event) : void 0;
	}
	dayAt(e, t) {
		let n = this.shadowRoot?.elementsFromPoint(e, t).find((e) => e.matches(".day"));
		return n ? O(n.dataset.day) : NaN;
	}
	clampDays(e, t) {
		let n = this.dayList;
		return Math.max(O(n[0]) - e.last, Math.min(O(n[n.length - 1]) - e.first, t));
	}
	shifted(e, t) {
		return {
			...e,
			s: e.s + t * 1440,
			e: e.e + t * 1440,
			first: e.first + t,
			last: e.last + t
		};
	}
	whenText(e) {
		let t = this.loc;
		return e.allDay ? e.first === e.last ? t.full.format(e.s * 6e4) : t.long.formatRange(e.s * 6e4, e.last * 864e5) : L(t.locale, "when", {
			dateStyle: "long",
			timeStyle: "short"
		}).formatRange(e.s * 6e4, e.e * 6e4);
	}
	onBarPointerDown(e) {
		if (!this.movable || this.moving || this.dragger.busy) return;
		let t = this.eventOf(e.target);
		t && this.canMove(t.event) && (this.pressed = t, this.dragger.press(e));
	}
	dragStart(e, t) {
		let n = this.pressed;
		if (!n) return;
		let r = this.dayAt(e, t);
		this.moving = {
			ev: n,
			days: 0,
			mode: "pointer",
			grab: Number.isFinite(r) ? r : n.first
		};
	}
	dragMove(e, t) {
		let n = this.moving, r = this.dayAt(e, t);
		if (n?.mode !== "pointer" || !Number.isFinite(r)) return;
		let i = this.clampDays(n.ev, r - n.grab);
		i !== n.days && (this.moving = {
			...n,
			days: i
		});
	}
	onBarKeydown(e) {
		let t = this.moving;
		if (t?.mode === "keys") {
			this.keyStep(e, t);
			return;
		}
		if (t || !this.movable || !x(e)) return;
		let n = this.eventOf(e.target);
		n && this.canMove(n.event) && (e.preventDefault(), this.moving = {
			ev: n,
			days: 0,
			mode: "keys",
			grab: n.first
		}, v(this.i18n.t("calendarMovePickedUp", { item: n.title }), { source: this }));
	}
	keyStep(e, t) {
		if (e.key === "Tab" || (e.preventDefault(), e.stopPropagation(), e.key === "Escape")) {
			this.finishMove(!1);
			return;
		}
		if (h(e)) {
			e.key === " " && e.target?.addEventListener("keyup", (e) => e.preventDefault(), { once: !0 }), this.finishMove(!0);
			return;
		}
		let n = g(e, this.matches(":dir(rtl)"));
		if (!n) return;
		let r = this.clampDays(t.ev, t.days + n.x + 7 * n.y);
		r !== t.days && (this.moving = {
			...t,
			days: r
		}, v(this.i18n.t("calendarMoveTarget", {
			item: t.ev.title,
			when: this.whenText(this.shifted(t.ev, r))
		}), { source: this }));
	}
	onBarFocusOut() {
		this.moving?.mode === "keys" && this.finishMove(!1);
	}
	finishMove(e) {
		let t = this.moving;
		if (this.pressed = void 0, !t) return;
		this.moving = void 0;
		let { ev: n } = t, r = n.event, i = t.mode === "keys", a = () => {
			i && v(this.i18n.t("calendarMoveCancelled", { item: n.title }), { source: this });
		};
		if (!e || !t.days) {
			a();
			return;
		}
		let o = t.days * 1440, s = this.timeZone, c = {
			event: r,
			start: D(r.start, o, s),
			end: D(r.end, o, s),
			oldStart: r.start,
			oldEnd: r.end
		}, l = !!this.shadowRoot?.activeElement?.matches(".event");
		d(this, "move", c, !0) ? (v(this.i18n.t("calendarMoved", {
			item: n.title,
			when: this.whenText(this.shifted(n, t.days))
		}), { source: this }), this.uncontrolled && (r.setAttribute("start", c.start), c.end && r.setAttribute("end", c.end)), (i || l) && requestAnimationFrame(async () => {
			await this.updateComplete;
			let e = this.renderRoot.querySelector(`.event[data-event="${this.childEvents.indexOf(r)}"]`);
			e && this.shadowRoot.activeElement !== e && e.focus(i ? {} : {
				preventScroll: !0,
				focusVisible: !1
			});
		})) : a();
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("movable") && !this.movable && this.moving && (this.dragger.cancel(), this.moving = void 0);
	}
	get popup() {
		return this.renderRoot?.querySelector("[popover]") ?? null;
	}
	onMoreClick(e) {
		this.moreDay === e && this.popup?.matches(":popover-open") ? this.popup.hidePopover() : (this.moreDay = e, this.popupPending = !0);
	}
	openPopup() {
		let e = this.popup, t = this.renderRoot.querySelector(`.more[data-day="${this.moreDay}"]`);
		e && t && (e.matches(":popover-open") || e.showPopover(), this.stopAnchor?.(), this.stopAnchor = m(e, t, {
			placement: "bottom-start",
			offset: p(e)
		}), e.querySelector(".item")?.focus());
	}
	onPopupBeforeToggle(e) {
		e.newState === "closed" && (this.returnFocus = !!this.popup?.matches(":focus-within"));
	}
	onPopupToggle(e) {
		if (e.newState !== "closed") return;
		this.stopAnchor?.(), this.stopAnchor = void 0;
		let t = this.moreDay;
		this.moreDay = "", this.returnFocus && this.renderRoot.querySelector(`.more[data-day="${t}"]`)?.focus(), this.returnFocus = !1;
	}
	renderItems(t) {
		return t.length ? e`<ul class="items">${t.map((t) => e`<li>
      <button type="button" part="event" class="item tone ${t.event.tone}" aria-disabled=${i(t.event.disabled ? "true" : void 0)}
          aria-label=${this.eventLabel(t, "", !0)} @click=${() => this.onEventClick(t)}>
        <span class="dot" aria-hidden="true"></span><span class="item-title">${t.title}</span> <span class="item-time">${this.timeText(t)}</span>
      </button></li>`)}</ul>` : e`<p class="empty">${this.i18n.t("noEvents")}</p>`;
	}
	renderBars(n, r) {
		let o = [], s = this.moving?.ev.event, c = this.movable ? this.i18n.t("calendarMonthMoveInstructions", { keys: b(this.i18n.locale) }) : "";
		for (let l = 0; l < n.length; l++) {
			let { shown: u, more: d } = n[l], f = [...u].sort((e, t) => e.from - t.from || e.lane - t.lane);
			for (let n = 0; n < 7; n++) {
				for (let r of f.filter((e) => e.from === n)) {
					let n = r.ev, u = !r.before && n.first === n.last ? this.startTime(n) : "", d = this.canMove(n.event);
					o.push(e`<button type="button" part="event" data-event=${n.index}
              class="event tone ${n.event.tone}${r.before ? " before" : ""}${r.after ? " after" : ""}${d ? " movable" : ""}${n.event === s ? " dragging" : ""}"
              aria-disabled=${i(n.event.disabled ? "true" : void 0)} aria-label=${this.eventLabel(n, u)}
              aria-description=${i(d ? c : void 0)} @click=${() => this.onEventClick(n)}
              style=${a({
						gridRow: String(l + 1),
						gridColumn: `${r.from + 1} / span ${r.to - r.from + 1}`,
						"--_bk-calendar-month-lane": String(r.lane)
					})}>
            ${u ? e`<span class="event-time" aria-hidden="true">${u}</span> ` : t}<span class="event-title" aria-hidden="true">${n.title}</span>
          </button>`);
				}
				if (d[n] > 0) {
					let t = r[l * 7 + n];
					o.push(e`<button type="button" part="more" class="more" data-day=${t} aria-haspopup="dialog" aria-controls="popup"
              aria-expanded=${this.moreDay === t ? "true" : "false"} aria-label=${this.i18n.t("eventsMoreLabel", {
						count: d[n],
						date: this.loc.full.format(P(t))
					})}
              @click=${() => this.onMoreClick(t)}
              style=${a({
						gridRow: String(l + 1),
						gridColumn: String(n + 1),
						"--_bk-calendar-month-lane": String(this.rows - 1)
					})}>
            ${this.i18n.t("eventsMore", { count: d[n] })}</button>`);
				}
			}
		}
		return e`<div class="events" @pointerdown=${this.onBarPointerDown} @keydown=${this.onBarKeydown} @focusout=${this.onBarFocusOut}>${o}</div>`;
	}
	renderPreview(n, r) {
		let i = this.moving;
		if (!i) return t;
		let o = this.shifted(i.ev, i.days), s = this.layout(n, r.map((e) => e.event === i.ev.event ? o : e)), c = this.rows - 1;
		return e`<div class="events previews" aria-hidden="true">${s.flatMap(({ all: n }, r) => n.filter((e) => e.ev === o).map((n) => {
			let i = !n.before && o.first === o.last ? this.startTime(o) : "";
			return e`<div part="preview" class="event preview tone ${o.event.tone}${n.before ? " before" : ""}${n.after ? " after" : ""}"
          style=${a({
				gridRow: String(r + 1),
				gridColumn: `${n.from + 1} / span ${n.to - n.from + 1}`,
				"--_bk-calendar-month-lane": String(Math.min(n.lane, c))
			})}>
        ${i ? e`<span class="event-time">${i}</span> ` : t}<span class="event-title">${o.title}</span>
      </div>`;
		}))}</div>`;
	}
	render() {
		let n = this.loc, r = this.dayList, o = this.today, s = this.value.slice(0, 7), c = r.includes(this.tabDay) ? this.tabDay : this.value, l = this.sel, u = this.events, d = this.layout(r, u), f = (e) => d[Math.floor(r.indexOf(e) / 7)]?.perDay[r.indexOf(e) % 7] ?? [], p = n.monthYear.format(P(`${s}-01`)), m = r.length / 7, C = this.moreDay;
		return e`<div class="root${this.moving?.mode === "pointer" ? " dragging" : ""}" style=${a({
			"--_bk-calendar-month-rows": String(this.rows),
			"--_bk-calendar-month-weeks": String(m)
		})}>
      <div class="header" part="header">
        <h2 class="title" part="title" id="title" aria-live="polite">${p}</h2>
        <bk-button part="nav" class="nav-flip" variant="ghost" icon="chevron-left" label=${this.i18n.t("previousMonth")} @click=${() => this.move(-1)}></bk-button>
        <bk-button part="nav" variant="ghost" @click=${this.goToday}>${this.i18n.t("today")}</bk-button>
        <bk-button part="nav" class="nav-flip" variant="ghost" icon="chevron-right" label=${this.i18n.t("nextMonth")} @click=${() => this.move(1)}></bk-button>
      </div>
      <div class="frame">
        <div class="grid" part="grid" role="grid" aria-labelledby="title" aria-multiselectable="true"
            @keydown=${this.onKeydown} @click=${this.onClick} @focusin=${this.onDayFocus}
            @pointerdown=${this.onPointerDown} @pointerover=${this.onPointerOver} @pointerup=${this.onPointerUp} @pointercancel=${() => this.drag = void 0}>
          <div class="row" role="row">
            ${r.slice(0, 7).map((t) => e`<span class="head" part="weekday" role="columnheader">
              <span aria-hidden="true">${n.weekdayShort.format(P(t)).replace(/\.$/, "")}</span><span class="sr-only">${n.weekdayLong.format(P(t))}</span>
            </span>`)}
          </div>
          <div role="rowgroup">
            ${Array.from({ length: m }, (a, u) => e`<div class="row" role="row">
              ${r.slice(u * 7, u * 7 + 7).map((r, a) => {
			let f = d[u].perDay[a], p = f.length, m = !!l && r >= l.from && r <= l.to, C = `${n.full.format(P(r))}${p ? `, ${this.i18n.t("eventCount", { count: p })}` : ""}`;
			return e`<div class="day${r.slice(0, 7) === s ? "" : " muted"}" part="day" role="gridcell" data-day=${r}
                    tabindex=${r === c ? "0" : "-1"} aria-selected=${m ? "true" : "false"} aria-current=${i(r === o ? "date" : void 0)}
                    aria-label=${C}>
                  <span class="num" part="number" aria-hidden="true">${n.num.format(+r.slice(8))}</span>
                  ${p ? e`<span class="dots" aria-hidden="true">${f.slice(0, 3).map((t) => e`<span class="dot tone ${t.event.tone}"></span>`)}</span>` : t}
                </div>`;
		})}
            </div>`)}
          </div>
        </div>
        ${this.renderBars(d, r)}
        ${this.renderPreview(r, u)}
      </div>
      <section class="agenda" part="agenda" aria-labelledby="agenda-title">
        <h3 class="list-title" id="agenda-title">${n.full.format(P(c))}</h3>
        ${this.renderItems(f(c))}
      </section>
      <div popover="auto" part="popup" id="popup" role="dialog" aria-labelledby="popup-title" @beforetoggle=${this.onPopupBeforeToggle} @toggle=${this.onPopupToggle}>
        ${C ? e`<h3 class="list-title" id="popup-title">${n.full.format(P(C))}</h3>${this.renderItems(f(C))}` : t}
      </div>
    </div>
    <slot></slot>`;
	}
};
u("bk-calendar-month", z);
export { z as BkCalendarMonth };
