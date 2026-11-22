// dist/internal/light-styles.js
var e = /* @__PURE__ */ new WeakMap();
function t(t, n) {
	let r = t.getRootNode();
	if (!(r instanceof Document || r instanceof ShadowRoot)) return;
	let i = e.get(n);
	i || (i = new CSSStyleSheet(), i.replaceSync(n.cssText), e.set(n, i)), r.adoptedStyleSheets.includes(i) || (r.adoptedStyleSheets = [i, ...r.adoptedStyleSheets]);
}
export { t };
