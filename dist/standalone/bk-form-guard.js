import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/icons-shared-CPoecUeC.js";
import "./chunks/message-DVlhqJ5-.js";
import "./chunks/parts-Ck7O1K0a.js";
import "./bk-alert.js";
import "./bk-icon-tile.js";
import "./chunks/counter-CNpx149y.js";
import "./chunks/dictation-OCAuLQpA.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/bk-input-text-Dn49ANzY.js";
import "./bk-stack.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/scope-DS6k-hfa.js";
import "./chunks/bk-dialog-CuIywiue.js";
import { K as e, Y as s, c, ct as o, d, it as a, r, t } from "./chunks/base-BmP-RTiA.js";
import { confirmDialog as n } from "./confirm.js";
// dist/i18n/parts/en/components/bk-form-guard.js
c("en", "components/bk-form-guard", {
	cancel: "Cancel",
	discardChanges: "Discard",
	keepEditing: "Keep editing",
	unsavedHeading: "Discard changes?",
	unsavedMessage: "You have unsaved changes."
});
// dist/components/bk-form-guard.js
function l(e) {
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
function u(e) {
	for (let s of e.elements) if (s.localName.includes("-")) {
		if (s.dirty) return !0;
	} else if (l(s)) return !0;
	return !1;
}
function i(e, s = {}) {
	let c = !1, o = !1, a = !1, t = () => !c && u(e), l = () => {
		if (s.confirm) return s.confirm();
		let c = r(e);
		return n({
			heading: d(c, "unsavedHeading"),
			message: d(c, "unsavedMessage"),
			confirmLabel: d(c, "discardChanges"),
			cancelLabel: d(c, "keepEditing"),
			danger: !0
		});
	}, i = (e) => {
		t() && (e.preventDefault(), e.returnValue = "");
	}, f = () => {
		let e = t();
		e && !o ? window.addEventListener("beforeunload", i) : !e && o && window.removeEventListener("beforeunload", i), o = e, e !== a && (a = e, s.onChange?.(e));
	}, p = () => setTimeout(f, 0), m = () => {
		c = !1, o ||= (window.addEventListener("beforeunload", i), !0), p();
	}, h = () => {
		c = !0, p();
	};
	e.addEventListener("input", m), e.addEventListener("change", m), e.addEventListener("submit", h), e.addEventListener("reset", p);
	let g = window.navigation, _ = (e) => {
		if (!t() || !e.cancelable || e.hashChange || e.downloadRequest !== null || e.navigationType === "traverse" || e.navigationType === "reload") return;
		e.preventDefault();
		let s = e.destination.url, o = e.navigationType === "replace" ? "replace" : "push";
		l().then((e) => {
			e && (c = !0, f(), g?.navigate(s, { history: o }));
		});
	};
	g?.addEventListener("navigate", _);
	let v = e.closest("bk-dialog, bk-drawer"), y = (s) => {
		s.target === v && t() && (s.preventDefault(), l().then((s) => {
			s && (c = !0, e.reset(), f(), v?.close(""));
		}));
	};
	return v?.addEventListener("cancel", y), f(), {
		get dirty() {
			return t();
		},
		markClean() {
			c = !0, f();
		},
		destroy() {
			window.removeEventListener("beforeunload", i), e.removeEventListener("input", m), e.removeEventListener("change", m), e.removeEventListener("submit", h), e.removeEventListener("reset", p), g?.removeEventListener("navigate", _), v?.removeEventListener("cancel", y);
		}
	};
}
var f = class extends s {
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
	i18n = new t(this);
	handle;
	watched;
	constructor() {
		super(), this.dirty = !1, this.heading = "", this.message = "", this.discardLabel = "", this.keepLabel = "", this.disabled = !1;
	}
	static styles = o`:host { display: contents; } :host([hidden]) { display: none; }`;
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
		e !== this.watched && (this.release(), e && (this.watched = e, this.handle = i(e, {
			onChange: (e) => {
				this.dirty = e;
			},
			confirm: () => n({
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
		return a`<slot @slotchange=${() => this.attach()}></slot>`;
	}
};
e("bk-form-guard", f);
export { f as BkFormGuard, u as formIsDirty, i as guardUnsaved };
