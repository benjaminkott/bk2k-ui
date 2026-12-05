// dist/internal/announcer.js
var e = [], t = /* @__PURE__ */ new Set();
function n(n, r) {
	let i = e.indexOf(n);
	i >= 0 && e.splice(i, 1), r && e.push(n);
	for (let e of [...t]) e();
}
function r(e) {
	return t.add(e), () => t.delete(e);
}
function i() {
	for (let t = e.length - 1; t >= 0; t--) {
		let n = e[t];
		if (n.isConnected && n.matches(":modal")) return n;
	}
	let t;
	for (let e of document.querySelectorAll("dialog")) e.matches(":modal") && (t = e);
	return t;
}
var a = {
	polite: {},
	assertive: {}
};
function o(e, t = {}) {
	if (!e || typeof document > "u") return;
	let n = t.assertive ? "assertive" : "polite", r = a[n];
	if (!r.el) {
		let e = r.el = document.createElement("div");
		e.setAttribute("aria-live", n), e.setAttribute("aria-atomic", "true"), e.setAttribute("data-bk-announcer", n === "polite" ? "" : n), e.style.cssText = "position:fixed;inline-size:1px;block-size:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";
	}
	let o = r.el, s = i() ?? document.body;
	o.parentNode !== s && s.append(o), o.textContent = "", clearTimeout(r.timer), r.timer = setTimeout(() => {
		o.textContent = e;
	}, 50);
}
export { r as i, i as n, n as r, o as t };
