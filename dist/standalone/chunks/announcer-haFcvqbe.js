// dist/internal/announcer.js
function e() {
	let e, t = (n) => {
		for (let t of n.querySelectorAll("dialog")) t.matches(":modal") && (e = t);
		for (let e of n.querySelectorAll("bk-dialog")) e.shadowRoot && t(e.shadowRoot);
	};
	return t(document), e;
}
var t = {
	polite: {},
	assertive: {}
};
function n(n, r = {}) {
	if (!n || typeof document > "u") return;
	let i = r.assertive ? "assertive" : "polite", a = t[i];
	if (!a.el) {
		let e = a.el = document.createElement("div");
		e.setAttribute("aria-live", i), e.setAttribute("aria-atomic", "true"), e.setAttribute("data-bk-announcer", i === "polite" ? "" : i), e.style.cssText = "position:fixed;inline-size:1px;block-size:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";
	}
	let o = a.el, s = e() ?? document.body;
	o.parentNode !== s && s.append(o), o.textContent = "", clearTimeout(a.timer), a.timer = setTimeout(() => {
		o.textContent = n;
	}, 50);
}
export { e as n, n as t };
