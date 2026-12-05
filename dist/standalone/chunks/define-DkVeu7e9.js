import { c as e } from "./lit-D8x-qXgH.js";
import { t } from "./tokens-C_ul7pL9.js";
// dist/internal/server.js
function n(e) {
	return new ResizeObserver(e);
}
function r(e) {
	return new MutationObserver(e);
}
function i(e) {
	return e;
}
var a = /* @__PURE__ */ new WeakSet(), o = "hydrate-internals-";
function s(t) {
	let n = t.prototype;
	if (a.has(n)) return;
	a.add(n);
	let r = n.createRenderRoot;
	n.createRenderRoot = function() {
		let t = this.shadowRoot;
		if (!t) return r.call(this);
		for (let e of this.getAttributeNames()) e.startsWith(o) && (this.removeAttribute(e.slice(18)), this.removeAttribute(e));
		return t.replaceChildren(), e(t, this.constructor.elementStyles), t;
	};
}
// dist/internal/define.js
function c(e, n) {
	t(), customElements.get(e) || (s(n), customElements.define(e, n));
}
export { n as i, i as n, r, c as t };
