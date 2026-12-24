import { a as e, i, r } from "./intl-B_XMJ9rF.js";
// dist/charts/format.js
function n(i, r, n = {}) {
	return r == null || !Number.isFinite(r) ? "–" : e(i, {
		maximumFractionDigits: Math.max(2, n.minimumFractionDigits ?? 0),
		...n
	}).format(r);
}
function t(e, r) {
	return r > 0 && r < .01 ? `<${i(e, .01)}` : i(e, r);
}
function a(i, r, n = {}) {
	let t = Math.max(...r.map(Math.abs), 0), a = r.length > 1 ? Math.abs(r[1] - r[0]) : 1;
	if (n.style === "percent") {
		let r = Math.max(0, -Math.floor(Math.log10(a * 100 || 1))), t = e(i, {
			...n,
			minimumFractionDigits: 0,
			maximumFractionDigits: r
		});
		return (e) => t.format(e);
	}
	if (t >= 1e4) {
		let r = e(i, {
			...n,
			notation: "compact",
			minimumFractionDigits: 0,
			maximumFractionDigits: 1
		});
		return (e) => r.format(e);
	}
	let o = a >= 1 ? 0 : Math.min(6, Math.ceil(-Math.log10(a) - 1e-9)), s = e(i, {
		...n,
		minimumFractionDigits: 0,
		maximumFractionDigits: Math.max(o, n.maximumFractionDigits ?? 0)
	});
	return (e) => s.format(e);
}
function o(e, i) {
	if (i === "month") {
		let i = r(e, { month: "short" }), n = r(e, {
			month: "short",
			year: "numeric"
		});
		return (e, r = 1) => (r === 0 || new Date(e).getMonth() === 0 ? n : i).format(e);
	}
	let n = r(e, i === "second" ? {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	} : i === "minute" || i === "hour" ? {
		hour: "2-digit",
		minute: "2-digit"
	} : i === "day" || i === "week" ? {
		day: "numeric",
		month: "short"
	} : { year: "numeric" });
	return (e, i = 1) => n.format(e);
}
function s(e, i, n, t = !1) {
	return Number.isFinite(i) ? r(e, n ?? (t ? {
		dateStyle: "medium",
		timeStyle: "short"
	} : { dateStyle: "medium" })).format(i) : "–";
}
export { o as a, n as i, t as n, s as r, a as t };
