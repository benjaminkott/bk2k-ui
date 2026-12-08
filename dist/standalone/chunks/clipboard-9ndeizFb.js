import "./tokens-BXQvk0pX.js";
import "./define-BZgD7KXX.js";
import { a as e, r as t } from "./lit-D8x-qXgH.js";
import { c as n, d as r, f as i, l as a, r as o } from "./i18n-BcvrIcOe.js";
import { t as s } from "./late-9_dILYiH.js";
import { i as c } from "./shortcuts-CYSs3Tkf.js";
// dist/internal/late/clipboard.js
var l = {
	"bk-dialog": () => import("../bk-dialog.js"),
	"bk-input-text": () => import("../bk-input-text.js"),
	"bk-button": () => import("../bk-button.js")
};
// dist/i18n/parts/load/clipboard.js
a("en", "clipboard", {
	close: "Close",
	copy: "Copy",
	copyByHandDone: "Done",
	copyByHandHeading: "Copy the text",
	copyByHandKeys: "The browser does not let the page copy. Press {keys} to copy the selected text.",
	copyByHandLabel: "Text to copy",
	copyByHandTouch: "The browser does not let the page copy. Touch and hold the selected text, then select Copy."
}), n("clipboard", { de: () => import("./clipboard-BMuFi8Zj.js") });
// dist/clipboard.js
var u = new s(l, "bk-dialog", "bk-input-text", "bk-button");
async function d(e) {
	let t;
	try {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(e);
			return;
		}
	} catch (e) {
		t = e;
	}
	if (!v(e)) throw t instanceof Error ? t : /* @__PURE__ */ Error("Cannot copy the text.");
}
async function f(e) {
	try {
		return await d(e), !0;
	} catch {
		return !1;
	}
}
async function p(e, t = {}) {
	return await f(e) ? !0 : (await _(e, t), !1);
}
function m(e) {
	return typeof matchMedia == "function" && !matchMedia("(any-pointer: fine)").matches ? i(e, "copyByHandTouch") : i(e, "copyByHandKeys", { keys: c("Mod+C", { locale: e }) });
}
function h(e) {
	e.currentTarget.select();
}
function g(t, n = {}) {
	let r = n.locale ?? (typeof document > "u" ? "en" : o(document.body));
	return e`<bk-input-text multiline readonly autogrow rows="2" max-rows="10" spellcheck="false" .value=${t}
    label=${n.label ?? i(r, "copyByHandLabel")} hint=${n.instruction ?? m(r)}
    ?autofocus=${n.autofocus} @focusin=${h}></bk-input-text>`;
}
async function _(n, a = {}) {
	let s = a.locale ?? o(document.body);
	i(s, "copyByHandHeading"), await Promise.all([u.start(), r()]);
	let c = document.createElement("div");
	document.body.append(c), t(e`<bk-dialog size="sm" heading=${a.heading ?? i(s, "copyByHandHeading")}>
      ${g(n, {
		...a,
		locale: s,
		autofocus: !0
	})}
      <bk-button slot="footer" data-close value="done" variant="solid" tone="accent">${a.doneLabel ?? i(s, "copyByHandDone")}</bk-button>
    </bk-dialog>`, c);
	let l = c.firstElementChild, d = c.querySelector("bk-input-text");
	return new Promise((e) => {
		l.addEventListener("close", () => {
			e(), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), l.show(), requestAnimationFrame(() => d?.select());
	});
}
function v(e) {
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
// dist/internal/clipboard.js
var y = class {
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
	async copy(e) {
		let t;
		try {
			await d(e);
		} catch (e) {
			t = e instanceof Error ? e : Error(String(e));
		}
		let n = !!t && this.onFail?.(t, e) !== !1;
		return clearTimeout(this.timer), this.copied = !t, this.failed = !!t && !n, this.error = t, this.timer = setTimeout(() => {
			this.copied = !1, this.failed = !1, this.host.requestUpdate();
		}, this.duration), this.host.requestUpdate(), n && _(e, { locale: this.host instanceof Element ? o(this.host) : void 0 }), !t;
	}
	hostDisconnected() {
		clearTimeout(this.timer), this.copied = !1, this.failed = !1;
	}
};
export { p as a, f as i, _ as n, d as o, g as r, y as t };
