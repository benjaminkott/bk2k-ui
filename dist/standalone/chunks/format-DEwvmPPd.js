// dist/charts/format.js
var e = /* @__PURE__ */ new Map();
function t(t, n) {
	let r = `n|${t}|${JSON.stringify(n)}`, i = e.get(r);
	if (!i) {
		try {
			i = new Intl.NumberFormat(t, n);
		} catch {
			i = new Intl.NumberFormat("en", n);
		}
		e.set(r, i);
	}
	return i;
}
function n(t, n) {
	let r = `d|${t}|${JSON.stringify(n)}`, i = e.get(r);
	if (!i) {
		try {
			i = new Intl.DateTimeFormat(t, n);
		} catch {
			i = new Intl.DateTimeFormat("en", n);
		}
		e.set(r, i);
	}
	return i;
}
function r(e, n, r = {}) {
	return n == null || !Number.isFinite(n) ? "–" : t(e, {
		maximumFractionDigits: Math.max(2, r.minimumFractionDigits ?? 0),
		...r
	}).format(n);
}
function i(e, t) {
	return t > 0 && t < .01 ? `<${a(e, .01)}` : a(e, t);
}
function a(e, n, r = 0) {
	return t(e, {
		style: "percent",
		maximumFractionDigits: r
	}).format(Number.isFinite(n) ? n : 0);
}
function o(e, n, r = {}) {
	let i = Math.max(...n.map(Math.abs), 0), a = n.length > 1 ? Math.abs(n[1] - n[0]) : 1;
	if (r.style === "percent") {
		let n = Math.max(0, -Math.floor(Math.log10(a * 100 || 1))), i = t(e, {
			...r,
			minimumFractionDigits: 0,
			maximumFractionDigits: n
		});
		return (e) => i.format(e);
	}
	if (i >= 1e4) {
		let n = t(e, {
			...r,
			notation: "compact",
			minimumFractionDigits: 0,
			maximumFractionDigits: 1
		});
		return (e) => n.format(e);
	}
	let o = a >= 1 ? 0 : Math.min(6, Math.ceil(-Math.log10(a) - 1e-9)), s = t(e, {
		...r,
		minimumFractionDigits: 0,
		maximumFractionDigits: Math.max(o, r.maximumFractionDigits ?? 0)
	});
	return (e) => s.format(e);
}
function s(e, t) {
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
function c(e, t, r, i = !1) {
	return Number.isFinite(t) ? n(e, r ?? (i ? {
		dateStyle: "medium",
		timeStyle: "short"
	} : { dateStyle: "medium" })).format(t) : "–";
}
export { r as a, c as i, a as n, t as o, i as r, s, o as t };
