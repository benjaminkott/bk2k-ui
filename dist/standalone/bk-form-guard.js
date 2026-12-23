import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/check-circle-k0QIGYbC.js";
import "./chunks/error-VFmU_dyR.js";
import "./chunks/info-Cb2yzy2W.js";
import "./chunks/notifications-CDYCfPBF.js";
import "./chunks/warning-Bdzw586k.js";
import "./chunks/message-BVL5kx6B.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/state-Dlor7ZAx.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/label-Cuj7cYQj.js";
import "./bk-button.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./chunks/close-ARPw07wz.js";
import "./bk-alert.js";
import "./bk-icon-tile.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/counter-x-tcrjcZ.js";
import "./chunks/dictation-BC6kj0Z7.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/text-field-CKVEMEuH.js";
import "./chunks/mic-CPhzOPNU.js";
import "./chunks/search-Chl_61WE.js";
import "./chunks/stop-BcX0bdO0.js";
import "./chunks/visibility-CJ-I0AYq.js";
import "./chunks/visibility-off-BhBOA_mj.js";
import "./chunks/bk-input-text-Cxm3jutJ.js";
import "./bk-stack.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/scope-DQL8ZmwS.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/drag-indicator-DKp0GMjT.js";
import "./chunks/bk-dialog-BSg9Olxr.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { c as r, f as i, l as a, r as o, t as s } from "./chunks/i18n-Bmm0-lrE.js";
import { t as c } from "./chunks/define-C0eNrWwq.js";
import { confirmDialog as l } from "./confirm.js";
// dist/i18n/parts/load/components/bk-form-guard.js
a("en", "components/bk-form-guard", {
	cancel: "Cancel",
	discardChanges: "Discard",
	keepEditing: "Keep editing",
	unsavedHeading: "Discard changes?",
	unsavedMessage: "You have unsaved changes."
}), r("components/bk-form-guard", { de: () => import("./chunks/bk-form-guard-Ble0wadc.js") });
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
