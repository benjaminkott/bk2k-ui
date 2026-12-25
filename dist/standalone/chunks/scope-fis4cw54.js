import { d as e } from "./lit-CE6ENMV5.js";
import { i } from "./tokens-yUStV4Ic.js";
// dist/internal/scope.js
var n = ":root, [data-theme], [data-bk-scope], :is(:state(bk-scope)) {";
function r() {
	let e = i.indexOf(n);
	if (e < 0) return "";
	let r = 0;
	for (let n = e + 61 - 1; n < i.length; n++) if (i[n] === "{") r++;
	else if (i[n] === "}" && --r === 0) return i.slice(e, n + 1);
	return "";
}
var t = e(r().replace(n, ":host {"));
function a(i) {
	return e(`${i} {
${function() {
		let e = r(), i = [...e.slice(61, e.lastIndexOf("}")).replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([\w-]+)\s*:([^;]*);/g)].map((e) => [e[1], e[2]]), n = /* @__PURE__ */ new Set(["--bk-level"]);
		for (let e = !0; e;) {
			e = !1;
			for (let [r, t] of i) n.has(r) || [...t.matchAll(/var\((--[\w-]+)/g)].map((e) => e[1]).some((e) => n.has(e)) && (n.add(r), e = !0);
		}
		return i.filter(([e]) => n.has(e)).map(([e, i]) => `${e}:${i};`).join("\n");
	}()}
}`);
}
export { t as n, a as t };
