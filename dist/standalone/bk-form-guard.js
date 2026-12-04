import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { a as r, n as i, t as a } from "./chunks/i18n-CHlNIJFG.js";
import { t as o } from "./chunks/define-nYcWf8OA.js";
import { confirmDialog as s } from "./confirm.js";
// dist/components/bk-form-guard.js
function c(e) {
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
function l(e) {
	for (let t of e.elements) if (t.localName.includes("-")) {
		if (t.dirty) return !0;
	} else if (c(t)) return !0;
	return !1;
}
function u(e, t = {}) {
	let n = !1, a = !1, o = !1, c = () => !n && l(e), u = () => {
		if (t.confirm) return t.confirm();
		let n = i(e);
		return s({
			heading: r(n, "unsavedHeading"),
			message: r(n, "unsavedMessage"),
			confirmLabel: r(n, "discardChanges"),
			cancelLabel: r(n, "keepEditing"),
			danger: !0
		});
	}, d = (e) => {
		c() && (e.preventDefault(), e.returnValue = "");
	}, f = () => {
		let e = c();
		e && !a ? window.addEventListener("beforeunload", d) : !e && a && window.removeEventListener("beforeunload", d), a = e, e !== o && (o = e, t.onChange?.(e));
	}, p = () => setTimeout(f, 0), m = () => {
		n = !1, a ||= (window.addEventListener("beforeunload", d), !0), p();
	}, h = () => {
		n = !0, p();
	};
	e.addEventListener("input", m), e.addEventListener("change", m), e.addEventListener("submit", h), e.addEventListener("reset", p);
	let g = window.navigation, _ = (e) => {
		let t = e;
		if (!c() || !t.cancelable || t.hashChange || t.downloadRequest !== null || t.navigationType === "traverse" || t.navigationType === "reload") return;
		t.preventDefault();
		let r = t.destination.url, i = t.navigationType === "replace" ? "replace" : "push";
		u().then((e) => {
			e && (n = !0, f(), g?.navigate(r, { history: i }));
		});
	};
	g?.addEventListener("navigate", _);
	let v = e.closest("bk-dialog, bk-drawer"), y = (t) => {
		t.target === v && c() && (t.preventDefault(), u().then((t) => {
			t && (n = !0, e.reset(), f(), v?.close(""));
		}));
	};
	return v?.addEventListener("cancel", y), f(), {
		get dirty() {
			return c();
		},
		markClean() {
			n = !0, f();
		},
		destroy() {
			window.removeEventListener("beforeunload", d), e.removeEventListener("input", m), e.removeEventListener("change", m), e.removeEventListener("submit", h), e.removeEventListener("reset", p), g?.removeEventListener("navigate", _), v?.removeEventListener("cancel", y);
		}
	};
}
var d = class extends n {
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
	i18n = new a(this);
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
		e !== this.watched && (this.release(), e && (this.watched = e, this.handle = u(e, {
			onChange: (e) => {
				this.dirty = e;
			},
			confirm: () => s({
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
		return e`<slot @slotchange=${() => this.attach()}></slot>`;
	}
};
o("bk-form-guard", d);
export { d as BkFormGuard, l as formIsDirty, u as guardUnsaved };
