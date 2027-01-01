import "./look-DOEVNJBy.js";
import "./base-DaKMC_vQ.js";
import "./state-C5jUTwtS.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./common-B4VP6NqQ.js";
import { C as e, b as t, x as n, y as r } from "./parts-BT-EPJbj.js";
// dist/format.js
var i = 1e3, a = 60 * i, o = 60 * a, s = 24 * o, c = 7 * s, l = 30.44 * s, u = 365.25 * s;
function d() {
	return globalThis.document?.documentElement.lang || "en";
}
function f(e) {
	if (e == null || e === "") return;
	let t = e instanceof Date ? e : new Date(typeof e == "string" && /^\d+$/.test(e) ? Number(e) : e);
	return Number.isNaN(t.getTime()) ? void 0 : t;
}
var p = (e, n, r) => t(`rtf|${e}|${n}|${r}`, () => new Intl.RelativeTimeFormat(e, {
	numeric: n,
	style: r
}));
function m(e) {
	let t = Math.abs(e), n = (t, n) => ({
		value: Math.round(e / t) || 0,
		unit: n
	});
	return t < 45 * i ? {
		value: Math.round(e / i) || 0,
		unit: "second"
	} : t < 45 * a ? n(a, "minute") : t < 22 * o ? n(o, "hour") : t < 6.5 * s ? n(s, "day") : t < 26 * s ? n(c, "week") : t < 11 * l ? n(l, "month") : n(u, "year");
}
function h(e, t = {}) {
	let n = f(e);
	if (!n) return "";
	let r = t.numeric ?? "auto", { value: i, unit: a } = m(n.getTime() - (t.now ?? Date.now()));
	return a === "second" && r === "auto" && (i = 0), p(t.locale ?? d(), r, t.style ?? "long").format(i, a);
}
var g = [
	["days", s],
	["hours", o],
	["minutes", a],
	["seconds", i]
];
function _(n, r = {}) {
	if (!Number.isFinite(n)) return "";
	let a = r.locale ?? d(), o = r.style ?? "short", s = Math.round(Math.abs(n) / i) * i, c = {};
	if (o === "digital") for (let [e, t] of g.slice(1)) c[e] = Math.floor(s / t), s -= c[e] * t;
	else {
		let e = Math.max(1, r.units ?? 2), t = g.findIndex(([, e]) => s >= e);
		if (t < 0) c.seconds = 0;
		else for (let [n, r] of g.slice(t, t + e)) {
			let e = Math.floor(s / r);
			s -= e * r, e && (c[n] = e);
		}
	}
	let l = Intl.DurationFormat, u = o !== "digital" && c.seconds === 0 && Object.keys(c).length === 1;
	if (l && !u) return t(`df|${a}|${o}`, () => new l(a, { style: o })).format(c);
	if (o === "digital") {
		let e = (e = 0) => String(e).padStart(2, "0");
		return `${c.hours ?? 0}:${e(c.minutes)}:${e(c.seconds)}`;
	}
	let f = o === "long" ? "long" : o === "narrow" ? "narrow" : "short";
	return Object.entries(c).map(([t, n]) => e(a, {
		style: "unit",
		unit: t.slice(0, -1),
		unitDisplay: f
	}).format(n)).join(o === "narrow" ? " " : ", ");
}
function v(t, n = {}) {
	let r = n.rate && n.rate > 0 ? n.rate : 1;
	if (!Number.isFinite(t)) return "";
	let i = (e) => String(e).padStart(2, "0"), a = Math.abs(t);
	if ((n.style ?? (r > 1 ? "frames" : "clock")) === "frames") {
		let e = Math.max(1, Math.round(r)), n = Math.floor(a + 1e-6), o = Math.floor(n / e), s = String(n % e).padStart(Math.max(2, String(e - 1).length), "0");
		return `${t < 0 && n ? "-" : ""}${Math.floor(o / 3600)}:${i(Math.floor(o / 60) % 60)}:${i(o % 60)}:${s}`;
	}
	let { locale: o = d(), digits: s = 2 } = n, c = 10 ** s, l = Math.round(a / r * c), u = Math.floor(l / c), f = Math.floor(u / 3600), p = Math.floor(u / 60) % 60, m = (t, n, r = 0) => e(o, {
		minimumIntegerDigits: n,
		minimumFractionDigits: r,
		maximumFractionDigits: r,
		useGrouping: !1
	}).format(t), h = m((l - Math.floor(u / 60) * 60 * c) / c, 2, s);
	return `${t < 0 && l ? "-" : ""}${f ? `${m(f, 1)}:${m(p, 2)}` : m(p, 1)}:${h}`;
}
function y(t, n = {}) {
	let { locale: r = d(), ...i } = n;
	return Number.isFinite(t) ? e(r, i).format(t) : "";
}
function b(t, n = {}) {
	let r = n.locale ?? d(), i = n.display ?? "short", a = n.maximumFractionDigits ?? 1;
	return e(r, {
		notation: "compact",
		compactDisplay: i,
		maximumFractionDigits: a
	}).format(t);
}
function x(e, t = {}) {
	let r = f(e);
	if (!r) return "";
	let { locale: i = d(), ...a } = t;
	return a.timeZoneName && (a.dateStyle || a.timeStyle) ? function(e, t, r) {
		let { dateStyle: i, timeStyle: a, timeZoneName: o, ...s } = r, c = n(t, {
			...s,
			timeZoneName: o
		}).formatToParts(e).find((e) => e.type === "timeZoneName")?.value ?? "";
		if (!a) return `${n(t, {
			...s,
			dateStyle: i
		}).format(e)} ${c}`;
		let l = a === "short" ? "short" : "medium", u = n(t, {
			...s,
			timeStyle: l
		}).format(e), d = n(t, {
			...s,
			timeStyle: "medium"
		}).format(e), f = n(t, {
			...s,
			timeStyle: "long"
		}).formatToParts(e).map((e) => e.type === "timeZoneName" ? c : e.value).join(""), p = f.includes(d) ? f.replace(d, () => u) : `${u} ${c}`;
		return i ? n(t, {
			...s,
			dateStyle: i,
			timeStyle: l
		}).format(e).replace(u, () => p) : p;
	}(r, i, a) : n(i, Object.keys(a).length ? a : {
		dateStyle: "medium",
		timeStyle: "short"
	}).format(r);
}
function S(e, t, i = {}) {
	let a = f(e), o = f(t);
	if (!a || !o) return "";
	let { locale: s = d(), ...c } = i, l = [e, t].every((e) => typeof e == "string" && r.test(e)), { timeZone: u, ...p } = c;
	return n(s, {
		...Object.keys(p).length ? p : { dateStyle: "medium" },
		timeZone: l ? "UTC" : u
	}).formatRange(a, o);
}
var C = [
	"byte",
	"kilobyte",
	"megabyte",
	"gigabyte",
	"terabyte"
];
function w(t, n = {}) {
	let r = n.locale ?? d(), i = Math.max(0, t), a = 0;
	for (; i >= 1e3 && a < C.length - 1;) i /= 1e3, a++;
	let o = (t) => e(r, {
		style: "unit",
		unit: C[t],
		unitDisplay: "short",
		maximumFractionDigits: +!!t
	});
	return a ? o(a).format(i) : o(1).formatToParts(i).map((e) => e.type === "unit" ? e.value.replace(/^k/i, "") : e.value).join("");
}
function T(e, t = {}) {
	let r = f(e);
	if (!r) return "";
	let i = n("en-CA", {
		timeZone: t.timeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hourCycle: "h23"
	}).formatToParts(r), a = (e) => i.find((t) => t.type === e)?.value ?? "00", o = `${a("hour")}:${a("minute")}`;
	return `${a("year")}-${a("month")}-${a("day")}T${a("second") === "00" ? o : `${o}:${a("second")}`}`;
}
export { _ as a, v as c, T as d, x as i, m as l, b as n, y as o, S as r, h as s, w as t, f as u };
