import "./look-DOEVNJBy.js";
import "./base-DaKMC_vQ.js";
import "./state-C5jUTwtS.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./common-B4VP6NqQ.js";
import { C as e } from "./parts-BT-EPJbj.js";
// dist/internal/sequence-time.js
function t(e, t) {
	return !(t > 0) || !Number.isFinite(e) ? e : Number((Math.round(e / t) * t).toPrecision(12)) || 0;
}
var n = (e) => {
	for (let t = 0; t < 3; t++) if (Math.abs(e * 10 ** t - Math.round(e * 10 ** t)) < 1e-6) return t;
	return 3;
}, r = [
	.01,
	.02,
	.05,
	.1,
	.2,
	.5
], i = [
	1,
	2,
	5,
	10,
	15,
	30,
	60,
	120,
	300,
	600,
	900,
	1800,
	3600,
	7200,
	14400,
	28800,
	86400
], a = (e) => e > 1 ? Math.round(e) : e, o = /* @__PURE__ */ new Map();
function s(e, t, n, s) {
	let c = function(e) {
		let t = o.get(e);
		if (t) return t;
		let n = a(e), s = [];
		if (e > 1) for (let e = 1; e < n; e++) n % e === 0 && s.push(e);
		else s.push(...r.map((t) => t * e));
		let c = [...s, ...i.map((e) => e * n)];
		return o.set(e, c), c;
	}(e).filter((e) => e >= t - 1e-9), l = c.find((e) => e >= n) ?? c[c.length - 1] ?? 1;
	return {
		major: l,
		minor: c.find((e) => e >= s && Math.abs(l / e - Math.round(l / e)) < 1e-6) ?? l
	};
}
function c(t, n, r) {
	let i = (n, r, i = 0) => e(t, {
		style: "unit",
		unit: r,
		unitDisplay: "long",
		maximumFractionDigits: i
	}).format(n), a = Number(n.toFixed(r)), o = Math.floor(a / 3600), s = Math.floor(a / 60) % 60, c = a - Math.floor(a / 60) * 60;
	return [
		o ? i(o, "hour") : "",
		s ? i(s, "minute") : "",
		c || !(o || s) ? i(c, "second", r) : ""
	].filter(Boolean).join(", ");
}
export { c as a, s as i, n, t as r, a as t };
