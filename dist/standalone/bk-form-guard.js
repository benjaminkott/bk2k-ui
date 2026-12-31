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
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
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
import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/counter-DSXV31aH.js";
import "./chunks/dictation-CEq-RQbu.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-6Z_JN_KC.js";
import "./chunks/text-field-CxZr2V37.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/bk-input-text-uAXsV6_p.js";
import "./bk-stack.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/scope-CMT3wj2Y.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/drag-indicator-DBBsHP0I.js";
import "./chunks/bk-dialog-tgBRxEC8.js";
import { a as e, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { c, d, r, t as s } from "./chunks/i18n-B_REup1t.js";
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
function o(e) {
	for (let u of e.elements) if (u.localName.includes("-")) {
		if (u.dirty) return !0;
	} else if (l(u)) return !0;
	return !1;
}
function a(e, u = {}) {
	let i = !1, t = !1, c = !1, s = () => !i && o(e), l = () => {
		if (u.confirm) return u.confirm();
		let i = r(e);
		return n({
			heading: d(i, "unsavedHeading"),
			message: d(i, "unsavedMessage"),
			confirmLabel: d(i, "discardChanges"),
			cancelLabel: d(i, "keepEditing"),
			danger: !0
		});
	}, a = (e) => {
		s() && (e.preventDefault(), e.returnValue = "");
	}, f = () => {
		let e = s();
		e && !t ? window.addEventListener("beforeunload", a) : !e && t && window.removeEventListener("beforeunload", a), t = e, e !== c && (c = e, u.onChange?.(e));
	}, p = () => setTimeout(f, 0), m = () => {
		i = !1, t ||= (window.addEventListener("beforeunload", a), !0), p();
	}, h = () => {
		i = !0, p();
	};
	e.addEventListener("input", m), e.addEventListener("change", m), e.addEventListener("submit", h), e.addEventListener("reset", p);
	let g = window.navigation, _ = (e) => {
		if (!s() || !e.cancelable || e.hashChange || e.downloadRequest !== null || e.navigationType === "traverse" || e.navigationType === "reload") return;
		e.preventDefault();
		let u = e.destination.url, t = e.navigationType === "replace" ? "replace" : "push";
		l().then((e) => {
			e && (i = !0, f(), g?.navigate(u, { history: t }));
		});
	};
	g?.addEventListener("navigate", _);
	let v = e.closest("bk-dialog, bk-drawer"), y = (u) => {
		u.target === v && s() && (u.preventDefault(), l().then((u) => {
			u && (i = !0, e.reset(), f(), v?.close(""));
		}));
	};
	return v?.addEventListener("cancel", y), f(), {
		get dirty() {
			return s();
		},
		markClean() {
			i = !0, f();
		},
		destroy() {
			window.removeEventListener("beforeunload", a), e.removeEventListener("input", m), e.removeEventListener("change", m), e.removeEventListener("submit", h), e.removeEventListener("reset", p), g?.removeEventListener("navigate", _), v?.removeEventListener("cancel", y);
		}
	};
}
var f = class extends i {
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
		e !== this.watched && (this.release(), e && (this.watched = e, this.handle = a(e, {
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
		return e`<slot @slotchange=${() => this.attach()}></slot>`;
	}
};
t("bk-form-guard", f);
export { f as BkFormGuard, o as formIsDirty, a as guardUnsaved };
