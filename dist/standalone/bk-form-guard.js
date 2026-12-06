import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { c as r, f as i, l as a, r as o, t as s } from "./chunks/i18n-BpRq73k0.js";
import { t as c } from "./chunks/define-BM8h1JiS.js";
import { confirmDialog as l } from "./confirm.js";
// dist/i18n/parts/load/components/bk-form-guard.js
a("en", "components/bk-form-guard", {
	cancel: "Cancel",
	discardChanges: "Discard",
	keepEditing: "Keep editing",
	unsavedHeading: "Discard changes?",
	unsavedMessage: "You have unsaved changes."
}), r("components/bk-form-guard", { de: () => import("./chunks/bk-form-guard-V5VsgEdJ.js") });
// dist/components/bk-form-guard.js
function u(e) {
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
function d(e) {
	for (let t of e.elements) if (t.localName.includes("-")) {
		if (t.dirty) return !0;
	} else if (u(t)) return !0;
	return !1;
}
function f(e, t = {}) {
	let n = !1, r = !1, a = !1, s = () => !n && d(e), c = () => {
		if (t.confirm) return t.confirm();
		let n = o(e);
		return l({
			heading: i(n, "unsavedHeading"),
			message: i(n, "unsavedMessage"),
			confirmLabel: i(n, "discardChanges"),
			cancelLabel: i(n, "keepEditing"),
			danger: !0
		});
	}, u = (e) => {
		s() && (e.preventDefault(), e.returnValue = "");
	}, f = () => {
		let e = s();
		e && !r ? window.addEventListener("beforeunload", u) : !e && r && window.removeEventListener("beforeunload", u), r = e, e !== a && (a = e, t.onChange?.(e));
	}, p = () => setTimeout(f, 0), m = () => {
		n = !1, r ||= (window.addEventListener("beforeunload", u), !0), p();
	}, h = () => {
		n = !0, p();
	};
	e.addEventListener("input", m), e.addEventListener("change", m), e.addEventListener("submit", h), e.addEventListener("reset", p);
	let g = window.navigation, _ = (e) => {
		let t = e;
		if (!s() || !t.cancelable || t.hashChange || t.downloadRequest !== null || t.navigationType === "traverse" || t.navigationType === "reload") return;
		t.preventDefault();
		let r = t.destination.url, i = t.navigationType === "replace" ? "replace" : "push";
		c().then((e) => {
			e && (n = !0, f(), g?.navigate(r, { history: i }));
		});
	};
	g?.addEventListener("navigate", _);
	let v = e.closest("bk-dialog, bk-drawer"), y = (t) => {
		t.target === v && s() && (t.preventDefault(), c().then((t) => {
			t && (n = !0, e.reset(), f(), v?.close(""));
		}));
	};
	return v?.addEventListener("cancel", y), f(), {
		get dirty() {
			return s();
		},
		markClean() {
			n = !0, f();
		},
		destroy() {
			window.removeEventListener("beforeunload", u), e.removeEventListener("input", m), e.removeEventListener("change", m), e.removeEventListener("submit", h), e.removeEventListener("reset", p), g?.removeEventListener("navigate", _), v?.removeEventListener("cancel", y);
		}
	};
}
var p = class extends t {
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
	i18n = new s(this);
	handle;
	watched;
	constructor() {
		super(), this.dirty = !1, this.heading = "", this.message = "", this.discardLabel = "", this.keepLabel = "", this.disabled = !1;
	}
	static styles = n`:host { display: contents; } :host([hidden]) { display: none; }`;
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
		e !== this.watched && (this.release(), e && (this.watched = e, this.handle = f(e, {
			onChange: (e) => {
				this.dirty = e;
			},
			confirm: () => l({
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
c("bk-form-guard", p);
export { p as BkFormGuard, d as formIsDirty, f as guardUnsaved };
