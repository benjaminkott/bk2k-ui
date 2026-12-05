// dist/clipboard.js
async function e(e) {
	let t;
	try {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(e);
			return;
		}
	} catch (e) {
		t = e;
	}
	if (!n(e)) throw t instanceof Error ? t : /* @__PURE__ */ Error("Cannot copy the text.");
}
async function t(t) {
	try {
		return await e(t), !0;
	} catch {
		return !1;
	}
}
function n(e) {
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
// dist/internal/clipboard.js
var r = class {
	host;
	timer;
	copied = !1;
	failed = !1;
	error;
	onFail;
	duration;
	constructor(e, t = 2e3, n) {
		this.host = e, this.duration = t, this.onFail = n, e.addController(this);
	}
	async copy(t) {
		let n;
		try {
			await e(t);
		} catch (e) {
			n = e instanceof Error ? e : Error(String(e));
		}
		return clearTimeout(this.timer), this.copied = !n, this.failed = !!n, this.error = n, this.timer = setTimeout(() => {
			this.copied = !1, this.failed = !1, this.host.requestUpdate();
		}, this.duration), this.host.requestUpdate(), n && this.onFail?.(n), !n;
	}
	hostDisconnected() {
		clearTimeout(this.timer), this.copied = !1, this.failed = !1;
	}
};
export { t as n, e as r, r as t };
