import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/slots-Cd1uug7b.js";
import "./chunks/form-control-Br-yW5kK.js";
import "./chunks/styles-BFPFCrrC.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-Bk0WdZF6.js";
import { a as e, u } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as s } from "./chunks/live-ISisUpQe.js";
import { t as d } from "./chunks/announcer-ChnNRclB.js";
import { t as a } from "./chunks/define-C1_30Ewy.js";
import { t as o } from "./chunks/events-CslF_ewR.js";
import { r } from "./chunks/submit-BjBGB8OW.js";
import { t as n } from "./chunks/text-field-DlHT_Mam.js";
import { b as g, c, f, i, m, r as p } from "./chunks/shortcuts-YgZS8YMW.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import "./bk-kbd.js";
import { c as h, l } from "./chunks/i18n-PfFKELlG.js";
// dist/i18n/parts/load/components/bk-input-shortcut.js
l("en", "components/bk-input-shortcut", {
	shortcutKeyUnusable: "A shortcut cannot contain this key. Press another key.",
	shortcutNeedsModifier: "Hold {keys} while you press the key.",
	shortcutPlaceholder: "Press the keys",
	shortcutRemoved: "Shortcut removed",
	shortcutRequired: "Press the keys for the shortcut.",
	shortcutSet: "Shortcut: {keys}"
}), h("components/bk-input-shortcut", { de: () => import("./chunks/bk-input-shortcut-DBh2lT9M.js") });
// dist/components/bk-input-shortcut.js
var _ = /* @__PURE__ */ new Set([
	"Control",
	"Shift",
	"Alt",
	"Meta",
	"AltGraph",
	"OS"
]), v = class extends n {
	static properties = {
		...n.properties,
		value: {},
		placeholder: {},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		singleKey: {
			type: Boolean,
			reflect: !0,
			attribute: "single-key"
		},
		held: { state: !0 },
		note: { state: !0 }
	};
	defaultValue = "";
	unsubscribe;
	constructor() {
		super(), this.value = "", this.readonly = !1, this.singleKey = !1, this.held = [], this.note = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "", this.unsubscribe = g(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [n.styles, u`
    :host { --_bk-text-field-font-size: var(--bk-input-shortcut-font-size); }
    .record { position: relative; flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; }
    /* The input has the focus, the name and the value for assistive technology. The keycaps below it show the value. */
    input { position: absolute; inset: 0; block-size: 100%; color: transparent; caret-color: transparent; cursor: default; }
    input::placeholder { color: transparent; }
    input::selection { background: none; color: transparent; }
    .keys { display: flex; align-items: center; gap: var(--bk-space-0); min-width: 0; overflow: hidden; white-space: nowrap; font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px)); }
    .placeholder { overflow: hidden; text-overflow: ellipsis; color: var(--bk-field-placeholder, var(--bk-text-faint)); }
    :host([disabled]) input { cursor: not-allowed; }
  `];
	get control() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	get changeable() {
		return super.changeable && !this.readonly;
	}
	get filled() {
		return !!this.value;
	}
	emptyValue() {
		this.value = "", this.note = "", d(this.i18n.t("shortcutRemoved"), { source: this });
	}
	formValue() {
		return this.value || null;
	}
	resetValue() {
		this.note = "", this.value = this.defaultValue;
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		return this.required && !this.value ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("shortcutRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	get errorText() {
		return this.error || this.note && this.noteText || super.errorText;
	}
	get noteText() {
		if (this.note === "key") return this.i18n.t("shortcutKeyUnusable");
		let e = this.i18n.locale, u = c(), t = [
			"Ctrl",
			"Alt",
			"Meta"
		].map((t) => i(`${t}+A`, {
			locale: e,
			apple: u
		})[0]);
		return this.i18n.t("shortcutNeedsModifier", { keys: new Intl.ListFormat(e, { type: "disjunction" }).format(t) });
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	refuse(e) {
		this.note = e, d(this.noteText, { source: this });
	}
	accepts(e, u) {
		return this.singleKey || u.some((e) => e !== "Shift") || u.length > 0 && [...e.key].length > 1 && e.key !== "Dead";
	}
	onKeydown(e) {
		if (!this.changeable || e.isComposing) return;
		let u = m(e), t = !u.length;
		if (e.key === "Tab" && (t || u.join() === "Shift") || e.key === "Escape" && t) return;
		if (!this.singleKey && t && e.key === "Enter") {
			let u = this.internals.form;
			if (!u) return;
			e.preventDefault(), e.repeat || setTimeout(() => r(u));
			return;
		}
		if (e.preventDefault(), e.stopPropagation(), e.repeat) return;
		if (this.note = "", _.has(e.key)) {
			this.held = u;
			return;
		}
		if (this.held = [], !this.singleKey && t && (e.key === "Backspace" || e.key === "Delete")) {
			this.clear();
			return;
		}
		let s = f(e);
		if (!s) return this.refuse("key");
		if (!this.accepts(e, u)) return this.refuse("modifier");
		let a = s !== this.value;
		this.value = s, d(this.i18n.t("shortcutSet", { keys: this.spoken }), { source: this }), a && (o(this, "input"), o(this, "change"));
	}
	onKeyup(e) {
		this.held.length && (this.held = m(e));
	}
	onBlur() {
		this.held = [], this.note = "";
	}
	refuseText(e) {
		e.preventDefault();
	}
	get spoken() {
		return this.value ? p(this.value, { locale: this.i18n.locale }) : "";
	}
	renderKeys() {
		if (this.held.length) {
			let u = i(`${this.held.join("+")}+A`, { locale: this.i18n.locale }).slice(0, -1);
			return e`${u.map((u) => e`<bk-kbd size=${this.size}>${u}</bk-kbd>`)}<span class="placeholder">…</span>`;
		}
		return this.value ? e`<bk-kbd size=${this.size} keys=${this.value}></bk-kbd>` : e`<span class="placeholder">${this.placeholder ?? this.i18n.t("shortcutPlaceholder")}</span>`;
	}
	get clearTabbable() {
		return this.singleKey;
	}
	render() {
		let u = this.label ? void 0 : this.forwardedName;
		return this.renderField(e`<div class=${this.boxClass} part="box">
      ${this.renderStart()}
      ${this.renderPrefix()}
      <div class="record">
        <span class="keys" part="keys" aria-hidden="true">${this.renderKeys()}</span>
        <input part="input" id="control" type="text" inputmode="none" autocomplete="off" spellcheck="false"
          ?data-bk-records-keys=${this.changeable}
          .value=${s(this.spoken)} placeholder=${this.placeholder ?? this.i18n.t("shortcutPlaceholder")}
          ?disabled=${this.isDisabled} ?readonly=${this.readonly} aria-label=${t(u)}
          aria-describedby=${t(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
          aria-invalid=${this.showInvalid ? "true" : "false"}
          @beforeinput=${this.refuseText} @keydown=${this.onKeydown} @keyup=${this.onKeyup} @blur=${this.onBlur} />
      </div>
      ${this.renderSuffix()}
      ${this.renderClear()}
      ${this.renderEnd()}
    </div>`);
	}
};
a("bk-input-shortcut", v);
export { v as BkInputShortcut };
