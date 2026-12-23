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
	polite: { pending: [] },
	assertive: { pending: [] }
};
function o(e, t = {}) {
	if (!e || typeof document > "u") return;
	let n = t.assertive ? "assertive" : "polite", r = a[n];
	if (!r.el) {
		let e = r.el = document.createElement("div");
		e.setAttribute("aria-live", n), e.setAttribute("aria-atomic", "true"), e.setAttribute("data-bk-announcer", n === "polite" ? "" : n), e.style.cssText = "position:fixed;inline-size:1px;block-size:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";
	}
	let o = r.el, s = i() ?? document.body;
	o.parentNode !== s && s.append(o);
	let c = r.pending.findIndex((e) => e.source === t.source);
	c >= 0 && r.pending.splice(c, 1), r.pending.push({
		text: e,
		source: t.source
	}), o.textContent = "", clearTimeout(r.timer), r.timer = setTimeout(() => {
		o.replaceChildren(...r.pending.map((e) => Object.assign(document.createElement("div"), { textContent: e.text }))), r.pending = [];
	}, 50);
}
export { r as i, i as n, n as r, o as t };
