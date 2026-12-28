// dist/internal/announcer.js
var e = [], t = /* @__PURE__ */ new Set();
function n(n, r) {
	let i = e.indexOf(n);
	i >= 0 && e.splice(i, 1), r && e.push(n);
	for (let e of [...t]) e();
}
function r(e) {
	if (e.target instanceof HTMLDialogElement) for (let e of [...t]) e();
}
function i(e) {
	if (!t.size) for (let e of ["toggle", "close"]) document.addEventListener(e, r, !0);
	return t.add(e), () => {
		if (t.delete(e), !t.size) for (let e of ["toggle", "close"]) document.removeEventListener(e, r, !0);
	};
}
function a() {
	for (let t = e.length - 1; t >= 0; t--) {
		let n = e[t];
		if (n.isConnected && n.matches(":modal")) return n;
	}
	let t;
	for (let e of document.querySelectorAll("dialog")) e.matches(":modal") && (t = e);
	return t;
}
var o = {
	polite: { pending: [] },
	assertive: { pending: [] }
};
function s(e, t = {}) {
	if (!e || typeof document > "u") return;
	let n = t.assertive ? "assertive" : "polite", r = o[n];
	if (!r.el) {
		let e = r.el = document.createElement("div");
		e.setAttribute("aria-live", n), e.setAttribute("aria-atomic", "true"), e.setAttribute("data-bk-announcer", n === "polite" ? "" : n), e.style.cssText = "position:fixed;inline-size:1px;block-size:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";
	}
	let i = r.el, s = a() ?? document.body;
	i.parentNode !== s && s.append(i);
	let c = r.pending.findIndex((e) => e.source === t.source);
	c >= 0 && r.pending.splice(c, 1), r.pending.push({
		text: e,
		source: t.source
	}), i.textContent = "", clearTimeout(r.timer), r.timer = setTimeout(() => {
		i.replaceChildren(...r.pending.map((e) => Object.assign(document.createElement("div"), { textContent: e.text }))), r.pending = [];
	}, 50);
}
export { i, a as n, n as r, s as t };
