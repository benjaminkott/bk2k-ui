import "./tokens-yUStV4Ic.js";
import "./define-C1_30Ewy.js";
import { a as e, r as t } from "./lit-CE6ENMV5.js";
import { c, d, f, l, r } from "./i18n-PfFKELlG.js";
import { t as s } from "./late-DddvZkiF.js";
import { a } from "./shortcuts-YgZS8YMW.js";
// dist/internal/late/clipboard.js
var n = {
	"bk-dialog": () => import("../bk-dialog.js"),
	"bk-input-text": () => import("../bk-input-text.js"),
	"bk-button": () => import("../bk-button.js")
};
// dist/i18n/parts/load/clipboard.js
l("en", "clipboard", {
	close: "Close",
	copy: "Copy",
	copyByHandDone: "Done",
	copyByHandHeading: "Copy the text",
	copyByHandKeys: "The browser does not let the page copy. Press {keys} to copy the selected text.",
	copyByHandLabel: "Text to copy",
	copyByHandTouch: "The browser does not let the page copy. Touch and hold the selected text, then select Copy."
}), c("clipboard", { de: () => import("./clipboard-BF8lKYm7.js") });
// dist/clipboard.js
var u = new s(n, "bk-dialog", "bk-input-text", "bk-button");
async function o(e) {
	let t;
	try {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(e);
			return;
		}
	} catch (e) {
		t = e;
	}
	if (!function(e) {
		let t = document.createElement("textarea");
		t.value = e, t.setAttribute("readonly", ""), t.style.position = "fixed", t.style.opacity = "0", t.style.pointerEvents = "none";
		let c = document.activeElement;
		document.body.append(t), t.select(), t.setSelectionRange(0, e.length);
		let d = !1;
		try {
			d = document.execCommand("copy");
		} catch {
			d = !1;
		}
		return t.remove(), c?.focus?.({ preventScroll: !0 }), d;
	}(e)) throw t instanceof Error ? t : /* @__PURE__ */ Error("Cannot copy the text.");
}
async function i(e) {
	try {
		return await o(e), !0;
	} catch {
		return !1;
	}
}
async function p(e, t = {}) {
	return await i(e) ? !0 : (await g(e, t), !1);
}
function m(e) {
	e.currentTarget.select();
}
function h(t, c = {}) {
	let d = c.locale ?? (typeof document > "u" ? "en" : r(document.body));
	return e`<bk-input-text multiline readonly autogrow rows="2" max-rows="10" spellcheck="false" .value=${t}
    label=${c.label ?? f(d, "copyByHandLabel")} hint=${c.instruction ?? (typeof matchMedia == "function" && !matchMedia("(any-pointer: fine)").matches ? f(d, "copyByHandTouch") : f(d, "copyByHandKeys", { keys: a("Mod+C", { locale: d }) }))}
    ?autofocus=${c.autofocus} @focusin=${m}></bk-input-text>`;
}
async function g(c, l = {}) {
	let s = l.locale ?? r(document.body);
	f(s, "copyByHandHeading"), await Promise.all([u.start(), d()]);
	let a = document.createElement("div");
	document.body.append(a), t(e`<bk-dialog size="sm" heading=${l.heading ?? f(s, "copyByHandHeading")}>
      ${h(c, {
		...l,
		locale: s,
		autofocus: !0
	})}
      <bk-button slot="footer" data-close value="done" variant="solid" tone="accent">${l.doneLabel ?? f(s, "copyByHandDone")}</bk-button>
    </bk-dialog>`, a);
	let n = a.firstElementChild, o = a.querySelector("bk-input-text");
	return new Promise((e) => {
		n.addEventListener("close", () => {
			e(), setTimeout(() => a.remove(), 300);
		}, { once: !0 }), n.show(), requestAnimationFrame(() => o?.select());
	});
}
// dist/internal/clipboard.js
var _ = class {
	host;
	timer;
	copied = !1;
	failed = !1;
	error;
	onFail;
	duration;
	constructor(e, t = 2e3, c) {
		this.host = e, this.duration = t, this.onFail = c, e.addController(this);
	}
	async copy(e) {
		let t;
		try {
			await o(e);
		} catch (e) {
			t = e instanceof Error ? e : Error(String(e));
		}
		let c = !!t && this.onFail?.(t, e) !== !1;
		return clearTimeout(this.timer), this.copied = !t, this.failed = !!t && !c, this.error = t, this.timer = setTimeout(() => {
			this.copied = !1, this.failed = !1, this.host.requestUpdate();
		}, this.duration), this.host.requestUpdate(), c && g(e, { locale: this.host instanceof Element ? r(this.host) : void 0 }), !t;
	}
	hostDisconnected() {
		clearTimeout(this.timer), this.copied = !1, this.failed = !1;
	}
};
export { p as a, i, g as n, o, h as r, _ as t };
