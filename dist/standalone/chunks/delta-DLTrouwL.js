import "./look-DOEVNJBy.js";
import "./base-DaKMC_vQ.js";
import "./state-C5jUTwtS.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./common-B4VP6NqQ.js";
import { C as e } from "./parts-BT-EPJbj.js";
// dist/internal/delta.js
function t(e) {
	return e > 0 ? "up" : e < 0 ? "down" : "flat";
}
function n(e, t) {
	return e === "flat" ? "flat" : e === "up" === t ? "bad" : "good";
}
function r(t, n, r = {}, i = "exceptZero") {
	try {
		return e(t, {
			maximumFractionDigits: 1,
			...r,
			signDisplay: i
		}).format(n);
	} catch {
		return String(n);
	}
}
function i(e, t) {
	return t && Math.abs(e) >= 1e4;
}
function a(t, n, r, a) {
	let o = a ?? (i(n, r) ? {
		notation: "compact",
		maximumFractionDigits: 1
	} : { maximumFractionDigits: 2 });
	try {
		return e(t, o).format(n);
	} catch {
		return String(n);
	}
}
export { i as a, a as i, n, r, t };
