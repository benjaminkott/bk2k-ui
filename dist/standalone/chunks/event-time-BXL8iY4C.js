import "./lit-CE6ENMV5.js";
import "./if-defined-Jy3ojgpy.js";
import "./tokens-DZe6--6p.js";
import "./define-BzWimtG1.js";
import "./events-CslF_ewR.js";
import "./slots-B-7Hzpj4.js";
import "./styles-BzahBZEO.js";
import "./i18n-CJFnqjZe.js";
import "./registry-BWY8tU_Q.js";
import "./bk-icon-CDEzmyIB.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./chevron-down-EqO1rUOU.js";
import "./chevron-left-C4-IZ6bC.js";
import "./chevron-right-C5EFg70Y.js";
import "./grid-C88MnI00.js";
import { fromUtc as e, utc as t, validIso as n } from "../bk-calendar.js";
// dist/internal/event-time.js
var r = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/, i = 864e5, a = /(Z|[+-]\d{2}:?\d{2})$/i, o = (e) => String(e).padStart(2, "0"), s = (e) => Math.round(t(e).getTime() / i), c = (t) => e(/* @__PURE__ */ new Date(t * i)), l = /* @__PURE__ */ new Map();
function u(e, t) {
	let n = t ? l.get(t) : void 0;
	if (t && !n) try {
		l.set(t, n = new Intl.DateTimeFormat("en-CA", {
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
			date: `${t.getFullYear()}-${o(t.getMonth() + 1)}-${o(t.getDate())}`,
			minute: t.getHours() * 60 + t.getMinutes()
		};
	}
	let r = n.formatToParts(e), i = (e) => r.find((t) => t.type === e)?.value ?? "0";
	return {
		date: `${i("year")}-${i("month")}-${i("day")}`,
		minute: i("hour") % 24 * 60 + +i("minute")
	};
}
function d(e, t) {
	if (t && a.test(e ?? "")) {
		let n = Date.parse(e);
		if (Number.isFinite(n)) {
			let e = u(n, t);
			return s(e.date) * 1440 + e.minute;
		}
	}
	return function(e) {
		let t = r.exec(e ?? "");
		return t && n(t[1]) ? s(t[1]) * 1440 + t[2] * 60 + +t[3] : NaN;
	}(e);
}
function f(e) {
	let t = Math.floor(e / 1440), n = e - t * 1440;
	return `${c(t)}T${o(Math.floor(n / 60))}:${o(n % 60)}`;
}
var p = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(:\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i;
function m(e, t, r) {
	let i = n(e);
	if (i) return c(s(i) + Math.round(t / 1440));
	let a = p.exec(e ?? "");
	if (!a || !n(a[1])) return e;
	let o = a[4] ?? "", l = a[5] ?? "", m = d(e, r) + t;
	return r && l ? f(Math.round(function(e, t) {
		let n = e * 6e4;
		for (let r = 0; r < 2; r++) {
			let r = u(n, t);
			n -= (s(r.date) * 1440 + r.minute - e) * 6e4;
		}
		return n;
	}(m, r) / 6e4) + function(e) {
		if (/^z$/i.test(e)) return 0;
		let t = /^([+-])(\d{2}):?(\d{2})$/.exec(e);
		return t ? (t[1] === "-" ? -1 : 1) * (t[2] * 60 + +t[3]) : 0;
	}(l)) + o + l : f(m) + o + l;
}
export { u as a, f as i, d as n, m as r, s as t };
