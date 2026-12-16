import { l as e } from "./lit-D8x-qXgH.js";
// dist/internal/host-vars.js
var t = /* @__PURE__ */ new WeakMap();
function n(n, r) {
	let i = n.shadowRoot;
	if (!i || typeof CSSStyleSheet > "u") return;
	let a = t.get(n);
	a || t.set(n, a = { vars: /* @__PURE__ */ new Map() });
	let o = !1;
	for (let [e, t] of Object.entries(r)) a.vars.get(e) !== t && (a.vars.set(e, t), o = !0);
	let s = () => `:host(:not(#_)) { ${[...a.vars].filter(([, e]) => e).map(([e, t]) => `${e}: ${t};`).join(" ")} }`;
	if (e) a.sheet ??= new CSSStyleSheet(), i.adoptedStyleSheets.includes(a.sheet) || (i.adoptedStyleSheets = [...i.adoptedStyleSheets, a.sheet]), o && a.sheet.replaceSync(s());
	else {
		if (!a.style) {
			a.style = document.createElement("style");
			let e = globalThis.litNonce;
			e !== void 0 && a.style.setAttribute("nonce", e);
		}
		if (a.style.parentNode !== i) {
			let e = i.firstChild;
			for (; e instanceof HTMLStyleElement;) e = e.nextSibling;
			i.insertBefore(a.style, e);
		}
		(o || !a.style.textContent) && (a.style.textContent = s());
	}
}
export { n as t };
