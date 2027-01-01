import "./look-DOEVNJBy.js";
import { t } from "./i18n-yWptGl5P.js";
import { c } from "./base-s3v2ML2a.js";
// dist/i18n/parts/en/charts/summary.js
c("en", "charts/summary", {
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
});
// dist/charts/summary.js
function n(c, n, r, i, a = "up") {
	let o = r.filter((t) => t.value !== null);
	if (!o.length) return "";
	let s = o[0], e = o[o.length - 1];
	if (a === "down") {
		let r = o.reduce((t, c) => c.value < t.value ? c : t, s), a = e.value < s.value ? "chartSummaryBetter" : e.value > s.value ? "chartSummaryWorse" : "chartSummaryFlat";
		return t(c, a, {
			label: n,
			first: i(s.value),
			last: i(e.value),
			from: s.at,
			to: e.at,
			best: i(r.value),
			bestAt: r.at
		});
	}
	let l = o.reduce((t, c) => c.value > t.value ? c : t, s), u = e.value > s.value ? "chartSummaryUp" : e.value < s.value ? "chartSummaryDown" : "chartSummaryFlat";
	return t(c, u, {
		label: n,
		first: i(s.value),
		last: i(e.value),
		from: s.at,
		to: e.at,
		max: i(l.value),
		maxAt: l.at
	});
}
function r(c, n, r, i) {
	let a = r.filter((t) => t.value !== null);
	if (!a.length) return "";
	let o = a.reduce((t, c) => c.value > t.value ? c : t, a[0]), s = a.reduce((t, c) => c.value < t.value ? c : t, a[0]);
	return t(c, "chartSummaryCategories", {
		label: n,
		count: a.length,
		top: o.name,
		max: i(o.value),
		bottom: s.name,
		min: i(s.value)
	});
}
function i(c, n, r, i) {
	let a = r - n;
	return a ? t(c, a > 0 ? "chartBetter" : "chartWorse", { change: i(Math.abs(a)) }) : t(c, "statFlat");
}
function a(t, c, n, r) {
	let i = c - n;
	return n ? new Intl.NumberFormat(t, {
		style: "percent",
		maximumFractionDigits: 1,
		signDisplay: "exceptZero"
	}).format(i / Math.abs(n)) : `${i > 0 ? "+" : ""}${r(i)}`;
}
export { n as i, a as n, i as r, r as t };
