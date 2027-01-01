import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Q as t, R as n, Y as r, _ as i, c as a, ct as o, it as s, t as c, tt as l, z as u } from "./chunks/base-BmP-RTiA.js";
import { J as d, st as f, t as p } from "./chunks/common-CB91Ehn2.js";
import { _, g, r as h } from "./chunks/state-C5jUTwtS.js";
import { i as m } from "./chunks/drag-DfZO4OpH.js";
import { a as v, i as y, n as b, r as x, t as S } from "./chunks/event-move-CPcd2FDY.js";
import { a as C, n as w, r as T, t as E } from "./chunks/event-time-BXL8iY4C.js";
import { addDays as D, addMonths as O, dateLocaleData as k, dateParts as A, daysIn as j, utc as M, validIso as N } from "./bk-calendar.js";
import "./bk-calendar-event.js";
import "./chunks/icons-shared-CPoecUeC.js";
// dist/i18n/parts/en/components/bk-calendar-month.js
a("en", "components/bk-calendar-month", {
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
});
// dist/components/bk-calendar-month.js
var P = /* @__PURE__ */ new Map();
function F(e, t, n) {
	let r = `${e}|${t}`, i = P.get(r);
	return i || P.set(r, i = new Intl.DateTimeFormat(e, {
		...n,
		timeZone: "UTC"
	})), i;
}
function I(e) {
	let t = [...e].sort((e, t) => e.from - t.from || t.to - t.from - (e.to - e.from) || Number(t.ev.allDay) - Number(e.ev.allDay) || e.ev.s - t.ev.s), n = [];
	return t.map((e) => {
		let t = n.findIndex((t) => t < e.from);
		return t < 0 && (t = n.length), n[t] = e.to, {
			...e,
			lane: t
		};
	});
}
var L = class extends r {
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
	observer = t(() => this.childEvents = this.readEvents());
	i18n = new c(this);
	pressed;
	dragger = new S({
		dragStart: (e, t) => this.dragStart(e, t),
		dragMove: (e, t) => this.dragMove(e, t),
		dragEnd: (e) => this.finishMove(e)
	}, () => m(this));
	constructor() {
		super(), this.maxEvents = 3, this.movable = !1, this.uncontrolled = !1, this.childEvents = [], this.focusDay = "", this.moreDay = "", this.tick = Date.now();
	}
	get today() {
		return C(this.tick, this.timeZone).date;
	}
	get value() {
		return this._value || this.today;
	}
	set value(e) {
		let t = this._value;
		this._value = N(e) ?? "", this.focusDay = "", this.sel = void 0, this.anchor = "", this.requestUpdate("value", t);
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
		i,
		u,
		n,
		o`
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
		return k(this.locale || this.i18n.locale);
	}
	get weekStart() {
		let e = this.firstDay;
		return typeof e == "number" && e >= 0 && e <= 7 ? e % 7 : this.loc.firstDay;
	}
	get rows() {
		return Math.max(1, Math.min(10, Math.floor(this.maxEvents) || 3));
	}
	get dayList() {
		let { y: e, m: t } = A(this.value), n = `${this.value.slice(0, 7)}-01`, r = (M(n).getUTCDay() - this.weekStart + 7) % 7, i = Math.ceil((r + j(e, t)) / 7), a = D(n, -r);
		return Array.from({ length: i * 7 }, (e, t) => D(a, t));
	}
	get tabDay() {
		return this.focusDay || this.value;
	}
	get events() {
		let e = [];
		for (let [t, n] of this.childEvents.entries()) {
			let r = N(n.start), i = N(n.end), a = !!r, o = r ? E(r) * 1440 : w(n.start, this.timeZone), s = a ? (i ? E(i) + 1 : o / 1440 + 1) * 1440 : w(n.end, this.timeZone);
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
			let a = E(e[i * 7]), o = t.filter((e) => e.first <= a + 6 && e.last >= a), s = I(o.map((e) => ({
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
		return e.allDay ? "" : F(this.loc.locale, "time", {
			hour: "numeric",
			minute: "2-digit"
		}).format(e.s * 6e4);
	}
	timeText(e) {
		if (e.allDay) return this.i18n.t("allDay");
		let t = this.loc.locale;
		return e.first === e.last ? F(t, "time", {
			hour: "numeric",
			minute: "2-digit"
		}).formatRange(e.s * 6e4, e.e * 6e4) : F(t, "span", {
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
		let i = F(r.locale, "when", {
			dateStyle: "long",
			timeStyle: "short"
		}).formatRange(e.s * 6e4, e.e * 6e4);
		return n ? e.first === e.last ? `${e.title} ${this.timeText(e)}, ${r.full.format(e.s * 6e4)}` : `${e.title} ${this.timeText(e)}` : t ? `${t} ${e.title}, ${i}` : `${e.title}, ${i}`;
	}
	show(e) {
		this.value = e, g(this, "change");
	}
	move(e) {
		this.show(O(this.tabDay, e));
	}
	goToday() {
		this.show(C(Date.now(), this.timeZone).date);
	}
	focus(e) {
		this.renderRoot?.querySelector(".day[tabindex=\"0\"]")?.focus(e);
	}
	updated(e) {
		super.updated(e), this.focusPending && (this.focusPending = !1, this.focus()), this.popupPending && (this.popupPending = !1, this.openPopup());
	}
	choose(e, t) {
		let [n, r] = e <= t ? [e, t] : [t, e];
		_(this, "select", {
			start: `${n}T00:00`,
			end: `${D(r, 1)}T00:00`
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
		let n = t.dataset.day, r = this.matches(":dir(rtl)") ? -1 : 1, i = (M(n).getUTCDay() - this.weekStart + 7) % 7, { y: a, m: o } = A(this.value), s;
		switch (e.key) {
			case "ArrowLeft":
				s = D(n, -r);
				break;
			case "ArrowRight":
				s = D(n, r);
				break;
			case "ArrowUp":
				s = D(n, -7);
				break;
			case "ArrowDown":
				s = D(n, 7);
				break;
			case "Home":
				s = e.ctrlKey ? `${this.value.slice(0, 7)}-01` : D(n, -i);
				break;
			case "End":
				s = e.ctrlKey ? `${this.value.slice(0, 7)}-${j(a, o)}` : D(n, 6 - i);
				break;
			case "PageUp":
			case "PageDown": {
				e.preventDefault();
				let t = O(n, (e.key === "PageDown" ? 1 : -1) * (e.shiftKey ? 12 : 1));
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
		e.event.disabled || (this.moreDay && this.popup?.hidePopover(), _(this, "select", {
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
		return n ? E(n.dataset.day) : NaN;
	}
	clampDays(e, t) {
		let n = this.dayList;
		return Math.max(E(n[0]) - e.last, Math.min(E(n[n.length - 1]) - e.first, t));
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
		return e.allDay ? e.first === e.last ? t.full.format(e.s * 6e4) : t.long.formatRange(e.s * 6e4, e.last * 864e5) : F(t.locale, "when", {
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
		if (t || !this.movable || !y(e)) return;
		let n = this.eventOf(e.target);
		n && this.canMove(n.event) && (e.preventDefault(), this.moving = {
			ev: n,
			days: 0,
			mode: "keys",
			grab: n.first
		}, h(this.i18n.t("calendarMovePickedUp", { item: n.title }), { source: this }));
	}
	keyStep(e, t) {
		if (e.key === "Tab" || (e.preventDefault(), e.stopPropagation(), e.key === "Escape")) {
			this.finishMove(!1);
			return;
		}
		if (x(e)) {
			e.key === " " && e.target?.addEventListener("keyup", (e) => e.preventDefault(), { once: !0 }), this.finishMove(!0);
			return;
		}
		let n = b(e, this.matches(":dir(rtl)"));
		if (!n) return;
		let r = this.clampDays(t.ev, t.days + n.x + 7 * n.y);
		r !== t.days && (this.moving = {
			...t,
			days: r
		}, h(this.i18n.t("calendarMoveTarget", {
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
			i && h(this.i18n.t("calendarMoveCancelled", { item: n.title }), { source: this });
		};
		if (!e || !t.days) {
			a();
			return;
		}
		let o = t.days * 1440, s = this.timeZone, c = {
			event: r,
			start: T(r.start, o, s),
			end: T(r.end, o, s),
			oldStart: r.start,
			oldEnd: r.end
		}, l = !!this.shadowRoot?.activeElement?.matches(".event");
		_(this, "move", c, !0) ? (h(this.i18n.t("calendarMoved", {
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
		e && t && (this.stopAnchor?.(), this.stopAnchor = d(e, t, { placement: "bottom-start" }), e.querySelector(".item")?.focus());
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
	renderItems(e) {
		return e.length ? s`<ul class="items">${e.map((e) => s`<li>
      <button type="button" part="event" class="item tone ${e.event.tone}" aria-disabled=${f(e.event.disabled ? "true" : void 0)}
          aria-label=${this.eventLabel(e, "", !0)} @click=${() => this.onEventClick(e)}>
        <span class="dot" aria-hidden="true"></span><span class="item-title">${e.title}</span> <span class="item-time">${this.timeText(e)}</span>
      </button></li>`)}</ul>` : s`<p class="empty">${this.i18n.t("noEvents")}</p>`;
	}
	renderBars(e, t) {
		let n = [], r = this.moving?.ev.event, i = this.movable ? this.i18n.t("calendarMonthMoveInstructions", { keys: v(this.i18n.locale) }) : "";
		for (let a = 0; a < e.length; a++) {
			let { shown: o, more: c } = e[a], u = [...o].sort((e, t) => e.from - t.from || e.lane - t.lane);
			for (let e = 0; e < 7; e++) {
				for (let t of u.filter((t) => t.from === e)) {
					let e = t.ev, o = !t.before && e.first === e.last ? this.startTime(e) : "", c = this.canMove(e.event);
					n.push(s`<button type="button" part="event" data-event=${e.index}
              class="event tone ${e.event.tone}${t.before ? " before" : ""}${t.after ? " after" : ""}${c ? " movable" : ""}${e.event === r ? " dragging" : ""}"
              aria-disabled=${f(e.event.disabled ? "true" : void 0)} aria-label=${this.eventLabel(e, o)}
              aria-description=${f(c ? i : void 0)} @click=${() => this.onEventClick(e)}
              style=${p({
						gridRow: String(a + 1),
						gridColumn: `${t.from + 1} / span ${t.to - t.from + 1}`,
						"--_bk-calendar-month-lane": String(t.lane)
					})}>
            ${o ? s`<span class="event-time" aria-hidden="true">${o}</span> ` : l}<span class="event-title" aria-hidden="true">${e.title}</span>
          </button>`);
				}
				if (c[e] > 0) {
					let r = t[a * 7 + e];
					n.push(s`<button type="button" part="more" class="more" data-day=${r} aria-haspopup="dialog" aria-controls="popup"
              aria-expanded=${this.moreDay === r ? "true" : "false"} aria-label=${this.i18n.t("eventsMoreLabel", {
						count: c[e],
						date: this.loc.full.format(M(r))
					})}
              @click=${() => this.onMoreClick(r)}
              style=${p({
						gridRow: String(a + 1),
						gridColumn: String(e + 1),
						"--_bk-calendar-month-lane": String(this.rows - 1)
					})}>
            ${this.i18n.t("eventsMore", { count: c[e] })}</button>`);
				}
			}
		}
		return s`<div class="events" @pointerdown=${this.onBarPointerDown} @keydown=${this.onBarKeydown} @focusout=${this.onBarFocusOut}>${n}</div>`;
	}
	renderPreview(e, t) {
		let n = this.moving;
		if (!n) return l;
		let r = this.shifted(n.ev, n.days), i = this.layout(e, t.map((e) => e.event === n.ev.event ? r : e)), a = this.rows - 1;
		return s`<div class="events previews" aria-hidden="true">${i.flatMap(({ all: e }, t) => e.filter((e) => e.ev === r).map((e) => {
			let n = !e.before && r.first === r.last ? this.startTime(r) : "";
			return s`<div part="preview" class="event preview tone ${r.event.tone}${e.before ? " before" : ""}${e.after ? " after" : ""}"
          style=${p({
				gridRow: String(t + 1),
				gridColumn: `${e.from + 1} / span ${e.to - e.from + 1}`,
				"--_bk-calendar-month-lane": String(Math.min(e.lane, a))
			})}>
        ${n ? s`<span class="event-time">${n}</span> ` : l}<span class="event-title">${r.title}</span>
      </div>`;
		}))}</div>`;
	}
	render() {
		let e = this.loc, t = this.dayList, n = this.today, r = this.value.slice(0, 7), i = t.includes(this.tabDay) ? this.tabDay : this.value, a = this.sel, o = this.events, c = this.layout(t, o), u = (e) => c[Math.floor(t.indexOf(e) / 7)]?.perDay[t.indexOf(e) % 7] ?? [], d = e.monthYear.format(M(`${r}-01`)), _ = t.length / 7, g = this.moreDay;
		return s`<div class="root${this.moving?.mode === "pointer" ? " dragging" : ""}" style=${p({
			"--_bk-calendar-month-rows": String(this.rows),
			"--_bk-calendar-month-weeks": String(_)
		})}>
      <div class="header" part="header">
        <h2 class="title" part="title" id="title" aria-live="polite">${d}</h2>
        <bk-button part="nav" class="nav-flip" variant="ghost" icon="chevron-left" label=${this.i18n.t("previousMonth")} @click=${() => this.move(-1)}></bk-button>
        <bk-button part="nav" variant="ghost" @click=${this.goToday}>${this.i18n.t("today")}</bk-button>
        <bk-button part="nav" class="nav-flip" variant="ghost" icon="chevron-right" label=${this.i18n.t("nextMonth")} @click=${() => this.move(1)}></bk-button>
      </div>
      <div class="frame">
        <div class="grid" part="grid" role="grid" aria-labelledby="title" aria-multiselectable="true"
            @keydown=${this.onKeydown} @click=${this.onClick} @focusin=${this.onDayFocus}
            @pointerdown=${this.onPointerDown} @pointerover=${this.onPointerOver} @pointerup=${this.onPointerUp} @pointercancel=${() => this.drag = void 0}>
          <div class="row" role="row">
            ${t.slice(0, 7).map((t) => s`<span class="head" part="weekday" role="columnheader">
              <span aria-hidden="true">${e.weekdayShort.format(M(t)).replace(/\.$/, "")}</span><span class="sr-only">${e.weekdayLong.format(M(t))}</span>
            </span>`)}
          </div>
          <div role="rowgroup">
            ${Array.from({ length: _ }, (o, u) => s`<div class="row" role="row">
              ${t.slice(u * 7, u * 7 + 7).map((t, o) => {
			let d = c[u].perDay[o], p = d.length, _ = !!a && t >= a.from && t <= a.to, g = `${e.full.format(M(t))}${p ? `, ${this.i18n.t("eventCount", { count: p })}` : ""}`;
			return s`<div class="day${t.slice(0, 7) === r ? "" : " muted"}" part="day" role="gridcell" data-day=${t}
                    tabindex=${t === i ? "0" : "-1"} aria-selected=${_ ? "true" : "false"} aria-current=${f(t === n ? "date" : void 0)}
                    aria-label=${g}>
                  <span class="num" part="number" aria-hidden="true">${e.num.format(+t.slice(8))}</span>
                  ${p ? s`<span class="dots" aria-hidden="true">${d.slice(0, 3).map((e) => s`<span class="dot tone ${e.event.tone}"></span>`)}</span>` : l}
                </div>`;
		})}
            </div>`)}
          </div>
        </div>
        ${this.renderBars(c, t)}
        ${this.renderPreview(t, o)}
      </div>
      <section class="agenda" part="agenda" aria-labelledby="agenda-title">
        <h3 class="list-title" id="agenda-title">${e.full.format(M(i))}</h3>
        ${this.renderItems(u(i))}
      </section>
      <div popover="auto" part="popup" id="popup" role="dialog" aria-labelledby="popup-title" @beforetoggle=${this.onPopupBeforeToggle} @toggle=${this.onPopupToggle}>
        ${g ? s`<h3 class="list-title" id="popup-title">${e.full.format(M(g))}</h3>${this.renderItems(u(g))}` : l}
      </div>
    </div>
    <slot></slot>`;
	}
};
e("bk-calendar-month", L);
export { L as BkCalendarMonth };
