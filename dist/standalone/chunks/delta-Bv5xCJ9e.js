import { a } from "./intl-B_XMJ9rF.js";
// dist/internal/delta.js
function t(a) {
	return a > 0 ? "up" : a < 0 ? "down" : "flat";
}
function n(a, t) {
	return a === "flat" ? "flat" : a === "up" === t ? "bad" : "good";
}
function r(t, n, r = {}, i = "exceptZero") {
	try {
		return a(t, {
			maximumFractionDigits: 1,
			...r,
			signDisplay: i
		}).format(n);
	} catch {
		return String(n);
	}
}
function i(a, t) {
	return t && Math.abs(a) >= 1e4;
}
function e(t, n, r, e) {
	let o = e ?? (i(n, r) ? {
		notation: "compact",
		maximumFractionDigits: 1
	} : { maximumFractionDigits: 2 });
	try {
		return a(t, o).format(n);
	} catch {
		return String(n);
	}
}
export { i as a, e as i, n, r, t };
