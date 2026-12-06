import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { t as a } from "./chunks/style-map-BMvn17E7.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BpRq73k0.js";
import { a as l, t as u } from "./chunks/define-BITyXiYW.js";
import { n as d, t as f } from "./chunks/events-DQ4e9cPN.js";
import { t as p, x as m } from "./chunks/styles-CHI64FGH.js";
import { addDays as h, dateLocaleData as g, fromUtc as _, utc as v, validIso as y } from "./bk-calendar.js";
import "./bk-button.js";
import "./bk-calendar-event.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/grid-BV0_DQ5v.js";
// dist/i18n/parts/load/components/bk-calendar-week.js
s("en", "components/bk-calendar-week", {
	today: "Today",
	weekNext: "Next week",
	weekPrevious: "Previous week",
	weekView: "Week view"
}), o("components/bk-calendar-week", { de: () => import("./chunks/bk-calendar-week-CmFYiDNg.js") });
// dist/components/bk-calendar-week.js
var b = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/, x = 864e5, S = (e) => Math.round(v(e).getTime() / x), C = (e) => String(e).padStart(2, "0");
function w(e) {
	let t = b.exec(e ?? "");
	return t && y(t[1]) ? S(t[1]) * 1440 + t[2] * 60 + +t[3] : NaN;
}
var T = /(Z|[+-]\d{2}:?\d{2})$/i, E = /* @__PURE__ */ new Map();
function D(e, t) {
	let n = t ? E.get(t) : void 0;
	if (t && !n) try {
		E.set(t, n = new Intl.DateTimeFormat("en-CA", {
			timeZone: t,
			hourCycle: "h23",
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit"
		}));
	} catch {
		n = void 0;
	}
	if (!n) {
		let t = new Date(e);
		return {
			date: `${t.getFullYear()}-${C(t.getMonth() + 1)}-${C(t.getDate())}`,
			minute: t.getHours() * 60 + t.getMinutes()
		};
	}
	let r = n.formatToParts(e), i = (e) => r.find((t) => t.type === e)?.value ?? "0";
	return {
		date: `${i("year")}-${i("month")}-${i("day")}`,
		minute: i("hour") % 24 * 60 + +i("minute")
	};
}
function O(e) {
	let t = Math.floor(e / 1440), n = e - t * 1440;
	return `${_(/* @__PURE__ */ new Date(t * x))}T${C(Math.floor(n / 60))}:${C(n % 60)}`;
}
function k(e) {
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
}
var A = /* @__PURE__ */ new Map();
function j(e) {
	let t = A.get(e);
	return t || A.set(e, t = new Intl.DateTimeFormat(e, {
		hour: "numeric",
		minute: "2-digit",
		timeZone: "UTC"
	})), t;
}
var M = (e, t) => j(e).format(Date.UTC(2e3, 0, 1, 0, t)), N = (e, t) => new Intl.DateTimeFormat(e, {
	hour: "numeric",
	timeZone: "UTC"
}).format(Date.UTC(2e3, 0, 1, t)), P = class extends n {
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
		childEvents: { state: !0 },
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
	constructor() {
		super(), this.days = 7, this.startHour = 8, this.endHour = 18, this.step = 30, this.childEvents = [], this.tick = Date.now();
	}
	get clock() {
		return D(this.tick, this.timeZone);
	}
	minutes(e) {
		if (this.timeZone && T.test(e ?? "")) {
			let t = Date.parse(e);
			if (Number.isFinite(t)) {
				let e = D(t, this.timeZone);
				return S(e.date) * 1440 + e.minute;
			}
		}
		return w(e);
	}
	get value() {
		return this._value || this.clock.date;
	}
	set value(e) {
		let t = this._value;
		this._value = y(e) ?? "", this.pos = void 0, this.sel = void 0, this.requestUpdate("value", t);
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
		super.disconnectedCallback(), this.observer.disconnect(), clearInterval(this.timer);
	}
	static styles = [
		p,
		m,
		r`
    :host {
      display: block; color: var(--bk-text); font-size: var(--bk-type-body);
      --_bk-calendar-week-slot: var(--bk-calendar-week-slot-height, var(--bk-space-8));
      --_bk-calendar-week-time-w: var(--bk-calendar-week-time-width, var(--bk-space-16));
      --_bk-calendar-week-head-h: var(--bk-calendar-week-head-height, var(--bk-space-12));
      --_bk-calendar-week-ev-gap: var(--bk-calendar-event-gap, 0px);
      --_bk-calendar-week-day-w: var(--bk-calendar-week-day-width, calc(4 * var(--bk-space-8)));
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
			let e = v(t).getUTCDay(), r = this.firstDay !== void 0 && this.firstDay >= 0 && this.firstDay <= 7 ? this.firstDay % 7 : this.loc.firstDay;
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
		this.value = D(Date.now(), this.timeZone).date, f(this, "change");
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
		let r = S(this.dayList[e]) * 1440;
		return {
			start: O(r + this.slotStart(Math.min(t, n))),
			end: O(r + this.slotStart(Math.max(t, n)) + this.slotMinutes)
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
	renderEvents(t) {
		let n = this.loc.locale, r = this.from * 60, o = (this.to - this.from) * 60, s = t.map((e) => {
			let t = S(e) * 1440 + r, n = S(e) * 1440 + this.to * 60;
			return k(this.childEvents.flatMap((e) => {
				let r = this.minutes(e.start), i = this.minutes(e.end);
				if (!(r < i)) return [];
				let a = Math.max(r, t), o = Math.min(i, n);
				return a < o ? [{
					event: e,
					from: a - t,
					to: o - t
				}] : [];
			}));
		});
		return e`<div class="events">${s.map((t) => e`<div class="lane">${t.map((t) => {
			let r = new Intl.DateTimeFormat(n, {
				hour: "numeric",
				minute: "2-digit",
				timeZone: "UTC"
			}).formatRange(Date.UTC(2e3, 0, 1, 0, this.minutes(t.event.start) % 1440), Date.UTC(2e3, 0, 1, 0, this.minutes(t.event.end) % 1440 || 1440)), s = t.event.textContent?.trim() ?? "";
			return e`<button type="button" part="event" class="event ${t.event.tone}${t.to - t.from < 1.5 * this.slotMinutes ? " short" : ""}" aria-disabled=${i(t.event.disabled ? "true" : void 0)}
          @click=${() => this.onEventClick(t.event)}
          style=${a({
				insetBlockStart: `${t.from / o * 100}%`,
				blockSize: `${(t.to - t.from) / o * 100}%`,
				insetInlineStart: `calc(${t.lane / t.lanes * 100}% + var(--_bk-calendar-week-ev-gap))`,
				inlineSize: `calc(${100 / t.lanes}% - 2 * var(--_bk-calendar-week-ev-gap))`
			})}>
        <span class="event-title">${s}</span><span class="event-time">${r}</span>
      </button>`;
		})}</div>`)}</div>`;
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
		let n = this.loc, r = this.dayList, o = this.clock.date, s = r.length, c = this.slotCount, l = this.tabPos, u = v(r[0]), d = v(r[s - 1]), f = s > 1 ? n.long.formatRange(u, d) : n.long.format(u), p = this.sel, m = n.locale;
		return e`<div class="header" part="header">
        <h2 class="title" part="title" id="title" aria-live="polite">${f}</h2>
        <span class="nav-prev"><bk-button part="nav" variant="ghost" icon="chevron-left" label=${this.i18n.t("weekPrevious")} @click=${() => this.move(-1)}></bk-button></span>
        <bk-button part="nav" variant="ghost" @click=${this.goToday}>${this.i18n.t("today")}</bk-button>
        <span class="nav-next"><bk-button part="nav" variant="ghost" icon="chevron-right" label=${this.i18n.t("weekNext")} @click=${() => this.move(1)}></bk-button></span>
      </div>
      <div class="scroll">
        <div class="frame" style=${a({ "--_bk-calendar-week-days": String(s) })}>
        <div class="grid" part="grid" role="grid" aria-labelledby="title" aria-rowcount=${c + 1} aria-colcount=${s + 1}
            @pointerdown=${this.onPointerDown} @pointerover=${this.onPointerOver} @pointerup=${this.onPointerUp} @pointercancel=${() => this.drag = void 0}
            @click=${this.onCellClick}>
          <div class="row" role="row">
            <span class="head-cell" role="columnheader"><span class="sr-only">${this.i18n.t("weekView")}</span></span>
            ${r.map((t) => e`<span class="head-cell" part="day" role="columnheader" aria-current=${i(t === o ? "date" : void 0)}>
              <span aria-hidden="true">${n.weekdayShort.format(v(t)).replace(/\.$/, "")}</span>
              <span class="num" aria-hidden="true">${n.num.format(+t.slice(8))}</span>
              <span class="sr-only">${n.full.format(v(t))}</span>
            </span>`)}
          </div>
          <div role="rowgroup">
            ${Array.from({ length: c }, (i, a) => {
			let s = this.slotStart(a), c = s % 60 == 0;
			return e`<div class="row" role="row" aria-rowindex=${a + 2}>
                <span class="time ${c ? "hour" : ""}" part="time" role="rowheader">${c ? e`<span aria-hidden="true">${N(m, s / 60)}</span>` : t}<span class="sr-only">${M(m, s)}</span></span>
                ${r.map((t, r) => {
				let i = !!p && p.d === r && a >= p.from && a <= p.to;
				return e`<div class="cell ${c ? "hour" : ""} ${t === o ? "today" : ""}" part="cell" role="gridcell" data-d=${r} data-s=${a}
                      tabindex=${l.d === r && l.s === a ? "0" : "-1"} aria-selected=${i ? "true" : "false"}
                      aria-label=${`${n.full.format(v(t))}, ${M(m, s)}`}
                      @keydown=${(e) => this.onCellKeydown(e, r, a)} @focus=${() => this.onCellFocus(r, a)}></div>`;
			})}
              </div>`;
		})}
          </div>
        </div>
        ${this.renderEvents(r)}
        ${this.renderNow(r)}
        </div>
      </div>
      <slot></slot>`;
	}
};
u("bk-calendar-week", P);
export { P as BkCalendarWeek };
