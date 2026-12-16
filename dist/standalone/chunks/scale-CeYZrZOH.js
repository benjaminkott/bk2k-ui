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
function r(e, r, i = 5, a = !0, o = !1) {
	Number.isFinite(e) && Number.isFinite(r) || (e = 0, r = 1), e > r && ([e, r] = [r, e]), a && (e = Math.min(0, e), r = Math.max(0, r)), e === r && (e === 0 ? r = 1 : e > 0 ? (r = e * 2, a || (e = 0)) : (e *= 2, r = 0)), i = Math.max(1, Math.round(i));
	let s = (e) => o ? Math.max(1, Math.floor(e)) : e, c = s(t(r - e, i)), l = Math.floor(e / c) * c, u = Math.ceil(r / c) * c;
	(u - l) / c > i + 1 && (c = s(t(u - l, i - .5)), l = Math.floor(e / c) * c, u = Math.ceil(r / c) * c);
	let d = [];
	for (let e = l, t = 0; e <= u + c / 2 && t < 100; e += c, t++) d.push(n(e, c));
	return {
		min: n(l, c),
		max: n(u, c),
		step: c,
		ticks: d
	};
}
function i(e, t) {
	if (!Number.isFinite(t) || t === e.min) return e;
	let { step: r } = e;
	if (r <= 2) {
		let i = Math.max(1, Math.ceil((e.max - t) / r - 1e-9)), a = Array.from({ length: i + 1 }, (e, i) => n(t + i * r, r));
		return {
			min: t,
			max: a[i],
			step: r,
			ticks: a
		};
	}
	let i = [t, ...e.ticks.filter((e) => e - t >= r / 2)];
	return {
		min: t,
		max: Math.max(e.max, t),
		step: r,
		ticks: i
	};
}
function a(e, t) {
	let [n, r] = t, i = e > 0 ? (r - n) / e : 0;
	return {
		width: i,
		start: (e) => n + e * i,
		center: (e) => n + (e + .5) * i
	};
}
var o = 1e3, s = 60 * o, c = 60 * s, l = 24 * c, u = [
	{
		unit: "second",
		step: 1,
		ms: o
	},
	{
		unit: "second",
		step: 15,
		ms: 15 * o
	},
	{
		unit: "second",
		step: 30,
		ms: 30 * o
	},
	{
		unit: "minute",
		step: 1,
		ms: s
	},
	{
		unit: "minute",
		step: 5,
		ms: 5 * s
	},
	{
		unit: "minute",
		step: 15,
		ms: 15 * s
	},
	{
		unit: "minute",
		step: 30,
		ms: 30 * s
	},
	{
		unit: "hour",
		step: 1,
		ms: c
	},
	{
		unit: "hour",
		step: 3,
		ms: 3 * c
	},
	{
		unit: "hour",
		step: 6,
		ms: 6 * c
	},
	{
		unit: "hour",
		step: 12,
		ms: 12 * c
	},
	{
		unit: "day",
		step: 1,
		ms: l
	},
	{
		unit: "day",
		step: 2,
		ms: 2 * l
	},
	{
		unit: "week",
		step: 1,
		ms: 7 * l
	},
	{
		unit: "month",
		step: 1,
		ms: 30.44 * l
	},
	{
		unit: "month",
		step: 3,
		ms: 91.3 * l
	},
	{
		unit: "month",
		step: 6,
		ms: 182.6 * l
	},
	{
		unit: "year",
		step: 1,
		ms: 365.25 * l
	}
];
function d(e, { unit: t, step: n }) {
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
function f(e, { unit: t, step: n }) {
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
function p(e, n, r = 5) {
	if (!(n > e)) return {
		ticks: Number.isFinite(e) ? [e] : [],
		unit: "day"
	};
	let i = (n - e) / Math.max(1, r), a = i > 365.25 * l ? function(e) {
		let n = t(e / (365.25 * l), 1);
		return {
			unit: "year",
			step: Math.max(1, Math.round(n)),
			ms: Math.max(1, Math.round(n)) * 365.25 * l
		};
	}(i) : u.reduce((e, t) => Math.abs(Math.log(t.ms / i)) < Math.abs(Math.log(e.ms / i)) ? t : e), o = [], s = d(e, a);
	s.getTime() < e && (s = f(s, a));
	for (let e = 0; s.getTime() <= n && e < 200; e++, s = f(s, a)) o.push(s.getTime());
	return {
		ticks: o,
		unit: a.unit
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
export { r as a, t as i, e as n, i as o, m as r, p as s, a as t };
