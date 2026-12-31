import "./tokens-B-dk20vn.js";
import "./define-DhPnT8na.js";
import { a as e, r as t } from "./lit-CE6ENMV5.js";
import { c, d, r, u } from "./i18n-CZhU98gG.js";
import { t as o } from "./late-BS7koCCb.js";
import { a } from "./shortcuts-ZyR_YE_q.js";
// dist/internal/late/clipboard.js
var n = {
	"bk-dialog": () => import("../bk-dialog.js"),
	"bk-input-text": () => import("../bk-input-text.js"),
	"bk-button": () => import("../bk-button.js")
};
// dist/i18n/parts/en/clipboard.js
c("en", "clipboard", {
	close: "Close",
	copy: "Copy",
	copyByHandDone: "Done",
	copyByHandHeading: "Copy the text",
	copyByHandKeys: "The browser does not let the page copy. Press {keys} to copy the selected text.",
	copyByHandLabel: "Text to copy",
	copyByHandTouch: "The browser does not let the page copy. Touch and hold the selected text, then select Copy."
});
// dist/clipboard.js
var l = new o(n, "bk-dialog", "bk-input-text", "bk-button");
async function s(e) {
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
		return await s(e), !0;
	} catch {
		return !1;
	}
}
async function f(e, t = {}) {
	return await i(e) ? !0 : (await h(e, t), !1);
}
function p(e) {
	e.currentTarget.select();
}
function m(t, c = {}) {
	let u = c.locale ?? (typeof document > "u" ? "en" : r(document.body));
	return e`<bk-input-text multiline readonly autogrow rows="2" max-rows="10" spellcheck="false" .value=${t}
    label=${c.label ?? d(u, "copyByHandLabel")} hint=${c.instruction ?? (typeof matchMedia == "function" && !matchMedia("(any-pointer: fine)").matches ? d(u, "copyByHandTouch") : d(u, "copyByHandKeys", { keys: a("Mod+C", { locale: u }) }))}
    ?autofocus=${c.autofocus} @focusin=${p}></bk-input-text>`;
}
async function h(c, o = {}) {
	let a = o.locale ?? r(document.body);
	d(a, "copyByHandHeading"), await Promise.all([l.start(), u()]);
	let n = document.createElement("div");
	document.body.append(n), t(e`<bk-dialog size="sm" heading=${o.heading ?? d(a, "copyByHandHeading")}>
      ${m(c, {
		...o,
		locale: a,
		autofocus: !0
	})}
      <bk-button slot="footer" data-close value="done" variant="solid" tone="accent">${o.doneLabel ?? d(a, "copyByHandDone")}</bk-button>
    </bk-dialog>`, n);
	let s = n.firstElementChild, i = n.querySelector("bk-input-text");
	return new Promise((e) => {
		s.addEventListener("close", () => {
			e(), setTimeout(() => n.remove(), 300);
		}, { once: !0 }), s.show(), requestAnimationFrame(() => i?.select());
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
	constructor(e, t = 2e3, c) {
		this.host = e, this.duration = t, this.onFail = c, e.addController(this);
	}
	async copy(e) {
		let t;
		try {
			await s(e);
		} catch (e) {
			t = e instanceof Error ? e : Error(String(e));
		}
		let c = !!t && this.onFail?.(t, e) !== !1;
		return clearTimeout(this.timer), this.copied = !t, this.failed = !!t && !c, this.error = t, this.timer = setTimeout(() => {
			this.copied = !1, this.failed = !1, this.host.requestUpdate();
		}, this.duration), this.host.requestUpdate(), c && h(e, { locale: this.host instanceof Element ? r(this.host) : void 0 }), !t;
	}
	hostDisconnected() {
		clearTimeout(this.timer), this.copied = !1, this.failed = !1;
	}
};
export { f as a, i, h as n, s as o, m as r, g as t };
