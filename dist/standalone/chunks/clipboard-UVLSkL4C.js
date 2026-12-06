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
	document.body.append(t), t.select(), t.setSelectionRange(0, e.length);
	let r = !1;
	try {
		r = document.execCommand("copy");
	} catch {
		r = !1;
	}
	return t.remove(), n?.focus?.({ preventScroll: !0 }), r;
}
export { e as n, t };
