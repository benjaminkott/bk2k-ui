import "./directive-CwRgozUW.js";
import "./directive-helpers-BWELZlCh.js";
import "./tokens-DG-CTQUZ.js";
import "./define-CWjK4kmD.js";
import "./slots-DN_l7IzC.js";
import "./registry-BTiSxoP0.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./chevron-down-CpVEjEyi.js";
import "./chevron-left-BHF34JzQ.js";
import "./chevron-right-CxqvZ6TS.js";
import "./grid-BV0_DQ5v.js";
import "./field-DkBkSgJI.js";
import "./form-control-CKJwcKA3.js";
import "./close-CcDDKPf9.js";
import { a as e, n as t, u as n } from "./lit-D8x-qXgH.js";
import { t as r } from "./if-defined-z_20pBRr.js";
import { t as i } from "./live-CgLyfc6z.js";
import { c as a, f as o, l as s } from "./i18n-C25ICsGB.js";
import { dateLocaleData as c, dateParts as l, toIso as u, utc as d, validIso as f, validWeek as p } from "../bk-calendar.js";
import { o as m, t as h } from "./anchor-CNX3nt2F.js";
import { t as g } from "./events-CslF_ewR.js";
import { n as _, t as v } from "./sheet-BFSt2x3d.js";
import { S as y, x as b } from "./styles-R5Ao6OjN.js";
import { t as x } from "./text-field-DMWRd9wb.js";
import "./bk-icon-DJmsIw8J.js";
import { r as S } from "./submit-BjBGB8OW.js";
import "./calendar-Bbk8blkz.js";
// dist/i18n/parts/load/internal/date-field.js
s("en", "internal/date-field", {
	dateFormatDay: "dd",
	dateFormatMonth: "mm",
	dateFormatYear: "yyyy",
	dialog: "Dialog"
}), a("internal/date-field", { de: () => import("./date-field-DI1hkv0f.js") });
// dist/internal/date-field.js
var C = [
	1632,
	1776,
	1984,
	2406,
	2534,
	2662,
	2790,
	2918,
	3046,
	3174,
	3302,
	3430,
	3664,
	3792,
	3872,
	4160,
	6112,
	6160,
	65296
];
function w(e) {
	return e.replace(/\p{Nd}/gu, (e) => {
		let t = e.codePointAt(0), n = C.find((e) => t >= e && t <= e + 9);
		return n === void 0 ? e : String(t - n);
	});
}
function T(e, t) {
	let n = w(e).trim();
	if (!n) return null;
	let r = n.split(/\D+/).filter(Boolean), { order: i } = c(t), a, o, s;
	if (r.length === 3) {
		if (r[0].length >= 3) [a, o, s] = r.map(Number);
		else {
			let e = {
				day: "",
				month: "",
				year: ""
			};
			if (i.forEach((t, n) => e[t] = r[n]), e.day.length > 2 || e.month.length > 2) return null;
			a = +e.year, o = +e.month, s = +e.day, e.year.length <= 2 && (a = j(a));
		}
	} else if (r.length === 1 && (n.length === 8 || n.length === 6) && /^\d+$/.test(n)) {
		let e = n.length === 8 ? 4 : 2, t = {
			day: 0,
			month: 0,
			year: 0
		}, r = 0;
		for (let a of i) {
			let i = a === "year" ? e : 2;
			t[a] = +n.slice(r, r + i), r += i;
		}
		a = e === 2 ? j(t.year) : t.year, o = t.month, s = t.day;
	} else return null;
	return f(u(a, o, s));
}
var E = /* @__PURE__ */ new Map();
function D(e) {
	let t = E.get(e);
	return t || E.set(e, t = new Intl.DateTimeFormat(e, {
		year: "numeric",
		month: "2-digit",
		timeZone: "UTC"
	})), t;
}
function O(e) {
	let t = D(e).formatToParts(Date.UTC(2033, 10, 1)), n = t.filter((e) => e.type === "month" || e.type === "year").map((e) => e.type);
	return {
		order: n.length === 2 ? n : ["month", "year"],
		separator: t.find((e) => e.type === "literal")?.value ?? "/"
	};
}
function k(e, t) {
	let n = w(e).trim();
	if (!n) return null;
	let r = n.split(/\D+/).filter(Boolean);
	if (r.length === 1 && /^\d{6}$/.test(n) && (r = O(t).order[0] === "year" ? [n.slice(0, 4), n.slice(4)] : [n.slice(0, 2), n.slice(2)]), r.length !== 2) return null;
	let [i, a] = r[0].length >= 3 || r[1].length <= 2 && O(t).order[0] === "year" ? r : [r[1], r[0]];
	if (a.length > 2) return null;
	let o = i.length <= 2 ? j(+i) : +i, s = +a;
	return o >= 1 && o <= 9999 && s >= 1 && s <= 12 ? `${String(o).padStart(4, "0")}-${String(s).padStart(2, "0")}` : null;
}
function A(e) {
	let t = w(e).trim();
	if (!t) return null;
	let n = t.split(/\D+/).filter(Boolean), r = n.filter((e) => e.length === 4), i = n.filter((e) => e.length <= 2);
	if (r.length > 1 || i.length !== 1 || r.length + i.length !== n.length) return null;
	let a = r.length ? +r[0] : (/* @__PURE__ */ new Date()).getFullYear(), o = `${String(a).padStart(4, "0")}-W${i[0].padStart(2, "0")}`;
	return p(o);
}
function j(e) {
	let t = (/* @__PURE__ */ new Date()).getFullYear(), n = Math.floor(t / 100) * 100 + e;
	return n > t + 50 && (n -= 100), n;
}
var M = /\s*[–—～〜]\s*|\s+[-~]\s+|\s+(?:to|bis|au|al)\s+/i;
function N(e, t) {
	let n = w(e).trim();
	if (!n) return null;
	let r = n.split(M);
	if (r.some((e) => !e.trim())) return null;
	let i, a;
	if (r.length === 1) {
		let e = n.split(/\D+/).filter(Boolean);
		e.length === 6 ? (i = T(e.slice(0, 3).join(" "), t), a = T(e.slice(3).join(" "), t)) : i = a = T(n, t);
	} else if (r.length === 2) {
		let e = r[0].split(/\D+/).filter(Boolean), n = r[1].split(/\D+/).filter(Boolean);
		e.length < 3 && n.length === 3 && e.length ? (i = T([...e, ...n.slice(e.length)].join(" "), t), a = T(n.join(" "), t)) : n.length < 3 && e.length === 3 && n.length ? (i = T(e.join(" "), t), a = T([...e.slice(0, 3 - n.length), ...n].join(" "), t)) : (i = T(r[0], t), a = T(r[1], t));
	} else return null;
	return !i || !a ? null : i <= a ? [i, a] : [a, i];
}
var P = /^now((?:[+-]\d+[smhdwMy])*)(?:\/([smhdwMy]))?$/, F = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/, I = /[\sT]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap])?\.?m?\.?\s*$/i;
function L(e) {
	let t = e?.trim() ?? "";
	return P.test(t) ? t : null;
}
var R = (e) => P.test(e);
function z(e) {
	if (!e) return "";
	let t = F.exec(e);
	return t ? f(t[1]) && +t[2] < 24 && +t[3] < 60 ? e : "" : f(e) ?? L(e) ?? "";
}
var B = (e, t, n = 1) => {
	switch (t) {
		case "s":
			e.setMilliseconds(0);
			break;
		case "m":
			e.setSeconds(0, 0);
			break;
		case "h":
			e.setMinutes(0, 0, 0);
			break;
		case "d":
			e.setHours(0, 0, 0, 0);
			break;
		case "w":
			e.setHours(0, 0, 0, 0), e.setDate(e.getDate() - (e.getDay() - n + 7) % 7);
			break;
		case "M":
			e.setHours(0, 0, 0, 0), e.setDate(1);
			break;
		case "y": e.setHours(0, 0, 0, 0), e.setMonth(0, 1);
	}
	return e;
}, V = (e, t, n) => {
	switch (n) {
		case "s":
			e.setSeconds(e.getSeconds() + t);
			break;
		case "m":
			e.setMinutes(e.getMinutes() + t);
			break;
		case "h":
			e.setHours(e.getHours() + t);
			break;
		case "d":
			e.setDate(e.getDate() + t);
			break;
		case "w":
			e.setDate(e.getDate() + 7 * t);
			break;
		case "M":
			e.setMonth(e.getMonth() + t);
			break;
		case "y": e.setFullYear(e.getFullYear() + t);
	}
	return e;
};
function H(e, t = /* @__PURE__ */ new Date(), n = !1) {
	let r = P.exec(e);
	if (r) {
		let e = new Date(t.getTime());
		for (let [, t, n, i] of r[1].matchAll(/([+-])(\d+)([smhdwMy])/g)) V(e, (t === "-" ? -1 : 1) * n, i);
		let i = r[2];
		return i ? (B(e, i), n ? /* @__PURE__ */ new Date(V(new Date(e.getTime()), 1, i).getTime() - 1) : e) : e;
	}
	let i = F.exec(e);
	if (i) {
		let { y: e, m: t, d: r } = l(i[1]);
		return new Date(e, t - 1, r, +i[2], +i[3], n ? 59 : 0, n ? 999 : 0);
	}
	let a = f(e);
	if (!a) return null;
	let { y: o, m: s, d: c } = l(a);
	return n ? new Date(o, s - 1, c, 23, 59, 59, 999) : new Date(o, s - 1, c);
}
function U(e, t, n) {
	let r = w(e).trim();
	if (n.relative) {
		let e = L(r);
		if (e) return e;
	}
	let i = r, a;
	if (n.time) {
		let e = I.exec(r);
		if (e) {
			let t = +e[1], n = +e[2];
			if (e[3]) {
				if (t < 1 || t > 12) return null;
				t = t % 12 + (e[3].toLowerCase() === "p" ? 12 : 0);
			}
			if (t > 23 || n > 59) return null;
			a = `${String(t).padStart(2, "0")}:${String(n).padStart(2, "0")}`, i = r.slice(0, e.index);
		}
	}
	let o = T(i, t);
	return o ? a ? `${o}T${a}` : o : null;
}
function W(e, t, n) {
	let r = w(e).trim();
	if (!r) return null;
	let i = r.split(M);
	if (i.length === 2 && i.every((e) => e.trim())) {
		let e = U(i[0], t, n), a = U(i[1], t, n);
		return e && a ? f(e) && f(a) && e > a ? [a, e] : [e, a] : N(r, t);
	}
	return n.relative || n.time ? i.length === 1 ? N(r, t) : null : N(r, t);
}
var G = 0, K = class extends x {
	static properties = {
		...x.properties,
		min: {},
		max: {},
		placeholder: {},
		sheet: {
			reflect: !0,
			useDefault: !0
		},
		enterKeyHint: { attribute: "enterkeyhint" },
		readonly: {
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
		autofocus: { type: Boolean },
		text: { state: !0 },
		expanded: { state: !0 }
	};
	key = `bk-date-field-${++G}`;
	focusPending = !1;
	triggerWasOpen = null;
	lastLocale;
	opened = !1;
	stopAnchor;
	constructor() {
		super(), this.readonly = !1, this.enterKeyHint = "", this.sheet = "auto", this.weekNumbers = !1, this.autofocus = !1, this.text = "", this.expanded = !1;
	}
	prepareCalendar(e) {}
	onCommit() {}
	onPopupClick(e) {}
	get tabStops() {
		return this.calendar?.tabStops ?? [];
	}
	connectedCallback() {
		super.connectedCallback(), this.text = this.displayText();
	}
	static styles = [
		x.styles,
		y,
		b,
		_,
		n`
    .box, :host([size]) .box { padding-inline-end: var(--_bk-control-box-inset); }
    input { font-variant-numeric: tabular-nums; text-overflow: ellipsis; }

    .trigger {
      flex: none; display: inline-grid; place-items: center; padding: 0; margin: 0; border: 0; cursor: pointer;
      font: inherit; inline-size: var(--_bk-control-box-button-size); block-size: var(--_bk-control-box-button-size); border-radius: var(--_bk-control-box-button-radius);
      background: none; color: var(--_bk-date-field-trigger-color, var(--bk-text-muted));
      --bk-icon-size: var(--_bk-control-icon);
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) { .trigger:hover:not(:disabled) { background: var(--bk-hover); color: var(--bk-text); } }
    .trigger:active:not(:disabled) { background: var(--bk-pressed); }
    .trigger[aria-expanded="true"] { color: var(--bk-accent-text); }
    .trigger:disabled { cursor: not-allowed; }
    /* The visible button keeps its size; on a coarse pointer the hit area grows up and down. */
    .trigger { position: relative; }
    .trigger::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    /* Focus shows once: the focused button rings itself, the box stays calm. */
    .box:has(.trigger:focus-visible) {
      border-color: var(--bk-field-border, var(--bk-line-strong)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
    }
    .trigger:focus { outline: none; }
    .trigger:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }

    /* The popup is the overlay surface; the calendar inside is content (the --bk-calendar-* tokens inherit into it). */
    [popover] {
      --_bk-popup-fg: initial;
      --_bk-popup-padding: var(--_bk-date-field-padding, var(--bk-space-3));
      --_bk-popup-max-width: initial;
      --_bk-popup-max-height: initial;
      font-size: var(--bk-type-body);
    }
    bk-calendar { display: block; }
    @media (forced-colors: active) {
      .trigger:focus-visible { outline: 2px solid Highlight; }
    }
  `
	];
	get control() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	get loc() {
		return c(this.locale || this.i18n.locale);
	}
	tr(e, t) {
		return this.locale ? o(this.locale, e, t) : this.i18n.t(e, t);
	}
	format(e) {
		return this.loc.numeric.format(d(e));
	}
	longDate(e) {
		return this.loc.long.format(d(e));
	}
	get pattern() {
		let { order: e, separator: t } = this.loc, n = {
			day: this.tr("dateFormatDay"),
			month: this.tr("dateFormatMonth"),
			year: this.tr("dateFormatYear")
		};
		return e.map((e) => n[e]).join(t);
	}
	get placeholderText() {
		return this.pattern;
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	select() {
		this.control?.select();
	}
	showPicker() {
		this.isDisabled || this.readonly || this.expanded || (this.focusPending = !0, this.opened = !0, this.expanded = !0);
	}
	hidePicker() {
		this.expanded = !1;
	}
	get calendar() {
		return this.renderRoot?.querySelector("bk-calendar") ?? null;
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await this.calendar?.updateComplete, e;
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = this.loc.locale;
		t !== this.lastLocale && (this.lastLocale !== void 0 && (this.text = this.displayText() || this.text), this.lastLocale = t);
	}
	updated(e) {
		super.updated(e);
		let t = this.popup;
		e.has("expanded") && t && (this.expanded && !t.matches(":popover-open") ? this.openPopup(t) : !this.expanded && t.matches(":popover-open") && t.hidePopover());
		let n = this.calendar;
		this.expanded && this.focusPending && n && (this.focusPending = !1, this.prepareCalendar(n), n.reset(), n.focus({ preventScroll: !0 }));
	}
	get popup() {
		return this.renderRoot?.querySelector("[popover]") ?? null;
	}
	openPopup(e) {
		let t = this.renderRoot.querySelector(".box"), n = v(e, this.sheet);
		e.showPopover(), this.stopAnchor?.(), this.stopAnchor = n ? void 0 : h(e, t, {
			placement: "bottom-start",
			offset: m(e)
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopAnchor?.(), this.stopAnchor = void 0;
	}
	get filled() {
		return !!this.text;
	}
	get changeable() {
		return super.changeable && !this.readonly;
	}
	emptyValue() {
		this.text = "", this.parseText("");
	}
	onInput(e) {
		let t = e.target.value;
		this.text = t, this.parseText(t);
	}
	onChange() {
		this.text = this.displayText() || this.text, g(this, "change"), this.onCommit();
	}
	onInputKeydown(e) {
		if (e.key === "ArrowDown" && e.altKey) {
			e.preventDefault(), this.showPicker();
			return;
		}
		if (e.key !== "Enter" || e.isComposing || e.defaultPrevented) return;
		let t = this.internals.form;
		t && setTimeout(() => S(t));
	}
	onTriggerPointerdown() {
		this.triggerWasOpen = this.expanded;
	}
	onTriggerClick() {
		let e = this.triggerWasOpen ?? this.expanded;
		this.triggerWasOpen = null, e ? this.close(!1) : this.showPicker();
	}
	onToggle(e) {
		e.newState === "closed" && (this.stopAnchor?.(), this.stopAnchor = void 0, this.expanded &&= !1);
	}
	close(e = !0) {
		this.expanded = !1, e && this.control?.focus();
	}
	committed(e) {
		this.text = this.displayText(), e && (g(this, "input"), g(this, "change"), this.onCommit());
	}
	onPopupKeydown(e) {
		if (e.key === "Escape") {
			if (e.defaultPrevented) return;
			e.preventDefault(), this.close();
		} else if (e.key === "Tab") {
			let t = this.tabStops, n = e.composedPath(), r = t[(t.findIndex((e) => n.includes(e)) + (e.shiftKey ? -1 : 1) + t.length) % t.length];
			r && (e.preventDefault(), r.focus());
		}
	}
	render() {
		let n = this.descriptionIds(), a = this.label ? void 0 : this.forwardedName, o = this.showInvalid, s = this.chooseText, c = `${this.key}-calendar`;
		return e`<div class="field-root">
      ${this.renderField(e`<div class=${this.boxClass} part="box">
          ${this.renderStart()}
          ${this.renderPrefix()}
          <input part="input" id="control" type="text" inputmode="numeric" autocomplete="off" enterkeyhint=${r(this.enterKeyHint || void 0)} .value=${i(this.text)}
            placeholder=${this.placeholder ?? this.placeholderText} ?disabled=${this.isDisabled} ?readonly=${this.readonly}
            ?required=${this.required} ?autofocus=${this.autofocus} aria-invalid=${o ? "true" : "false"}
            aria-describedby=${r(n)} aria-label=${r(a)}
            @input=${this.onInput} @change=${this.onChange} @keydown=${this.onInputKeydown} />
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
          <button type="button" class="trigger" part="trigger" aria-label=${s} aria-haspopup="dialog"
            aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${c} ?disabled=${this.isDisabled || this.readonly}
            @pointerdown=${this.onTriggerPointerdown} @click=${this.onTriggerClick}><bk-icon name="calendar"></bk-icon></button>
        </div>`)}
      <div popover="auto" part="calendar" role="dialog" aria-modal="true" id=${c} aria-label=${this.label ? `${s}: ${this.label}` : s}
          @toggle=${this.onToggle} @keydown=${this.onPopupKeydown} @click=${this.onPopupClick}>
        ${this.opened ? this.renderCalendar() : t}
      </div>
    </div>`;
	}
};
export { O as a, z as c, L as d, A as f, D as i, W as l, w as n, T as o, H as p, R as r, N as s, K as t, k as u };
