import { t as e } from "./i18n-Csf_c5bL.js";
// dist/charts/summary.js
function t(t, n, r, i) {
	let a = r.filter((e) => e.value !== null);
	if (!a.length) return "";
	let o = a[0], s = a[a.length - 1], c = a.reduce((e, t) => t.value > e.value ? t : e, o), l = s.value > o.value ? "chartSummaryUp" : s.value < o.value ? "chartSummaryDown" : "chartSummaryFlat";
	return e(t, l, {
		label: n,
		first: i(o.value),
		last: i(s.value),
		from: o.at,
		to: s.at,
		max: i(c.value),
		maxAt: c.at
	});
}
function n(t, n, r, i) {
	let a = r.filter((e) => e.value !== null);
	if (!a.length) return "";
	let o = a.reduce((e, t) => t.value > e.value ? t : e, a[0]), s = a.reduce((e, t) => t.value < e.value ? t : e, a[0]);
	return e(t, "chartSummaryCategories", {
		label: n,
		count: a.length,
		top: o.name,
		max: i(o.value),
		bottom: s.name,
		min: i(s.value)
	});
}
function r(e, t, n, r) {
	let i = t - n;
	return n ? new Intl.NumberFormat(e, {
		style: "percent",
		maximumFractionDigits: 1,
		signDisplay: "exceptZero"
	}).format(i / Math.abs(n)) : `${i > 0 ? "+" : ""}${r(i)}`;
}
export { r as n, t as r, n as t };
