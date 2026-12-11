// dist/auto.js
var e = import.meta.url, t = e.slice(0, e.lastIndexOf("/") + 1), n = /* @__PURE__ */ new Set();
function r(e) {
	let r = e.localName;
	!r.startsWith("bk-") || n.has(r) || customElements.get(r) || (n.add(r), import(
		/* @vite-ignore */
		`${t}${r}.js`
).catch(() => console.warn(`@bk2k/ui: there is no file for <${r}>.`)));
}
function i(e) {
	e instanceof Element && r(e);
	for (let t of e.querySelectorAll(":not(:defined)")) r(t);
}
i(document), new MutationObserver((e) => {
	for (let t of e) for (let e of t.addedNodes) e instanceof Element && i(e);
}).observe(document.documentElement, {
	childList: !0,
	subtree: !0
});
