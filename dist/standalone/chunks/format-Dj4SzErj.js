// dist/format.js
var e = 1e3, t = 60 * e, n = 60 * t, r = 24 * n, i = 7 * r, a = 30.44 * r, o = 365.25 * r;
function s() {
	return globalThis.document?.documentElement.lang || "en";
}
function c(e) {
	if (e == null || e === "") return;
	let t = e instanceof Date ? e : new Date(typeof e == "string" && /^\d+$/.test(e) ? Number(e) : e);
	return Number.isNaN(t.getTime()) ? void 0 : t;
}
var l = /* @__PURE__ */ new Map();
function u(e, t) {
	let n = l.get(e);
	return n || l.set(e, n = t()), n;
}
var d = (e, t, n) => u(`rtf|${e}|${t}|${n}`, () => new Intl.RelativeTimeFormat(e, {
	numeric: t,
	style: n
}));
function f(s) {
	let c = Math.abs(s), l = (e, t) => ({
		value: Math.round(s / e) || 0,
		unit: t
	});
	return c < 45 * e ? {
		value: Math.round(s / e) || 0,
		unit: "second"
	} : c < 45 * t ? l(t, "minute") : c < 22 * n ? l(n, "hour") : c < 6.5 * r ? l(r, "day") : c < 26 * r ? l(i, "week") : c < 11 * a ? l(a, "month") : l(o, "year");
}
function p(e, t = {}) {
	let n = c(e);
	if (!n) return "";
	let r = t.numeric ?? "auto", { value: i, unit: a } = f(n.getTime() - (t.now ?? Date.now()));
	return a === "second" && r === "auto" && (i = 0), d(t.locale ?? s(), r, t.style ?? "long").format(i, a);
}
var m = [
	["days", r],
	["hours", n],
	["minutes", t],
	["seconds", e]
];
function h(t, n = {}) {
	if (!Number.isFinite(t)) return "";
	let r = n.locale ?? s(), i = n.style ?? "short", a = Math.round(Math.abs(t) / e) * e, o = {};
	if (i === "digital") for (let [e, t] of m.slice(1)) o[e] = Math.floor(a / t), a -= o[e] * t;
	else {
		let e = Math.max(1, n.units ?? 2), t = m.findIndex(([, e]) => a >= e);
		if (t < 0) o.seconds = 0;
		else for (let [n, r] of m.slice(t, t + e)) {
			let e = Math.floor(a / r);
			a -= e * r, e && (o[n] = e);
		}
	}
	let c = Intl.DurationFormat, l = i !== "digital" && o.seconds === 0 && Object.keys(o).length === 1;
	if (c && !l) return u(`df|${r}|${i}`, () => new c(r, { style: i })).format(o);
	if (i === "digital") {
		let e = (e = 0) => String(e).padStart(2, "0");
		return `${o.hours ?? 0}:${e(o.minutes)}:${e(o.seconds)}`;
	}
	let d = i === "long" ? "long" : i === "narrow" ? "narrow" : "short";
	return Object.entries(o).map(([e, t]) => u(`nf|${r}|${e}|${d}`, () => new Intl.NumberFormat(r, {
		style: "unit",
		unit: e.slice(0, -1),
		unitDisplay: d
	})).format(t)).join(i === "narrow" ? " " : ", ");
}
function g(e, t = {}) {
	let n = t.locale ?? s(), r = t.display ?? "short", i = t.maximumFractionDigits ?? 1;
	return u(`cn|${n}|${r}|${i}`, () => new Intl.NumberFormat(n, {
		notation: "compact",
		compactDisplay: r,
		maximumFractionDigits: i
	})).format(e);
}
function _(e, t = {}) {
	let n = c(e);
	if (!n) return "";
	let { locale: r, ...i } = t, a = Object.keys(i).length ? i : {
		dateStyle: "medium",
		timeStyle: "short"
	};
	return u(`dtf|${r ?? s()}|${JSON.stringify(a)}`, () => new Intl.DateTimeFormat(r ?? s(), a)).format(n);
}
var v = [
	"byte",
	"kilobyte",
	"megabyte",
	"gigabyte"
];
function y(e, t = {}) {
	let n = t.locale ?? s(), r = Math.max(0, e), i = 0;
	for (; r >= 1e3 && i < v.length - 1;) r /= 1e3, i++;
	let a = (e) => u(`nf-b|${n}|${e}`, () => new Intl.NumberFormat(n, {
		style: "unit",
		unit: v[e],
		unitDisplay: "short",
		maximumFractionDigits: +!!e
	}));
	return i ? a(i).format(r) : a(1).formatToParts(r).map((e) => e.type === "unit" ? e.value.replace(/^k/i, "") : e.value).join("");
}
function b(e, t = {}) {
	let n = c(e);
	if (!n) return "";
	let r = u(`dtl|${t.timeZone ?? ""}`, () => new Intl.DateTimeFormat("en-CA", {
		timeZone: t.timeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hourCycle: "h23"
	})).formatToParts(n), i = (e) => r.find((t) => t.type === e)?.value ?? "00", a = `${i("hour")}:${i("minute")}`;
	return `${i("year")}-${i("month")}-${i("day")}T${i("second") === "00" ? a : `${a}:${i("second")}`}`;
}
export { p as a, b as c, h as i, g as n, f as o, _ as r, c as s, y as t };
