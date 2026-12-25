import "./lit-CE6ENMV5.js";
import "./i18n-PfFKELlG.js";
import "./if-defined-Jy3ojgpy.js";
import "./tokens-yUStV4Ic.js";
import "./define-C1_30Ewy.js";
import "./events-CslF_ewR.js";
import "./slots-Cd1uug7b.js";
import "./styles-BFPFCrrC.js";
import "./registry-BWY8tU_Q.js";
import "./bk-icon-C2e-ppTw.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./chevron-down-EqO1rUOU.js";
import "./chevron-left-C4-IZ6bC.js";
import "./chevron-right-C5EFg70Y.js";
import "./grid-C88MnI00.js";
import { p as e, r as t } from "./shortcuts-YgZS8YMW.js";
import { i as n, n as r, t as i } from "./drag-PeKtBzQF.js";
import { fromUtc as a, utc as o, validIso as s } from "../bk-calendar.js";
// dist/internal/event-move.js
var c = "Mod+X", l = (e) => t(c, { locale: e }), u = (t) => e(t, c), d = (t) => t.key === "Enter" || t.key === " " || e(t, "Mod+V");
function f(e, t) {
	let n = t ? -1 : 1;
	switch (e.key) {
		case "ArrowLeft": return {
			x: -n,
			y: 0
		};
		case "ArrowRight": return {
			x: n,
			y: 0
		};
		case "ArrowUp": return {
			x: 0,
			y: -1
		};
		case "ArrowDown": return {
			x: 0,
			y: 1
		};
		default: return null;
	}
}
var p = class {
	host;
	findScrollers;
	pending = null;
	dragging = !1;
	x = 0;
	y = 0;
	raf = 0;
	scrollers = [];
	constructor(e, t) {
		this.host = e, this.findScrollers = t;
	}
	get active() {
		return this.dragging;
	}
	get busy() {
		return !!this.pending;
	}
	press(e) {
		if (this.pending || e.button !== 0 || !e.isPrimary) return;
		let t = e.pointerType === "touch";
		this.pending = {
			x: e.clientX,
			y: e.clientY,
			id: e.pointerId,
			touch: t,
			timer: 0
		}, t && (this.pending.timer = window.setTimeout(() => this.start(), 300)), window.addEventListener("pointermove", this.onMove, !0), window.addEventListener("pointerup", this.onUp, !0), window.addEventListener("pointercancel", this.onCancel, !0), window.addEventListener("contextmenu", this.onContextMenu, !0), window.addEventListener("dragstart", r, !0);
	}
	cancel() {
		let e = this.dragging;
		this.stop(), e && this.host.dragEnd(!1);
	}
	start() {
		let e = this.pending;
		if (!e || this.dragging) return;
		window.clearTimeout(e.timer), e.timer = 0, this.dragging = !0, this.x = e.x, this.y = e.y, this.scrollers = this.findScrollers(), getSelection()?.removeAllRanges(), document.addEventListener("selectstart", r, !0), window.addEventListener("touchmove", r, { passive: !1 }), window.addEventListener("keydown", this.onKey, !0), this.host.dragStart(e.x, e.y);
		let t = () => {
			this.dragging && (i(this.scrollers, this.x, this.y), this.host.dragMove(this.x, this.y), this.raf = requestAnimationFrame(t));
		};
		this.raf = requestAnimationFrame(t);
	}
	stop() {
		this.pending?.timer && window.clearTimeout(this.pending.timer), this.pending = null, this.dragging = !1, cancelAnimationFrame(this.raf), window.removeEventListener("pointermove", this.onMove, !0), window.removeEventListener("pointerup", this.onUp, !0), window.removeEventListener("pointercancel", this.onCancel, !0), window.removeEventListener("contextmenu", this.onContextMenu, !0), window.removeEventListener("dragstart", r, !0), document.removeEventListener("selectstart", r, !0), window.removeEventListener("touchmove", r), window.removeEventListener("keydown", this.onKey, !0);
	}
	onMove = (e) => {
		let t = this.pending;
		if (!t || e.pointerId !== t.id) return;
		if (this.dragging) {
			this.x = e.clientX, this.y = e.clientY, e.preventDefault();
			return;
		}
		let n = Math.hypot(e.clientX - t.x, e.clientY - t.y);
		t.touch ? n > 8 && this.stop() : n < 4 || (this.start(), this.x = e.clientX, this.y = e.clientY);
	};
	onUp = (e) => {
		if (!this.pending || e.pointerId !== this.pending.id) return;
		let t = this.dragging;
		t && (this.host.dragMove(e.clientX, e.clientY), n()), this.stop(), t && this.host.dragEnd(!0);
	};
	onCancel = (e) => {
		this.pending && e.pointerId === this.pending.id && this.cancel();
	};
	onContextMenu = (e) => {
		(this.pending?.touch || this.dragging) && e.preventDefault();
	};
	onKey = (e) => {
		e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this.cancel());
	};
}, 
// dist/internal/event-time.js
m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/, h = 864e5, g = /(Z|[+-]\d{2}:?\d{2})$/i, _ = (e) => String(e).padStart(2, "0"), v = (e) => Math.round(o(e).getTime() / h), y = (e) => a(/* @__PURE__ */ new Date(e * h)), b = /* @__PURE__ */ new Map();
function x(e, t) {
	let n = t ? b.get(t) : void 0;
	if (t && !n) try {
		b.set(t, n = new Intl.DateTimeFormat("en-CA", {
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
			date: `${t.getFullYear()}-${_(t.getMonth() + 1)}-${_(t.getDate())}`,
			minute: t.getHours() * 60 + t.getMinutes()
		};
	}
	let r = n.formatToParts(e), i = (e) => r.find((t) => t.type === e)?.value ?? "0";
	return {
		date: `${i("year")}-${i("month")}-${i("day")}`,
		minute: i("hour") % 24 * 60 + +i("minute")
	};
}
function S(e, t) {
	if (t && g.test(e ?? "")) {
		let n = Date.parse(e);
		if (Number.isFinite(n)) {
			let e = x(n, t);
			return v(e.date) * 1440 + e.minute;
		}
	}
	return function(e) {
		let t = m.exec(e ?? "");
		return t && s(t[1]) ? v(t[1]) * 1440 + t[2] * 60 + +t[3] : NaN;
	}(e);
}
function C(e) {
	let t = Math.floor(e / 1440), n = e - t * 1440;
	return `${y(t)}T${_(Math.floor(n / 60))}:${_(n % 60)}`;
}
var w = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(:\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i;
function T(e, t, n) {
	let r = s(e);
	if (r) return y(v(r) + Math.round(t / 1440));
	let i = w.exec(e ?? "");
	if (!i || !s(i[1])) return e;
	let a = i[4] ?? "", o = i[5] ?? "", c = S(e, n) + t;
	return n && o ? C(Math.round(function(e, t) {
		let n = e * 6e4;
		for (let r = 0; r < 2; r++) {
			let r = x(n, t);
			n -= (v(r.date) * 1440 + r.minute - e) * 6e4;
		}
		return n;
	}(c, n) / 6e4) + function(e) {
		if (/^z$/i.test(e)) return 0;
		let t = /^([+-])(\d{2}):?(\d{2})$/.exec(e);
		return t ? (t[1] === "-" ? -1 : 1) * (t[2] * 60 + +t[3]) : 0;
	}(o)) + a + o : C(c) + a + o;
}
export { x as a, d as c, C as i, u as l, S as n, p as o, T as r, f as s, v as t, l as u };
