import { t as e } from "./i18n-CuefFgPb.js";
// dist/charts/summary.js
function t(t, n, r, i, a = "up") {
	let o = r.filter((e) => e.value !== null);
	if (!o.length) return "";
	let s = o[0], c = o[o.length - 1];
	if (a === "down") {
		let r = o.reduce((e, t) => t.value < e.value ? t : e, s), a = c.value < s.value ? "chartSummaryBetter" : c.value > s.value ? "chartSummaryWorse" : "chartSummaryFlat";
		return e(t, a, {
			label: n,
			first: i(s.value),
			last: i(c.value),
			from: s.at,
			to: c.at,
			best: i(r.value),
			bestAt: r.at
		});
	}
	let l = o.reduce((e, t) => t.value > e.value ? t : e, s), u = c.value > s.value ? "chartSummaryUp" : c.value < s.value ? "chartSummaryDown" : "chartSummaryFlat";
	return e(t, u, {
		label: n,
		first: i(s.value),
		last: i(c.value),
		from: s.at,
		to: c.at,
		max: i(l.value),
		maxAt: l.at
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
function r(t, n, r, i) {
	let a = r - n;
	return a ? e(t, a > 0 ? "chartBetter" : "chartWorse", { change: i(Math.abs(a)) }) : e(t, "statFlat");
}
function i(e, t, n, r) {
	let i = t - n;
	return n ? new Intl.NumberFormat(e, {
		style: "percent",
		maximumFractionDigits: 1,
		signDisplay: "exceptZero"
	}).format(i / Math.abs(n)) : `${i > 0 ? "+" : ""}${r(i)}`;
}
export { t as i, i as n, r, n as t };
