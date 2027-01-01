import "./look-DOEVNJBy.js";
import "./base-DaKMC_vQ.js";
import "./state-C5jUTwtS.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./common-B4VP6NqQ.js";
import { C as e, S as t, x as n } from "./parts-BT-EPJbj.js";
// dist/charts/format.js
function r(t, n, r = {}) {
	return n == null || !Number.isFinite(n) ? "–" : e(t, {
		maximumFractionDigits: Math.max(2, r.minimumFractionDigits ?? 0),
		...r
	}).format(n);
}
function i(e, n) {
	return n > 0 && n < .01 ? `<${t(e, .01)}` : t(e, n);
}
function a(t, n, r = {}) {
	let i = Math.max(...n.map(Math.abs), 0), a = n.length > 1 ? Math.abs(n[1] - n[0]) : 1;
	if (r.style === "percent") {
		let n = Math.max(0, -Math.floor(Math.log10(a * 100 || 1))), i = e(t, {
			...r,
			minimumFractionDigits: 0,
			maximumFractionDigits: n
		});
		return (e) => i.format(e);
	}
	if (i >= 1e4) {
		let n = e(t, {
			...r,
			notation: "compact",
			minimumFractionDigits: 0,
			maximumFractionDigits: 1
		});
		return (e) => n.format(e);
	}
	let o = a >= 1 ? 0 : Math.min(6, Math.ceil(-Math.log10(a) - 1e-9)), s = e(t, {
		...r,
		minimumFractionDigits: 0,
		maximumFractionDigits: Math.max(o, r.maximumFractionDigits ?? 0)
	});
	return (e) => s.format(e);
}
function o(e, t) {
	if (t === "month") {
		let t = n(e, { month: "short" }), r = n(e, {
			month: "short",
			year: "numeric"
		});
		return (e, n = 1) => (n === 0 || new Date(e).getMonth() === 0 ? r : t).format(e);
	}
	let r = n(e, t === "second" ? {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	} : t === "minute" || t === "hour" ? {
		hour: "2-digit",
		minute: "2-digit"
	} : t === "day" || t === "week" ? {
		day: "numeric",
		month: "short"
	} : { year: "numeric" });
	return (e, t = 1) => r.format(e);
}
function s(e, t, r, i = !1) {
	return Number.isFinite(t) ? n(e, r ?? (i ? {
		dateStyle: "medium",
		timeStyle: "short"
	} : { dateStyle: "medium" })).format(t) : "–";
}
export { o as a, r as i, i as n, s as r, a as t };
