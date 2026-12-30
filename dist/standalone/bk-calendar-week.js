import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-Czs52KPS.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as a } from "./chunks/style-map-BYZZXTL2.js";
import { c as o, l as s, t as c } from "./chunks/i18n-CkStqZHT.js";
import { a as l, t as u } from "./chunks/define-Bsyxro1s.js";
import { n as d, t as f } from "./chunks/events-CslF_ewR.js";
import { C, t as m } from "./chunks/styles-BzahBZEO.js";
import { addDays as h, dateLocaleData as g, utc as _, validIso as v } from "./bk-calendar.js";
import { a as y, i as b, n as x, r as S, t as p } from "./chunks/event-time-BXL8iY4C.js";
import { t as w } from "./chunks/announcer-ChnNRclB.js";
import { i as T } from "./chunks/drag-DfZO4OpH.js";
import { a as E, i as D, n as O, r as k, t as A } from "./chunks/event-move-DUQ0MQbE.js";
import "./bk-button.js";
import "./bk-calendar-event.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/grid-C88MnI00.js";
// dist/i18n/parts/load/components/bk-calendar-week.js
s("en", "components/bk-calendar-week", {
	calendarMoveCancelled: "Move cancelled. {item} stays at its time.",
	calendarMovePickedUp: "{item} picked up. Choose the new time with the arrow keys.",
	calendarMoveTarget: "{item}, {when}.",
	calendarMoved: "{item} moved to {when}.",
	calendarWeekMoveInstructions: "To move the event, press {keys}. Choose the time with the arrow keys and press Enter. To change the end, use Shift and the up or down arrow.",
	today: "Today",
	weekNext: "Next week",
	weekPrevious: "Previous week",
	weekView: "Week view"
}), o("components/bk-calendar-week", { de: () => import("./chunks/bk-calendar-week-BawWCdki.js") });
var j = /* @__PURE__ */ new Map(), M = (e, t) => {
	var n;
	return ((n = j.get(e)) || j.set(e, n = new Intl.DateTimeFormat(e, {
		hour: "numeric",
		minute: "2-digit",
		timeZone: "UTC"
	})), n).format(Date.UTC(2e3, 0, 1, 0, t));
}, N = /* @__PURE__ */ new Map();
function P(e, t, n) {
	let r = N.get(e);
	return r || N.set(e, r = new Intl.DateTimeFormat(e, {
		dateStyle: "full",
		timeStyle: "short",
		timeZone: "UTC"
	})), r.formatRange(t * 6e4, n * 6e4);
}
var F = class extends n {
	static properties = {
		value: { noAccessor: !0 },
		days: { type: Number },
		startHour: {
			type: Number,
			attribute: "start-hour"
		},
		endHour: {
			type: Number,
			attribute: "end-hour"
		},
		step: { type: Number },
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
		pos: { state: !0 },
		sel: { state: !0 },
		tick: { state: !0 }
	};
	_value = "";
	anchor = -1;
	drag;
	suppressClick = !1;
	focusPending = !1;
	timer;
	observer = l(() => this.childEvents = this.readEvents());
	i18n = new c(this);
	pressed;
	dragger = new A({
		dragStart: (e, t) => this.dragStart(e, t),
		dragMove: (e, t) => this.dragMove(e, t),
		dragEnd: (e) => this.finishMove(e)
	}, () => {
		let e = this.renderRoot.querySelector(".scroll");
		return e ? [e, ...T(e)] : T(this);
	});
	constructor() {
		super(), this.days = 7, this.movable = !1, this.uncontrolled = !1, this.startHour = 8, this.endHour = 18, this.step = 30, this.childEvents = [], this.tick = Date.now();
	}
	get clock() {
		return y(this.tick, this.timeZone);
	}
	minutes(e) {
		return x(e, this.timeZone);
	}
	get value() {
		return this._value || this.clock.date;
	}
	set value(e) {
		let t = this._value;
		this._value = v(e) ?? "", this.pos = void 0, this.sel = void 0, this.requestUpdate("value", t);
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
		super.disconnectedCallback(), this.observer.disconnect(), clearInterval(this.timer), this.dragger.cancel(), this.moving = void 0;
	}
	static styles = [
		m,
		C,
		r`
    :host {
      display: block; color: var(--bk-text); font-size: var(--bk-type-body);
      /* The heights grow with the text of the user. At the root font size of 16px they are the space steps. */
      --_bk-calendar-week-slot: var(--bk-calendar-week-slot-height, calc(var(--bk-space-8) + 32 * (var(--bk-text-px) - 1px)));
      --_bk-calendar-week-time-w: var(--bk-calendar-week-time-width, var(--bk-space-16));
      --_bk-calendar-week-head-h: var(--bk-calendar-week-head-height, calc(var(--bk-space-12) + 48 * (var(--bk-text-px) - 1px)));
      --_bk-calendar-week-ev-gap: var(--bk-calendar-event-gap, 0px);
      --_bk-calendar-week-day-w: var(--bk-calendar-week-day-width, calc(3 * var(--bk-space-8)));
      --_bk-calendar-week-line: var(--bk-calendar-week-line, var(--bk-line));
    }
    slot { display: none; }
    .header { display: flex; align-items: center; gap: var(--bk-space-1); margin-block-end: var(--bk-space-2); }
    .title { flex: 1; margin: 0; font: inherit; font-size: var(--bk-calendar-week-title-size, var(--bk-text-md)); font-weight: var(--bk-weight-semibold); }
    .scroll { overflow: auto; max-block-size: var(--bk-calendar-week-max-height, none); overscroll-behavior: contain; }
    /* The frame is as wide as the grid at its minimum, so the events layer (inset 0 of the frame) covers the same columns as the grid lines. */
    .frame { position: relative; min-inline-size: calc(var(--_bk-calendar-week-time-w) + var(--_bk-calendar-week-days) * var(--_bk-calendar-week-day-w)); }
    .grid {
      display: grid; grid-template-columns: var(--_bk-calendar-week-time-w) repeat(var(--_bk-calendar-week-days), minmax(var(--_bk-calendar-week-day-w), 1fr));
    }
    .row, [role="rowgroup"] { display: contents; }
    .head-cell {
      position: sticky; inset-block-start: 0; z-index: 2; box-sizing: border-box; block-size: var(--_bk-calendar-week-head-h); display: grid; place-content: center; justify-items: center;
      background: var(--bk-layer-base-bg, var(--bk-surface)); border-block-end: var(--bk-border-width) solid var(--_bk-calendar-week-line);
      font-size: var(--bk-text-sm); font-weight: var(--bk-weight-medium); color: var(--bk-calendar-week-time-color, var(--bk-text-muted));
    }
    .head-cell .num { font-size: var(--bk-text-lg); font-weight: var(--bk-weight-semibold); color: var(--bk-text); font-variant-numeric: tabular-nums; }
    .head-cell[aria-current="date"] .num { color: var(--bk-accent-text); }
    .time {
      box-sizing: border-box; block-size: var(--_bk-calendar-week-slot); padding-inline: var(--bk-space-2); text-align: end; font-size: var(--bk-text-xs);
      color: var(--bk-calendar-week-time-color, var(--bk-text-muted)); font-variant-numeric: tabular-nums;
      border-block-start: var(--bk-border-width) solid transparent; line-height: 1; padding-block-start: var(--bk-space-1);
    }
    .time.hour { border-block-start-color: transparent; }
    .cell {
      box-sizing: border-box; block-size: var(--_bk-calendar-week-slot); cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      border-inline-start: var(--bk-border-width) solid var(--_bk-calendar-week-line); border-block-start: var(--bk-border-width) solid transparent;
    }
    .cell.hour { border-block-start-color: var(--_bk-calendar-week-line); }
    .cell.today { background: var(--bk-calendar-week-today-bg, var(--bk-layer-sunken-bg)); }
    @media (hover: hover) { .cell:hover { background: var(--bk-hover); } }
    .cell:active { background: var(--bk-pressed); }
    .cell[aria-selected="true"] { background: var(--bk-calendar-week-selected-bg, var(--bk-selected)); }
    .cell:focus { outline: none; }
    .cell:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .events {
      position: absolute; inset-inline: var(--_bk-calendar-week-time-w) 0; inset-block: var(--_bk-calendar-week-head-h) 0; display: grid;
      grid-template-columns: repeat(var(--_bk-calendar-week-days), minmax(0, 1fr)); pointer-events: none;
    }
    .lane { position: relative; min-inline-size: 0; }
    .event {
      /* A short event is still a target of --bk-target-min: it can reach into the next slot. */
      position: absolute; box-sizing: border-box; min-block-size: var(--bk-target-min); margin: 0; padding: var(--bk-calendar-event-padding, var(--bk-space-1-5));
      display: flex; flex-direction: column; align-items: flex-start; gap: 0; overflow: hidden; text-align: start; cursor: pointer; pointer-events: auto;
      font: inherit; font-size: var(--bk-calendar-event-font-size, var(--bk-text-xs)); line-height: var(--bk-line-height-tight);
      border-radius: var(--bk-calendar-event-radius, var(--bk-radius-sm));
      background: var(--bk-calendar-event-bg, var(--_bk-calendar-week-ev-bg)); color: var(--bk-calendar-event-fg, var(--_bk-calendar-week-ev-fg));
      border: var(--bk-border-width) solid var(--bk-calendar-event-border, var(--_bk-calendar-week-ev-line));
      --_bk-calendar-week-ev-bg: var(--bk-accent-soft); --_bk-calendar-week-ev-fg: var(--bk-accent-text); --_bk-calendar-week-ev-line: var(--bk-accent-solid);
    }
    .event.neutral { --_bk-calendar-week-ev-bg: var(--bk-neutral-soft); --_bk-calendar-week-ev-fg: var(--bk-neutral-text); --_bk-calendar-week-ev-line: var(--bk-neutral-solid); }
    .event.info { --_bk-calendar-week-ev-bg: var(--bk-info-soft); --_bk-calendar-week-ev-fg: var(--bk-info-text); --_bk-calendar-week-ev-line: var(--bk-info-solid); }
    .event.success { --_bk-calendar-week-ev-bg: var(--bk-success-soft); --_bk-calendar-week-ev-fg: var(--bk-success-text); --_bk-calendar-week-ev-line: var(--bk-success-solid); }
    .event.warning { --_bk-calendar-week-ev-bg: var(--bk-warning-soft); --_bk-calendar-week-ev-fg: var(--bk-warning-text); --_bk-calendar-week-ev-line: var(--bk-warning-solid); }
    .event.danger { --_bk-calendar-week-ev-bg: var(--bk-danger-soft); --_bk-calendar-week-ev-fg: var(--bk-danger-text); --_bk-calendar-week-ev-line: var(--bk-danger-solid); }
    .event.attention { --_bk-calendar-week-ev-bg: var(--bk-attention-soft); --_bk-calendar-week-ev-fg: var(--bk-attention-text); --_bk-calendar-week-ev-line: var(--bk-attention-solid); }
    .event[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (hover: hover) { .event:not([aria-disabled="true"]):hover { background: linear-gradient(var(--bk-hover) 0 0) var(--bk-calendar-event-bg, var(--_bk-calendar-week-ev-bg)); } }
    .event:focus { outline: none; }
    .event:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); z-index: 1; }
    .event.movable { -webkit-touch-callout: none; touch-action: manipulation; }
    .resize { position: absolute; inset-inline: 0; inset-block-end: 0; block-size: var(--bk-calendar-week-resize-height, var(--bk-space-1-5)); cursor: ns-resize; }
    /*
     * The moved event stays in place, dimmed: muted text that keeps 4.5:1 and a dashed frame. No opacity: it takes the
     * text below the contrast minimum. The preview block has the colours of the event, a dashed frame and a shadow.
     */
    .event.dragging {
      background: none; color: var(--bk-calendar-week-event-dragging-fg, var(--bk-text-muted));
      border-style: dashed; border-color: var(--bk-calendar-week-event-dragging-border, var(--bk-line-strong));
    }
    .previews .event { pointer-events: none; cursor: inherit; }
    .event.preview {
      inset-inline: 0;
      outline: var(--bk-focus-width) dashed var(--bk-calendar-week-preview-border, var(--bk-accent-solid)); outline-offset: calc(-1 * var(--bk-focus-width));
      box-shadow: var(--bk-calendar-week-preview-shadow, var(--bk-layer-raised-shadow));
    }
    .frame.dragging, .frame.dragging .event { cursor: grabbing; }
    .frame.resizing, .frame.resizing .event { cursor: ns-resize; }
    .event.short { flex-direction: row; align-items: center; gap: var(--bk-space-1-5); }
    .event.short .event-title { flex: 0 0 auto; }
    .event.short .event-time { flex: 0 1 auto; min-inline-size: 0; }
    .event-title { font-weight: var(--bk-weight-medium); overflow: hidden; text-overflow: ellipsis; max-inline-size: 100%; white-space: nowrap; }
    .event-time { overflow: hidden; text-overflow: ellipsis; max-inline-size: 100%; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .now {
      position: absolute; inset-inline: 0; block-size: 0; border-block-start: var(--bk-border-width) solid var(--bk-calendar-week-now, var(--bk-danger-solid)); pointer-events: none; z-index: 1;
    }
    .now::before {
      content: ""; position: absolute; inset-inline-start: 0; inset-block-start: 0; translate: -50% -50%; inline-size: var(--bk-space-2); block-size: var(--bk-space-2);
      border-radius: 50%; background: var(--bk-calendar-week-now, var(--bk-danger-solid));
    }
    :host(:dir(rtl)) .now::before { translate: 50% -50%; }
    :host(:dir(rtl)) .nav-prev bk-button, :host(:dir(rtl)) .nav-next bk-button { scale: -1 1; }
    @media (forced-colors: active) {
      .cell[aria-selected="true"] { background: Highlight; forced-color-adjust: none; }
      .event { border-color: CanvasText; forced-color-adjust: none; background: Canvas; color: CanvasText; }
      .now { border-color: Highlight; }
      .cell:focus-visible, .event:focus-visible { outline: 2px solid Highlight; }
      .event.dragging { color: GrayText; border-color: GrayText; }
      .event.preview { outline-color: Highlight; }
    }
  `
	];
	get loc() {
		return g(this.locale || this.i18n.locale);
	}
	get dayCount() {
		return Math.max(1, Math.min(7, Math.floor(this.days) || 7));
	}
	get from() {
		return Math.max(0, Math.min(23, Math.floor(this.startHour) || 0));
	}
	get to() {
		return Math.max(this.from + 1, Math.min(24, Math.floor(this.endHour) || 24));
	}
	get slotMinutes() {
		return Math.max(5, Math.min(60, Math.floor(this.step) || 30));
	}
	get slotCount() {
		return Math.max(1, Math.floor((this.to - this.from) * 60 / this.slotMinutes));
	}
	get dayList() {
		let e = this.dayCount, t = this.value, n = t;
		if (e === 7) {
			let e = _(t).getUTCDay(), r = this.firstDay !== void 0 && this.firstDay >= 0 && this.firstDay <= 7 ? this.firstDay % 7 : this.loc.firstDay;
			n = h(t, -((e - r + 7) % 7));
		}
		return Array.from({ length: e }, (e, t) => h(n, t));
	}
	slotStart(e) {
		return this.from * 60 + e * this.slotMinutes;
	}
	move(e) {
		this.value = h(this.value, e * this.dayCount), this.focusPending = !1, f(this, "change");
	}
	goToday() {
		this.value = y(Date.now(), this.timeZone).date, f(this, "change");
	}
	get tabPos() {
		if (this.pos) return this.pos;
		let e = this.dayList, { date: t, minute: n } = this.clock, r = e.indexOf(t), i = Math.floor((n - this.from * 60) / this.slotMinutes);
		return {
			d: Math.max(0, r),
			s: r >= 0 && i >= 0 && i < this.slotCount ? i : 0
		};
	}
	cellAt(e, t) {
		return this.renderRoot?.querySelector(`.cell[data-d="${e}"][data-s="${t}"]`) ?? null;
	}
	focus(e) {
		let { d: t, s: n } = this.tabPos;
		this.cellAt(t, n)?.focus(e);
	}
	updated(e) {
		super.updated(e), this.focusPending && (this.focusPending = !1, this.focus());
	}
	rangeOf(e, t, n) {
		let r = p(this.dayList[e]) * 1440;
		return {
			start: b(r + this.slotStart(Math.min(t, n))),
			end: b(r + this.slotStart(Math.max(t, n)) + this.slotMinutes)
		};
	}
	choose(e, t, n) {
		let [r, i] = t <= n ? [t, n] : [n, t];
		d(this, "select", this.rangeOf(e, r, i), !0) && (this.sel = {
			d: e,
			from: r,
			to: i
		}), this.anchor = -1;
	}
	onCellKeydown(e, t, n) {
		let r = this.matches(":dir(rtl)") ? -1 : 1, i = this.dayCount, a = this.slotCount, o = t, s = n;
		switch (e.key) {
			case "ArrowLeft":
				o = t - r;
				break;
			case "ArrowRight":
				o = t + r;
				break;
			case "ArrowUp":
				s = n - 1;
				break;
			case "ArrowDown":
				s = n + 1;
				break;
			case "Home":
				o = 0, e.ctrlKey && (s = 0);
				break;
			case "End":
				o = i - 1, e.ctrlKey && (s = a - 1);
				break;
			case "PageUp":
				e.preventDefault(), this.move(-1);
				return;
			case "PageDown":
				e.preventDefault(), this.move(1);
				return;
			case "Escape":
				(this.sel || this.anchor >= 0) && (e.preventDefault(), e.stopPropagation(), this.sel = void 0, this.anchor = -1);
				return;
			case "Enter":
			case " ": {
				e.preventDefault();
				let r = this.anchor >= 0 && this.sel?.d === t ? this.sel : void 0;
				this.choose(t, r ? r.from : n, r ? r.to : n);
				return;
			}
			default: return;
		}
		e.preventDefault(), o = Math.max(0, Math.min(i - 1, o)), s = Math.max(0, Math.min(a - 1, s)), e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown") ? (this.anchor < 0 && (this.anchor = n), this.sel = {
			d: t,
			from: Math.min(this.anchor, s),
			to: Math.max(this.anchor, s)
		}) : this.anchor = -1, this.pos = {
			d: o,
			s
		}, this.focusPending = !0;
	}
	placeOf(e) {
		let t = e.target.closest?.(".cell");
		return t ? {
			d: +t.dataset.d,
			s: +t.dataset.s
		} : void 0;
	}
	onPointerDown(e) {
		if (e.button !== 0 || e.pointerType === "touch") return;
		let t = this.placeOf(e);
		t && (this.drag = {
			...t,
			moved: !1
		});
	}
	onPointerOver(e) {
		let t = this.drag, n = this.placeOf(e);
		t && n && n.d === t.d && (n.s !== t.s && (t.moved = !0), t.moved && (this.sel = {
			d: t.d,
			from: Math.min(t.s, n.s),
			to: Math.max(t.s, n.s)
		}));
	}
	onPointerUp() {
		let e = this.drag;
		this.drag = void 0, e?.moved && this.sel && (this.suppressClick = !0, this.pos = {
			d: e.d,
			s: this.sel.to
		}, this.choose(e.d, this.sel.from, this.sel.to));
	}
	onCellFocus(e, t) {
		(this.pos?.d !== e || this.pos.s !== t) && (this.pos = {
			d: e,
			s: t
		});
	}
	onCellClick(e) {
		if (this.suppressClick) {
			this.suppressClick = !1;
			return;
		}
		let t = this.placeOf(e);
		if (!t) return;
		let n = this.tabPos, r = e.shiftKey && n.d === t.d ? n.s : t.s;
		this.pos = t, this.choose(t.d, r, t.s);
	}
	onEventClick(e) {
		e.disabled || d(this, "select", {
			start: e.start,
			end: e.end,
			event: e
		}, !0);
	}
	canMove(e) {
		return this.movable && !e.disabled && !e.fixed;
	}
	eventOf(e) {
		let t = e?.closest?.(".event[data-event]");
		return t ? this.childEvents[+t.dataset.event] : void 0;
	}
	placeAt(e, t) {
		let n = this.shadowRoot?.elementsFromPoint(e, t).find((e) => e.matches(".cell"));
		return n ? {
			d: +n.dataset.d,
			s: +n.dataset.s
		} : void 0;
	}
	beginMove(e, t, n, r) {
		let i = this.minutes(e.start), a = this.minutes(e.end);
		return i < a ? {
			event: e,
			title: e.textContent?.trim() ?? "",
			s: i,
			e: a,
			delta: 0,
			length: 0,
			mode: t,
			resize: n,
			grab: r
		} : void 0;
	}
	fits(e, t, n) {
		let r = p(this.dayList[0]), i = e.s + t, a = e.e + t + n, o = Math.floor(i / 1440);
		return o >= r && o < r + this.dayCount && i - o * 1440 < this.to * 60 && a - o * 1440 > this.from * 60;
	}
	minLength(e) {
		let t = e.e - e.s;
		return Math.min(this.slotMinutes, t) - t;
	}
	onEventPointerDown(e) {
		if (!this.movable || this.moving || this.dragger.busy) return;
		let t = this.eventOf(e.target);
		t && this.canMove(t) && (this.pressed = {
			event: t,
			resize: !!e.target.closest?.(".resize")
		}, this.dragger.press(e));
	}
	dragStart(e, t) {
		let n = this.pressed, r = this.placeAt(e, t);
		n && r && (this.moving = this.beginMove(n.event, "pointer", n.resize, r));
	}
	dragMove(e, t) {
		let n = this.moving, r = this.placeAt(e, t);
		if (n?.mode !== "pointer" || !r) return;
		let i = (r.d - n.grab.d) * 1440 + (r.s - n.grab.s) * this.slotMinutes;
		if (n.resize) {
			let e = Math.max(this.minLength(n), i);
			e !== n.length && (this.moving = {
				...n,
				length: e
			});
		} else i !== n.delta && this.fits(n, i, 0) && (this.moving = {
			...n,
			delta: i
		});
	}
	onEventKeydown(e) {
		let t = this.moving;
		if (t?.mode === "keys") {
			this.keyStep(e, t);
			return;
		}
		if (t || !this.movable || !D(e)) return;
		let n = this.eventOf(e.target);
		if (!n || !this.canMove(n)) return;
		let r = this.beginMove(n, "keys", !1, {
			d: 0,
			s: 0
		});
		r && (e.preventDefault(), this.moving = r, w(this.i18n.t("calendarMovePickedUp", { item: r.title }), { source: this }));
	}
	keyStep(e, t) {
		if (e.key === "Tab" || (e.preventDefault(), e.stopPropagation(), e.key === "Escape")) {
			this.finishMove(!1);
			return;
		}
		if (k(e)) {
			e.key === " " && e.target?.addEventListener("keyup", (e) => e.preventDefault(), { once: !0 }), this.finishMove(!0);
			return;
		}
		let n = O(e, this.matches(":dir(rtl)"));
		if (!n) return;
		let { delta: r, length: i } = t;
		if (e.shiftKey) {
			if (!n.y) return;
			i = Math.max(this.minLength(t), i + n.y * this.slotMinutes);
		} else r += n.x * 1440 + n.y * this.slotMinutes;
		r === t.delta && i === t.length || !this.fits(t, r, i) || (this.moving = {
			...t,
			delta: r,
			length: i
		}, w(this.i18n.t("calendarMoveTarget", {
			item: t.title,
			when: P(this.loc.locale, t.s + r, t.e + r + i)
		}), { source: this }));
	}
	onEventFocusOut() {
		this.moving?.mode === "keys" && this.finishMove(!1);
	}
	finishMove(e) {
		let t = this.moving;
		if (this.pressed = void 0, !t) return;
		this.moving = void 0;
		let { event: n, title: r } = t, i = t.mode === "keys", a = () => {
			i && w(this.i18n.t("calendarMoveCancelled", { item: r }), { source: this });
		};
		if (!e || !t.delta && !t.length) {
			a();
			return;
		}
		let o = this.timeZone, s = {
			event: n,
			start: S(n.start, t.delta, o),
			end: S(n.end, t.delta + t.length, o),
			oldStart: n.start,
			oldEnd: n.end
		}, c = !!this.shadowRoot?.activeElement?.matches(".event");
		d(this, "move", s, !0) ? (w(this.i18n.t("calendarMoved", {
			item: r,
			when: P(this.loc.locale, t.s + t.delta, t.e + t.delta + t.length)
		}), { source: this }), this.uncontrolled && (n.setAttribute("start", s.start), n.setAttribute("end", s.end)), (i || c) && requestAnimationFrame(async () => {
			await this.updateComplete;
			let e = this.renderRoot.querySelector(`.event[data-event="${this.childEvents.indexOf(n)}"]`);
			e && this.shadowRoot.activeElement !== e && e.focus(i ? {} : {
				preventScroll: !0,
				focusVisible: !1
			});
		})) : a();
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("movable") && !this.movable && this.moving && (this.dragger.cancel(), this.moving = void 0);
	}
	renderEvents(n) {
		let r = this.loc.locale, o = this.from * 60, s = (this.to - this.from) * 60, c = n.map((e) => {
			let t = p(e) * 1440 + o, n = p(e) * 1440 + this.to * 60;
			return (
			// dist/components/bk-calendar-week.js
			function(e) {
				let t = [...e].sort((e, t) => e.from - t.from || t.to - e.to), n = [], r = [], i = [], a = -1e400, o = () => {
					for (let e of r) e.lanes = i.length;
					n.push(...r), r = [], i = [];
				};
				for (let e of t) {
					e.from >= a && (o(), a = -1e400);
					let t = i.findIndex((t) => t <= e.from);
					t < 0 && (t = i.length), i[t] = e.to, a = Math.max(a, e.to), r.push({
						...e,
						lane: t,
						lanes: 1
					});
				}
				return o(), n;
			})(this.childEvents.flatMap((e, r) => {
				let i = this.minutes(e.start), a = this.minutes(e.end);
				if (!(i < a)) return [];
				let o = Math.max(i, t), s = Math.min(a, n);
				return o < s ? [{
					event: e,
					index: r,
					from: o - t,
					to: s - t,
					ends: s === a
				}] : [];
			}));
		}), l = this.moving?.event, u = this.movable ? this.i18n.t("calendarWeekMoveInstructions", { keys: E(this.i18n.locale) }) : "";
		return e`<div class="events" @pointerdown=${this.onEventPointerDown} @keydown=${this.onEventKeydown} @focusout=${this.onEventFocusOut}>${c.map((n) => e`<div class="lane">${n.map((n) => {
			let o = new Intl.DateTimeFormat(r, {
				hour: "numeric",
				minute: "2-digit",
				timeZone: "UTC"
			}).formatRange(Date.UTC(2e3, 0, 1, 0, this.minutes(n.event.start) % 1440), Date.UTC(2e3, 0, 1, 0, this.minutes(n.event.end) % 1440 || 1440)), c = n.event.textContent?.trim() ?? "", d = this.canMove(n.event);
			return e`<button type="button" part="event" data-event=${n.index}
          class="event ${n.event.tone}${n.to - n.from < 1.5 * this.slotMinutes ? " short" : ""}${d ? " movable" : ""}${n.event === l ? " dragging" : ""}"
          aria-disabled=${i(n.event.disabled ? "true" : void 0)} aria-description=${i(d ? u : void 0)}
          @click=${() => this.onEventClick(n.event)}
          style=${a({
				insetBlockStart: `${n.from / s * 100}%`,
				blockSize: `${(n.to - n.from) / s * 100}%`,
				insetInlineStart: `calc(${n.lane / n.lanes * 100}% + var(--_bk-calendar-week-ev-gap))`,
				inlineSize: `calc(${100 / n.lanes}% - 2 * var(--_bk-calendar-week-ev-gap))`
			})}>
        <span class="event-title">${c}</span><span class="event-time">${o}</span>
        ${d && n.ends ? e`<span class="resize" part="resize" aria-hidden="true"></span>` : t}
      </button>`;
		})}</div>`)}</div>`;
	}
	renderPreview(n) {
		let r = this.moving;
		if (!r) return t;
		let i = r.s + r.delta, o = r.e + r.delta + r.length, s = this.from * 60, c = (this.to - this.from) * 60, l = new Intl.DateTimeFormat(this.loc.locale, {
			hour: "numeric",
			minute: "2-digit",
			timeZone: "UTC"
		}).formatRange(Date.UTC(2e3, 0, 1, 0, i % 1440), Date.UTC(2e3, 0, 1, 0, o % 1440 || 1440));
		return e`<div class="events previews" aria-hidden="true">${n.map((n) => {
			let u = p(n) * 1440 + s, d = Math.max(i, u), f = Math.min(o, u + c);
			return e`<div class="lane">${d < f ? e`<div part="preview" class="event preview ${r.event.tone}${f - d < 1.5 * this.slotMinutes ? " short" : ""}"
          style=${a({
				insetBlockStart: `${(d - u) / c * 100}%`,
				blockSize: `${(f - d) / c * 100}%`
			})}>
        <span class="event-title">${r.title}</span><span class="event-time">${l}</span>
      </div>` : t}</div>`;
		})}</div>`;
	}
	renderNow(n) {
		let { date: r, minute: i } = this.clock, o = n.indexOf(r), s = this.from * 60, c = (this.to - this.from) * 60;
		if (o < 0 || i < s || i >= s + c) return t;
		let l = n.length;
		return e`<div class="events" aria-hidden="true"><div class="lane" style=${a({ gridColumn: String(o + 1) })}>
        <div class="now" part="now" style=${a({ insetBlockStart: `${(i - s) / c * 100}%` })} data-n=${l}></div>
      </div></div>`;
	}
	render() {
		let n = this.loc, r = this.dayList, o = this.clock.date, s = r.length, c = this.slotCount, l = this.tabPos, u = _(r[0]), d = _(r[s - 1]), f = s > 1 ? n.long.formatRange(u, d) : n.long.format(u), C = this.sel, m = n.locale;
		return e`<div class="header" part="header">
        <h2 class="title" part="title" id="title" aria-live="polite">${f}</h2>
        <span class="nav-prev"><bk-button part="nav" variant="ghost" icon="chevron-left" label=${this.i18n.t("weekPrevious")} @click=${() => this.move(-1)}></bk-button></span>
        <bk-button part="nav" variant="ghost" @click=${this.goToday}>${this.i18n.t("today")}</bk-button>
        <span class="nav-next"><bk-button part="nav" variant="ghost" icon="chevron-right" label=${this.i18n.t("weekNext")} @click=${() => this.move(1)}></bk-button></span>
      </div>
      <div class="scroll">
        <div class="frame${this.moving?.mode === "pointer" ? this.moving.resize ? " resizing" : " dragging" : ""}" style=${a({ "--_bk-calendar-week-days": String(s) })}>
        <div class="grid" part="grid" role="grid" aria-labelledby="title" aria-rowcount=${c + 1} aria-colcount=${s + 1}
            @pointerdown=${this.onPointerDown} @pointerover=${this.onPointerOver} @pointerup=${this.onPointerUp} @pointercancel=${() => this.drag = void 0}
            @click=${this.onCellClick}>
          <div class="row" role="row">
            <span class="head-cell" role="columnheader"><span class="sr-only">${this.i18n.t("weekView")}</span></span>
            ${r.map((t) => e`<span class="head-cell" part="day" role="columnheader" aria-current=${i(t === o ? "date" : void 0)}>
              <span aria-hidden="true">${n.weekdayShort.format(_(t)).replace(/\.$/, "")}</span>
              <span class="num" aria-hidden="true">${n.num.format(+t.slice(8))}</span>
              <span class="sr-only">${n.full.format(_(t))}</span>
            </span>`)}
          </div>
          <div role="rowgroup">
            ${Array.from({ length: c }, (i, a) => {
			let s = this.slotStart(a), c = s % 60 == 0;
			return e`<div class="row" role="row" aria-rowindex=${a + 2}>
                <span class="time ${c ? "hour" : ""}" part="time" role="rowheader">${c ? e`<span aria-hidden="true">${((e, t) => new Intl.DateTimeFormat(e, {
				hour: "numeric",
				timeZone: "UTC"
			}).format(Date.UTC(2e3, 0, 1, t)))(m, s / 60)}</span>` : t}<span class="sr-only">${M(m, s)}</span></span>
                ${r.map((t, r) => {
				let i = !!C && C.d === r && a >= C.from && a <= C.to;
				return e`<div class="cell ${c ? "hour" : ""} ${t === o ? "today" : ""}" part="cell" role="gridcell" data-d=${r} data-s=${a}
                      tabindex=${l.d === r && l.s === a ? "0" : "-1"} aria-selected=${i ? "true" : "false"}
                      aria-label=${`${n.full.format(_(t))}, ${M(m, s)}`}
                      @keydown=${(e) => this.onCellKeydown(e, r, a)} @focus=${() => this.onCellFocus(r, a)}></div>`;
			})}
              </div>`;
		})}
          </div>
        </div>
        ${this.renderEvents(r)}
        ${this.renderNow(r)}
        ${this.renderPreview(r)}
        </div>
      </div>
      <slot></slot>`;
	}
};
u("bk-calendar-week", F);
export { F as BkCalendarWeek };
