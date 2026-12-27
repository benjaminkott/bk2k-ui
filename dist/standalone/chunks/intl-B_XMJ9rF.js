// dist/internal/intl.js
var e = /* @__PURE__ */ new Map();
function t(t, n) {
	let r = e.get(t);
	return r || e.set(t, r = n()), r;
}
function n(e, n) {
	return t(`n|${e}|${JSON.stringify(n)}`, () => {
		try {
			return new Intl.NumberFormat(e, n);
		} catch {
			return new Intl.NumberFormat("en", n);
		}
	});
}
function r(e, n) {
	return t(`d|${e}|${JSON.stringify(n)}`, () => {
		try {
			return new Intl.DateTimeFormat(e, n);
		} catch {
			return new Intl.DateTimeFormat("en", n);
		}
	});
}
function i(e, t, r = 0) {
	return n(e, {
		style: "percent",
		maximumFractionDigits: r
	}).format(Number.isFinite(t) ? t : 0);
}
var a = /^\d{4}-\d{2}-\d{2}$/;
export { n as a, i, t as n, r, a as t };
