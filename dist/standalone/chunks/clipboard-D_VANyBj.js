// dist/internal/clipboard.js
async function e(e) {
	try {
		if (navigator.clipboard?.writeText) return await navigator.clipboard.writeText(e), !0;
	} catch {}
	return t(e);
}
function t(e) {
	let t = document.createElement("textarea");
	t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", t.style.pointerEvents = "none";
	let n = document.activeElement;
	document.body.append(t), t.select();
	let r = !1;
	try {
		r = document.execCommand("copy");
	} catch {
		r = !1;
	}
	return t.remove(), n?.focus?.({ preventScroll: !0 }), r;
}
var n = class {
	host;
	timer;
	copied = !1;
	duration;
	constructor(e, t = 2e3) {
		this.host = e, this.duration = t, e.addController(this);
	}
	async copy(t) {
		return await e(t) ? (this.copied = !0, clearTimeout(this.timer), this.timer = setTimeout(() => {
			this.copied = !1, this.host.requestUpdate();
		}, this.duration), this.host.requestUpdate(), !0) : !1;
	}
	hostDisconnected() {
		clearTimeout(this.timer), this.copied = !1;
	}
};
export { e as n, n as t };
