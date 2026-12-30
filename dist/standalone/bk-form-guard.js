import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/notifications-CWHZqF6N.js";
import "./chunks/warning-BcdURHAe.js";
import "./chunks/message-CcHFTzYm.js";
import "./chunks/slots-Czs52KPS.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-button.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/close-Bk0WdZF6.js";
import "./bk-alert.js";
import "./bk-icon-tile.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/counter-bf8MWQdA.js";
import "./chunks/dictation-DfJjPFry.js";
import "./chunks/late-BamYK50P.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-Cv5oJjUT.js";
import "./chunks/text-field-BPU5gf4L.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/bk-input-text-D6gLJV-J.js";
import "./bk-stack.js";
import "./chunks/command-DroMwB4P.js";
import "./chunks/scope-CMT3wj2Y.js";
import "./chunks/layout-NQEdzVYS.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/drag-indicator-DBBsHP0I.js";
import "./chunks/bk-dialog-D-lRyGL4.js";
import { a as e, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, f, l, r, t as s } from "./chunks/i18n-CkStqZHT.js";
import { t as o } from "./chunks/define-Bsyxro1s.js";
import { confirmDialog as a } from "./confirm.js";
// dist/i18n/parts/load/components/bk-form-guard.js
l("en", "components/bk-form-guard", {
	cancel: "Cancel",
	discardChanges: "Discard",
	keepEditing: "Keep editing",
	unsavedHeading: "Discard changes?",
	unsavedMessage: "You have unsaved changes."
}), c("components/bk-form-guard", { de: () => import("./chunks/bk-form-guard-C0-huI_3.js") });
// dist/components/bk-form-guard.js
function n(e) {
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
	} else if (n(t)) return !0;
	return !1;
}
function i(e, t = {}) {
	let u = !1, c = !1, l = !1, s = () => !u && d(e), o = () => {
		if (t.confirm) return t.confirm();
		let u = r(e);
		return a({
			heading: f(u, "unsavedHeading"),
			message: f(u, "unsavedMessage"),
			confirmLabel: f(u, "discardChanges"),
			cancelLabel: f(u, "keepEditing"),
			danger: !0
		});
	}, n = (e) => {
		s() && (e.preventDefault(), e.returnValue = "");
	}, i = () => {
		let e = s();
		e && !c ? window.addEventListener("beforeunload", n) : !e && c && window.removeEventListener("beforeunload", n), c = e, e !== l && (l = e, t.onChange?.(e));
	}, p = () => setTimeout(i, 0), m = () => {
		u = !1, c ||= (window.addEventListener("beforeunload", n), !0), p();
	}, h = () => {
		u = !0, p();
	};
	e.addEventListener("input", m), e.addEventListener("change", m), e.addEventListener("submit", h), e.addEventListener("reset", p);
	let g = window.navigation, _ = (e) => {
		if (!s() || !e.cancelable || e.hashChange || e.downloadRequest !== null || e.navigationType === "traverse" || e.navigationType === "reload") return;
		e.preventDefault();
		let t = e.destination.url, c = e.navigationType === "replace" ? "replace" : "push";
		o().then((e) => {
			e && (u = !0, i(), g?.navigate(t, { history: c }));
		});
	};
	g?.addEventListener("navigate", _);
	let v = e.closest("bk-dialog, bk-drawer"), y = (t) => {
		t.target === v && s() && (t.preventDefault(), o().then((t) => {
			t && (u = !0, e.reset(), i(), v?.close(""));
		}));
	};
	return v?.addEventListener("cancel", y), i(), {
		get dirty() {
			return s();
		},
		markClean() {
			u = !0, i();
		},
		destroy() {
			window.removeEventListener("beforeunload", n), e.removeEventListener("input", m), e.removeEventListener("change", m), e.removeEventListener("submit", h), e.removeEventListener("reset", p), g?.removeEventListener("navigate", _), v?.removeEventListener("cancel", y);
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
	static styles = u`:host { display: contents; } :host([hidden]) { display: none; }`;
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
			confirm: () => a({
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
o("bk-form-guard", p);
export { p as BkFormGuard, d as formIsDirty, i as guardUnsaved };
