import "./look-DOEVNJBy.js";
import "./state-C5jUTwtS.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { at as e, c as t, d, r, rt as i, u } from "./base-BHYrK8c5.js";
import { u as o } from "./parts-wdcVs4U-.js";
import { S as s } from "./common-DByvcmBg.js";
// dist/internal/late/clipboard.js
var c = {
	"bk-dialog": () => import("../bk-dialog.js"),
	"bk-input-text": () => import("../bk-input-text.js"),
	"bk-button": () => import("../bk-button.js")
};
// dist/i18n/parts/en/clipboard.js
t("en", "clipboard", {
	close: "Close",
	copy: "Copy",
	copyByHandDone: "Done",
	copyByHandHeading: "Copy the text",
	copyByHandKeys: "The browser does not let the page copy. Press {keys} to copy the selected text.",
	copyByHandLabel: "Text to copy",
	copyByHandTouch: "The browser does not let the page copy. Touch and hold the selected text, then select Copy."
});
// dist/clipboard.js
var l = new o(c, "bk-dialog", "bk-input-text", "bk-button");
async function a(e) {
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
		let d = document.activeElement;
		document.body.append(t), t.select(), t.setSelectionRange(0, e.length);
		let r = !1;
		try {
			r = document.execCommand("copy");
		} catch {
			r = !1;
		}
		return t.remove(), d?.focus?.({ preventScroll: !0 }), r;
	}(e)) throw t instanceof Error ? t : /* @__PURE__ */ Error("Cannot copy the text.");
}
async function n(e) {
	try {
		return await a(e), !0;
	} catch {
		return !1;
	}
}
async function f(e, t = {}) {
	return await n(e) ? !0 : (await h(e, t), !1);
}
function p(e) {
	e.currentTarget.select();
}
function m(t, i = {}) {
	let u = i.locale ?? (typeof document > "u" ? "en" : r(document.body));
	return e`<bk-input-text multiline readonly autogrow rows="2" max-rows="10" spellcheck="false" .value=${t}
    label=${i.label ?? d(u, "copyByHandLabel")} hint=${i.instruction ?? (typeof matchMedia == "function" && !matchMedia("(any-pointer: fine)").matches ? d(u, "copyByHandTouch") : d(u, "copyByHandKeys", { keys: s("Mod+C", { locale: u }) }))}
    ?autofocus=${i.autofocus} @focusin=${p}></bk-input-text>`;
}
async function h(t, o = {}) {
	let s = o.locale ?? r(document.body);
	d(s, "copyByHandHeading"), await Promise.all([l.start(), u()]);
	let c = document.createElement("div");
	document.body.append(c), i(e`<bk-dialog size="sm" heading=${o.heading ?? d(s, "copyByHandHeading")}>
      ${m(t, {
		...o,
		locale: s,
		autofocus: !0
	})}
      <bk-button slot="footer" data-close value="done" variant="solid" tone="accent">${o.doneLabel ?? d(s, "copyByHandDone")}</bk-button>
    </bk-dialog>`, c);
	let a = c.firstElementChild, n = c.querySelector("bk-input-text");
	return new Promise((e) => {
		a.addEventListener("close", () => {
			e(), setTimeout(() => c.remove(), 300);
		}, { once: !0 }), a.show(), requestAnimationFrame(() => n?.select());
	});
}
// dist/internal/clipboard.js
var g = class {
	host;
	timer;
	copied = !1;
	failed = !1;
	error;
	onFail;
	duration;
	constructor(e, t = 2e3, d) {
		this.host = e, this.duration = t, this.onFail = d, e.addController(this);
	}
	async copy(e) {
		let t;
		try {
			await a(e);
		} catch (e) {
			t = e instanceof Error ? e : Error(String(e));
		}
		let d = !!t && this.onFail?.(t, e) !== !1;
		return clearTimeout(this.timer), this.copied = !t, this.failed = !!t && !d, this.error = t, this.timer = setTimeout(() => {
			this.copied = !1, this.failed = !1, this.host.requestUpdate();
		}, this.duration), this.host.requestUpdate(), d && h(e, { locale: this.host instanceof Element ? r(this.host) : void 0 }), !t;
	}
	hostDisconnected() {
		clearTimeout(this.timer), this.copied = !1, this.failed = !1;
	}
};
export { f as a, n as i, h as n, a as o, m as r, g as t };
