import "./lit-D8x-qXgH.js";
import { t as e } from "./i18n-BoL_HsaT.js";
import { c as t, l as n } from "./i18n-BcvrIcOe.js";
// dist/i18n/parts/load/charts/summary.js
n("en", "charts/summary", {
	chartBetter: "{change} better",
	chartSummaryBetter: "{label} improved from {first} to {last} between {from} and {to}. Best: {best} ({bestAt}).",
	chartSummaryCategories: {
		one: "{label}: one category, {top} with {max}.",
		other: "{label}: {count} categories. Highest: {top} ({max}). Lowest: {bottom} ({min}).",
		by: "count"
	},
	chartSummaryDown: "{label} fell from {first} to {last} between {from} and {to}. Highest: {max} ({maxAt}).",
	chartSummaryFlat: "{label} did not change. It was {last} between {from} and {to}.",
	chartSummaryUp: "{label} rose from {first} to {last} between {from} and {to}. Highest: {max} ({maxAt}).",
	chartSummaryWorse: "{label} worsened from {first} to {last} between {from} and {to}. Best: {best} ({bestAt}).",
	chartWorse: "{change} worse",
	statFlat: "No change"
}), t("charts/summary", { de: () => import("./summary-CjhkfORp.js") });
// dist/charts/summary.js
function r(t, n, r, i, a = "up") {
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
function i(t, n, r, i) {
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
function a(t, n, r, i) {
	let a = r - n;
	return a ? e(t, a > 0 ? "chartBetter" : "chartWorse", { change: i(Math.abs(a)) }) : e(t, "statFlat");
}
function o(e, t, n, r) {
	let i = t - n;
	return n ? new Intl.NumberFormat(e, {
		style: "percent",
		maximumFractionDigits: 1,
		signDisplay: "exceptZero"
	}).format(i / Math.abs(n)) : `${i > 0 ? "+" : ""}${r(i)}`;
}
export { r as i, o as n, a as r, i as t };
