// dist/charts/scale.js
function e(e, t) {
	let [n, r] = e, [i, a] = t, o = r === n ? 0 : (a - i) / (r - n), s = ((e) => i + (e - n) * o);
	return s.domain = e, s.range = t, s.invert = (e) => o ? n + (e - i) / o : n, s;
}
function t(e, t) {
	if (!(e > 0) || !(t > 0)) return 1;
	let n = e / t, r = 10 ** Math.floor(Math.log10(n)), i = n / r;
	return (i <= 1 ? 1 : i <= 2 ? 2 : i <= 2.5 ? 2.5 : i <= 5 ? 5 : 10) * r;
}
var n = (e, t) => {
	let n = Math.max(0, -Math.floor(Math.log10(t)) + 2);
	return Number(e.toFixed(Math.min(20, n)));
};
function r(e, r, i = 5, a = !0) {
	Number.isFinite(e) && Number.isFinite(r) || (e = 0, r = 1), e > r && ([e, r] = [r, e]), a && (e = Math.min(0, e), r = Math.max(0, r)), e === r && (e === 0 ? r = 1 : e > 0 ? (r = e * 2, a || (e = 0)) : (e *= 2, r = 0)), i = Math.max(1, Math.round(i));
	let o = t(r - e, i), s = Math.floor(e / o) * o, c = Math.ceil(r / o) * o;
	(c - s) / o > i + 1 && (o = t(c - s, i - .5), s = Math.floor(e / o) * o, c = Math.ceil(r / o) * o);
	let l = [];
	for (let e = s, t = 0; e <= c + o / 2 && t < 100; e += o, t++) l.push(n(e, o));
	return {
		min: n(s, o),
		max: n(c, o),
		step: o,
		ticks: l
	};
}
function i(e, t) {
	let [n, r] = t, i = e > 0 ? (r - n) / e : 0;
	return {
		width: i,
		start: (e) => n + e * i,
		center: (e) => n + (e + .5) * i
	};
}
var a = 1e3, o = 60 * a, s = 60 * o, c = 24 * s, l = [
	{
		unit: "second",
		step: 1,
		ms: a
	},
	{
		unit: "second",
		step: 15,
		ms: 15 * a
	},
	{
		unit: "second",
		step: 30,
		ms: 30 * a
	},
	{
		unit: "minute",
		step: 1,
		ms: o
	},
	{
		unit: "minute",
		step: 5,
		ms: 5 * o
	},
	{
		unit: "minute",
		step: 15,
		ms: 15 * o
	},
	{
		unit: "minute",
		step: 30,
		ms: 30 * o
	},
	{
		unit: "hour",
		step: 1,
		ms: s
	},
	{
		unit: "hour",
		step: 3,
		ms: 3 * s
	},
	{
		unit: "hour",
		step: 6,
		ms: 6 * s
	},
	{
		unit: "hour",
		step: 12,
		ms: 12 * s
	},
	{
		unit: "day",
		step: 1,
		ms: c
	},
	{
		unit: "day",
		step: 2,
		ms: 2 * c
	},
	{
		unit: "week",
		step: 1,
		ms: 7 * c
	},
	{
		unit: "month",
		step: 1,
		ms: 30.44 * c
	},
	{
		unit: "month",
		step: 3,
		ms: 91.3 * c
	},
	{
		unit: "month",
		step: 6,
		ms: 182.6 * c
	},
	{
		unit: "year",
		step: 1,
		ms: 365.25 * c
	}
];
function u(e, { unit: t, step: n }) {
	let r = new Date(e);
	switch (t) {
		case "second":
			r.setMilliseconds(0), r.setSeconds(Math.floor(r.getSeconds() / n) * n);
			break;
		case "minute":
			r.setSeconds(0, 0), r.setMinutes(Math.floor(r.getMinutes() / n) * n);
			break;
		case "hour":
			r.setMinutes(0, 0, 0), r.setHours(Math.floor(r.getHours() / n) * n);
			break;
		case "day":
			r.setHours(0, 0, 0, 0);
			break;
		case "week":
			r.setHours(0, 0, 0, 0), r.setDate(r.getDate() - (r.getDay() + 6) % 7);
			break;
		case "month":
			r.setHours(0, 0, 0, 0), r.setDate(1), r.setMonth(Math.floor(r.getMonth() / n) * n);
			break;
		case "year": r.setHours(0, 0, 0, 0), r.setMonth(0, 1), r.setFullYear(Math.floor(r.getFullYear() / n) * n);
	}
	return r;
}
function d(e, { unit: t, step: n }) {
	let r = new Date(e);
	switch (t) {
		case "second":
			r.setSeconds(r.getSeconds() + n);
			break;
		case "minute":
			r.setMinutes(r.getMinutes() + n);
			break;
		case "hour":
			r.setHours(r.getHours() + n);
			break;
		case "day":
			r.setDate(r.getDate() + n);
			break;
		case "week":
			r.setDate(r.getDate() + 7 * n);
			break;
		case "month":
			r.setMonth(r.getMonth() + n);
			break;
		case "year": r.setFullYear(r.getFullYear() + n);
	}
	return r;
}
function f(e, t, n = 5) {
	if (!(t > e)) return {
		ticks: Number.isFinite(e) ? [e] : [],
		unit: "day"
	};
	let r = (t - e) / Math.max(1, n), i = r > 365.25 * c ? p(r) : l.reduce((e, t) => Math.abs(Math.log(t.ms / r)) < Math.abs(Math.log(e.ms / r)) ? t : e), a = [], o = u(e, i);
	o.getTime() < e && (o = d(o, i));
	for (let e = 0; o.getTime() <= t && e < 200; e++, o = d(o, i)) a.push(o.getTime());
	return {
		ticks: a,
		unit: i.unit
	};
}
function p(e) {
	let n = t(e / (365.25 * c), 1);
	return {
		unit: "year",
		step: Math.max(1, Math.round(n)),
		ms: Math.max(1, Math.round(n)) * 365.25 * c
	};
}
function m(e, t) {
	if (!e.length) return -1;
	let n = 0, r = e.length - 1;
	for (; r - n > 1;) {
		let i = n + r >> 1;
		e[i] < t ? n = i : r = i;
	}
	return Math.abs(e[n] - t) <= Math.abs(e[r] - t) ? n : r;
}
export { r as a, t as i, e as n, f as o, m as r, i as t };
