import "./lit-D8x-qXgH.js";
import "./i18n-BcvrIcOe.js";
import "./if-defined-z_20pBRr.js";
import "./tokens-BXQvk0pX.js";
import "./define-BZgD7KXX.js";
import "./events-CslF_ewR.js";
import "./slots-C1eSMgXG.js";
import "./styles-DzVYD2W_.js";
import "./registry-BTiSxoP0.js";
import "./bk-icon-BOY--jt9.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./chevron-down-CpVEjEyi.js";
import "./chevron-left-BHF34JzQ.js";
import "./chevron-right-CxqvZ6TS.js";
import "./grid-BV0_DQ5v.js";
import { d as e, n as t } from "./shortcuts-CYSs3Tkf.js";
import { i as n, o as r, r as i } from "./drag-CnasiMOo.js";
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
		}, t && (this.pending.timer = window.setTimeout(() => this.start(), 300)), window.addEventListener("pointermove", this.onMove, !0), window.addEventListener("pointerup", this.onUp, !0), window.addEventListener("pointercancel", this.onCancel, !0), window.addEventListener("contextmenu", this.onContextMenu, !0), window.addEventListener("dragstart", n, !0);
	}
	cancel() {
		let e = this.dragging;
		this.stop(), e && this.host.dragEnd(!1);
	}
	start() {
		let e = this.pending;
		if (!e || this.dragging) return;
		window.clearTimeout(e.timer), e.timer = 0, this.dragging = !0, this.x = e.x, this.y = e.y, this.scrollers = this.findScrollers(), getSelection()?.removeAllRanges(), document.addEventListener("selectstart", n, !0), window.addEventListener("touchmove", n, { passive: !1 }), window.addEventListener("keydown", this.onKey, !0), this.host.dragStart(e.x, e.y);
		let t = () => {
			this.dragging && (i(this.scrollers, this.x, this.y), this.host.dragMove(this.x, this.y), this.raf = requestAnimationFrame(t));
		};
		this.raf = requestAnimationFrame(t);
	}
	stop() {
		this.pending?.timer && window.clearTimeout(this.pending.timer), this.pending = null, this.dragging = !1, cancelAnimationFrame(this.raf), window.removeEventListener("pointermove", this.onMove, !0), window.removeEventListener("pointerup", this.onUp, !0), window.removeEventListener("pointercancel", this.onCancel, !0), window.removeEventListener("contextmenu", this.onContextMenu, !0), window.removeEventListener("dragstart", n, !0), document.removeEventListener("selectstart", n, !0), window.removeEventListener("touchmove", n), window.removeEventListener("keydown", this.onKey, !0);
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
		t && (this.host.dragMove(e.clientX, e.clientY), r()), this.stop(), t && this.host.dragEnd(!0);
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
}, m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/, h = 864e5, g = /(Z|[+-]\d{2}:?\d{2})$/i, _ = (e) => String(e).padStart(2, "0"), v = (e) => Math.round(o(e).getTime() / h), y = (e) => a(/* @__PURE__ */ new Date(e * h));
function b(e) {
	let t = m.exec(e ?? "");
	return t && s(t[1]) ? v(t[1]) * 1440 + t[2] * 60 + +t[3] : NaN;
}
var x = /* @__PURE__ */ new Map();
function S(e, t) {
	let n = t ? x.get(t) : void 0;
	if (t && !n) try {
		x.set(t, n = new Intl.DateTimeFormat("en-CA", {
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
function C(e, t) {
	if (t && g.test(e ?? "")) {
		let n = Date.parse(e);
		if (Number.isFinite(n)) {
			let e = S(n, t);
			return v(e.date) * 1440 + e.minute;
		}
	}
	return b(e);
}
function w(e) {
	let t = Math.floor(e / 1440), n = e - t * 1440;
	return `${y(t)}T${_(Math.floor(n / 60))}:${_(n % 60)}`;
}
var T = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(:\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i;
function E(e) {
	if (/^z$/i.test(e)) return 0;
	let t = /^([+-])(\d{2}):?(\d{2})$/.exec(e);
	return t ? (t[1] === "-" ? -1 : 1) * (t[2] * 60 + +t[3]) : 0;
}
function D(e, t) {
	let n = e * 6e4;
	for (let r = 0; r < 2; r++) {
		let r = S(n, t);
		n -= (v(r.date) * 1440 + r.minute - e) * 6e4;
	}
	return n;
}
function O(e, t, n) {
	let r = s(e);
	if (r) return y(v(r) + Math.round(t / 1440));
	let i = T.exec(e ?? "");
	if (!i || !s(i[1])) return e;
	let a = i[4] ?? "", o = i[5] ?? "", c = C(e, n) + t;
	return n && o ? w(Math.round(D(c, n) / 6e4) + E(o)) + a + o : w(c) + a + o;
}
export { S as a, d as c, w as i, u as l, C as n, p as o, O as r, f as s, v as t, l as u };
