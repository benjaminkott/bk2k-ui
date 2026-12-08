// dist/internal/light-styles.js
var e = /* @__PURE__ */ new WeakMap(), t = /* @__PURE__ */ new WeakMap(), n = () => "__STORYBOOK_PREVIEW__" in globalThis;
function r(r, i) {
	let a = r.getRootNode();
	if (!(a instanceof Document || a instanceof ShadowRoot)) return;
	if (n()) {
		let e = t.get(i);
		e || t.set(i, e = /* @__PURE__ */ new WeakSet());
		let n = a instanceof Document ? a.head : a;
		if (e.has(a) && [...n.querySelectorAll("style[data-bk-light]")].some((e) => e.textContent === i.cssText)) return;
		let r = document.createElement("style");
		r.dataset.bkLight = "", r.textContent = i.cssText, n.prepend(r), e.add(a);
		return;
	}
	let o = e.get(i);
	o || (o = new CSSStyleSheet(), o.replaceSync(i.cssText), e.set(i, o)), a.adoptedStyleSheets.includes(o) || (a.adoptedStyleSheets = [o, ...a.adoptedStyleSheets]);
}
export { r as t };
