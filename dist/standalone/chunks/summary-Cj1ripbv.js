import "./lit-CE6ENMV5.js";
import { t } from "./i18n-DjerCMi3.js";
import { c, l } from "./i18n-D3y5_9G0.js";
// dist/i18n/parts/load/charts/summary.js
l("en", "charts/summary", {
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
}), c("charts/summary", { de: () => import("./summary-_9xpObVz.js") });
// dist/charts/summary.js
function r(c, l, r, i, a = "up") {
	let o = r.filter((t) => t.value !== null);
	if (!o.length) return "";
	let s = o[0], e = o[o.length - 1];
	if (a === "down") {
		let r = o.reduce((t, c) => c.value < t.value ? c : t, s), a = e.value < s.value ? "chartSummaryBetter" : e.value > s.value ? "chartSummaryWorse" : "chartSummaryFlat";
		return t(c, a, {
			label: l,
			first: i(s.value),
			last: i(e.value),
			from: s.at,
			to: e.at,
			best: i(r.value),
			bestAt: r.at
		});
	}
	let n = o.reduce((t, c) => c.value > t.value ? c : t, s), u = e.value > s.value ? "chartSummaryUp" : e.value < s.value ? "chartSummaryDown" : "chartSummaryFlat";
	return t(c, u, {
		label: l,
		first: i(s.value),
		last: i(e.value),
		from: s.at,
		to: e.at,
		max: i(n.value),
		maxAt: n.at
	});
}
function i(c, l, r, i) {
	let a = r.filter((t) => t.value !== null);
	if (!a.length) return "";
	let o = a.reduce((t, c) => c.value > t.value ? c : t, a[0]), s = a.reduce((t, c) => c.value < t.value ? c : t, a[0]);
	return t(c, "chartSummaryCategories", {
		label: l,
		count: a.length,
		top: o.name,
		max: i(o.value),
		bottom: s.name,
		min: i(s.value)
	});
}
function a(c, l, r, i) {
	let a = r - l;
	return a ? t(c, a > 0 ? "chartBetter" : "chartWorse", { change: i(Math.abs(a)) }) : t(c, "statFlat");
}
function o(t, c, l, r) {
	let i = c - l;
	return l ? new Intl.NumberFormat(t, {
		style: "percent",
		maximumFractionDigits: 1,
		signDisplay: "exceptZero"
	}).format(i / Math.abs(l)) : `${i > 0 ? "+" : ""}${r(i)}`;
}
export { r as i, o as n, a as r, i as t };
