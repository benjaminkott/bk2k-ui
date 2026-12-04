import { d as e, g as t, l as n, p as r, t as i, u as a } from "./define-ck1XlDEh.js";
import { a as o, n as s, t as c } from "./i18n-CW5us3ys.js";
import "../bk-button.js";
import "../bk-icon-tile.js";
import "../bk-stack.js";
import "./bk-dialog-BAag99dA.js";
// dist/components/confirm.js
function l(e) {
	let t = e.icon ?? (e.danger ? "warning" : void 0);
	return t ? r`<bk-icon-tile slot="start" icon=${t} tone=${e.danger ? "danger" : "neutral"}></bk-icon-tile>` : a;
}
function u(e) {
	if (!e) return a;
	let t = e.trim().split(/\n\s*\n/);
	return r`<bk-stack>${t.map((e) => r`<p style="margin:0">${e.split("\n").map((e, t) => t ? r`<br>${e}` : e)}</p>`)}</bk-stack>`;
}
function d(t) {
	let n = document.createElement("div"), i = s(document.body);
	document.body.append(n), e(r`<bk-dialog size="sm" heading=${t.heading} ?alert=${t.danger}>
      ${l(t)}${u(t.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${t.danger}>${t.cancelLabel ?? o(i, "cancel")}</bk-button>
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!t.danger} variant="solid" tone=${t.danger ? "danger" : "accent"}>${t.confirmLabel ?? o(i, "confirm")}</bk-button>
    </bk-dialog>`, n);
	let a = n.firstElementChild;
	return new Promise((e) => {
		a.addEventListener("close", (t) => {
			e(t.detail.returnValue === "confirm"), setTimeout(() => n.remove(), 300);
		}, { once: !0 }), a.show();
	});
}
function f(t) {
	let n = document.createElement("div"), i = s(document.body);
	document.body.append(n), e(r`<bk-dialog size="md" heading=${t.heading} ?alert=${t.danger}>
      ${l(t)}${u(t.message)}
      <bk-button slot="footer" data-close value="cancel" ?autofocus=${t.danger}>${t.cancelLabel ?? o(i, "cancel")}</bk-button>
      ${t.choices.map((e) => r`<bk-button slot="footer" data-close value=${`choice:${e.value}`} icon=${e.icon ?? a}>${e.label}</bk-button>`)}
      <bk-button slot="footer" data-close value="confirm" ?autofocus=${!t.danger} variant="solid" tone=${t.danger ? "danger" : "accent"}>${t.confirmLabel ?? o(i, "confirm")}</bk-button>
    </bk-dialog>`, n);
	let c = n.firstElementChild;
	return new Promise((e) => {
		c.addEventListener("close", (t) => {
			let r = t.detail.returnValue ?? "";
			e(r === "confirm" ? "confirm" : r.startsWith("choice:") ? r.slice(7) : null), setTimeout(() => n.remove(), 300);
		}, { once: !0 }), c.show();
	});
}
// dist/components/bk-form-guard.js
function p(e) {
	if (e instanceof HTMLInputElement) switch (e.type) {
		case "hidden":
		case "submit":
		case "button":
		case "reset":
		case "image": return !1;
		case "file": return (e.files?.length ?? 0) > 0;
		case "checkbox":
		case "radio": return e.checked !== e.defaultChecked;
		default: return e.value !== e.defaultValue;
	}
	return e instanceof HTMLTextAreaElement ? e.value !== e.defaultValue : e instanceof HTMLSelectElement && [...e.options].some((e) => e.selected !== e.defaultSelected);
}
function m(e) {
	for (let t of e.elements) if (t.localName.includes("-")) {
		if (t.dirty) return !0;
	} else if (p(t)) return !0;
	return !1;
}
function h(e, t = {}) {
	let n = !1, r = !1, i = !1, a = () => !n && m(e), c = () => {
		if (t.confirm) return t.confirm();
		let n = s(e);
		return d({
			heading: o(n, "unsavedHeading"),
			message: o(n, "unsavedMessage"),
			confirmLabel: o(n, "discardChanges"),
			cancelLabel: o(n, "keepEditing"),
			danger: !0
		});
	}, l = (e) => {
		a() && (e.preventDefault(), e.returnValue = "");
	}, u = () => {
		let e = a();
		e && !r ? window.addEventListener("beforeunload", l) : !e && r && window.removeEventListener("beforeunload", l), r = e, e !== i && (i = e, t.onChange?.(e));
	}, f = () => setTimeout(u, 0), p = () => {
		n = !1, r ||= (window.addEventListener("beforeunload", l), !0), f();
	}, h = () => {
		n = !0, f();
	};
	e.addEventListener("input", p), e.addEventListener("change", p), e.addEventListener("submit", h), e.addEventListener("reset", f);
	let g = window.navigation, _ = (e) => {
		let t = e;
		if (!a() || !t.cancelable || t.hashChange || t.downloadRequest !== null || t.navigationType === "traverse" || t.navigationType === "reload") return;
		t.preventDefault();
		let r = t.destination.url, i = t.navigationType === "replace" ? "replace" : "push";
		c().then((e) => {
			e && (n = !0, u(), g?.navigate(r, { history: i }));
		});
	};
	g?.addEventListener("navigate", _);
	let v = e.closest("bk-dialog, bk-drawer"), y = (t) => {
		t.target === v && a() && (t.preventDefault(), c().then((t) => {
			t && (n = !0, e.reset(), u(), v?.close(""));
		}));
	};
	return v?.addEventListener("cancel", y), u(), {
		get dirty() {
			return a();
		},
		markClean() {
			n = !0, u();
		},
		destroy() {
			window.removeEventListener("beforeunload", l), e.removeEventListener("input", p), e.removeEventListener("change", p), e.removeEventListener("submit", h), e.removeEventListener("reset", f), g?.removeEventListener("navigate", _), v?.removeEventListener("cancel", y);
		}
	};
}
var g = class extends n {
	static properties = {
		dirty: {
			type: Boolean,
			reflect: !0
		},
		heading: {},
		message: {},
		discardLabel: { attribute: "discard-label" },
		keepLabel: { attribute: "keep-label" },
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new c(this);
	handle;
	watched;
	constructor() {
		super(), this.dirty = !1, this.heading = "", this.message = "", this.discardLabel = "", this.keepLabel = "", this.disabled = !1;
	}
	static styles = t`:host { display: contents; } :host([hidden]) { display: none; }`;
	get form() {
		return this.querySelector("form");
	}
	markClean() {
		this.handle?.markClean();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.release();
	}
	release() {
		this.handle?.destroy(), this.handle = void 0, this.watched = void 0;
	}
	attach() {
		let e = this.disabled ? null : this.form;
		e !== this.watched && (this.release(), e && (this.watched = e, this.handle = h(e, {
			onChange: (e) => {
				this.dirty = e;
			},
			confirm: () => d({
				heading: this.heading || this.i18n.t("unsavedHeading"),
				message: this.message || this.i18n.t("unsavedMessage"),
				confirmLabel: this.discardLabel || this.i18n.t("discardChanges"),
				cancelLabel: this.keepLabel || this.i18n.t("keepEditing"),
				danger: !0
			})
		})));
	}
	updated(e) {
		super.updated(e), this.attach();
	}
	render() {
		return r`<slot @slotchange=${() => this.attach()}></slot>`;
	}
};
i("bk-form-guard", g);
export { d as a, f as i, m as n, h as r, g as t };
