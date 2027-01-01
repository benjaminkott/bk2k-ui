import { lt as e } from "./base-BmP-RTiA.js";
import { j as t } from "./look-DOEVNJBy.js";
// dist/internal/scope.js
var n = ":root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {";
function r() {
	let e = t.indexOf(n);
	if (e < 0) return "";
	let r = 0;
	for (let n = e + 61 - 1; n < t.length; n++) if (t[n] === "{") r++;
	else if (t[n] === "}" && --r === 0) return t.slice(e, n + 1);
	return "";
}
var i = e(r().replace(n, ":host {"));
function a(t) {
	return e(`${t} {
${function() {
		let e = r(), t = [...e.slice(61, e.lastIndexOf("}")).replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([\w-]+)\s*:([^;]*);/g)].map((e) => [e[1], e[2]]), n = /* @__PURE__ */ new Set(["--bk-level"]);
		for (let e = !0; e;) {
			e = !1;
			for (let [r, i] of t) n.has(r) || [...i.matchAll(/var\((--[\w-]+)/g)].map((e) => e[1]).some((e) => n.has(e)) && (n.add(r), e = !0);
		}
		return t.filter(([e]) => n.has(e)).map(([e, t]) => `${e}:${t};`).join("\n");
	}()}
}`);
}
export { i as n, a as t };
