import { n as e } from "./events-DQ4e9cPN.js";
// dist/internal/link.js
var t, n = /* @__PURE__ */ new Set();
function r(e) {
	t = e;
	for (let e of n) e.requestUpdate();
}
function i(e) {
	return e === void 0 || !t ? e : t(e);
}
function a(t, n) {
	if (n.defaultPrevented || n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey) return;
	let r = n.currentTarget instanceof HTMLAnchorElement ? n.currentTarget : n.composedPath().find((e) => e instanceof HTMLAnchorElement), i = r?.getAttribute("href");
	if (!r || i == null || r.hasAttribute("download")) return;
	let a = r.getAttribute("target");
	a && a.toLowerCase() !== "_self" || e(t, "navigate", { href: i }, !0) || n.preventDefault();
}
var o = class {
	host;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostConnected() {
		n.add(this.host);
	}
	hostDisconnected() {
		n.delete(this.host);
	}
	href(e) {
		return i(e);
	}
	click = (e) => a(this.host, e);
};
export { a as n, r, o as t };
