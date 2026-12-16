import "./lit-D8x-qXgH.js";
// dist/internal/resolve-length.js
var e;
function t(e) {
	return e === "2xs" || e === "xs" || e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function n(e) {
	return e === "sm" || e === "md" || e === "lg" || e === "xl";
}
function r(t, n, r = 0) {
	if (typeof document > "u" || !t.isConnected) return r;
	let i = e?.ownerDocument === t.ownerDocument ? e : e = t.ownerDocument.createElement("span");
	i.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; margin-left: ${n.startsWith("--") ? `var(${n})` : n}`, (t.shadowRoot ?? t).appendChild(i);
	let a = parseFloat(getComputedStyle(i).marginLeft);
	return i.remove(), Number.isFinite(a) ? a : r;
}
function i(e, t, n = 0) {
	return r(e, `--bk-width-${t}`, n);
}
function a(e, t, n = 0) {
	return r(e, `--bk-breakpoint-${t}`, n);
}
export { i as a, r as i, n, t as r, a as t };
