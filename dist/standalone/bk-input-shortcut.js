import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/form-control-B20-j17p.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-CcDDKPf9.js";
import { a as e, u as t } from "./chunks/lit-DhzMfPbw.js";
import { t as n } from "./chunks/if-defined-Cl56BkEC.js";
import { t as r } from "./chunks/live-Cp7PpI3U.js";
import { t as i } from "./chunks/announcer-6tMlCOq1.js";
import { t as a } from "./chunks/define-C0eNrWwq.js";
import { t as o } from "./chunks/events-CslF_ewR.js";
import { r as s } from "./chunks/submit-BjBGB8OW.js";
import { t as c } from "./chunks/text-field-BtF6g_ZT.js";
import { b as l, c as u, f as d, i as f, m as p, r as m } from "./chunks/shortcuts-BE3lTRBt.js";
import "./chunks/bk-icon-BBUjXg4Q.js";
import "./bk-kbd.js";
import { c as h, l as g } from "./chunks/i18n-BWeHhopH.js";
// dist/i18n/parts/load/components/bk-input-shortcut.js
g("en", "components/bk-input-shortcut", {
	shortcutKeyUnusable: "A shortcut cannot contain this key. Press another key.",
	shortcutNeedsModifier: "Hold {keys} while you press the key.",
	shortcutPlaceholder: "Press the keys",
	shortcutRemoved: "Shortcut removed",
	shortcutRequired: "Press the keys for the shortcut.",
	shortcutSet: "Shortcut: {keys}"
}), h("components/bk-input-shortcut", { de: () => import("./chunks/bk-input-shortcut-Bt-6tKy5.js") });
// dist/components/bk-input-shortcut.js
var _ = /* @__PURE__ */ new Set([
	"Control",
	"Shift",
	"Alt",
	"Meta",
	"AltGraph",
	"OS"
]), v = class extends c {
	static properties = {
		...c.properties,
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
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "", this.unsubscribe = l(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [c.styles, t`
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
		this.value = "", this.note = "", i(this.i18n.t("shortcutRemoved"), { source: this });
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
		let e = this.i18n.locale, t = u(), n = [
			"Ctrl",
			"Alt",
			"Meta"
		].map((n) => f(`${n}+A`, {
			locale: e,
			apple: t
		})[0]);
		return this.i18n.t("shortcutNeedsModifier", { keys: new Intl.ListFormat(e, { type: "disjunction" }).format(n) });
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	refuse(e) {
		this.note = e, i(this.noteText, { source: this });
	}
	accepts(e, t) {
		return this.singleKey || t.some((e) => e !== "Shift") || t.length > 0 && [...e.key].length > 1 && e.key !== "Dead";
	}
	onKeydown(e) {
		if (!this.changeable || e.isComposing) return;
		let t = p(e), n = !t.length;
		if (e.key === "Tab" && (n || t.join() === "Shift") || e.key === "Escape" && n) return;
		if (!this.singleKey && n && e.key === "Enter") {
			let t = this.internals.form;
			if (!t) return;
			e.preventDefault(), e.repeat || setTimeout(() => s(t));
			return;
		}
		if (e.preventDefault(), e.stopPropagation(), e.repeat) return;
		if (this.note = "", _.has(e.key)) {
			this.held = t;
			return;
		}
		if (this.held = [], !this.singleKey && n && (e.key === "Backspace" || e.key === "Delete")) {
			this.clear();
			return;
		}
		let r = d(e);
		if (!r) return this.refuse("key");
		if (!this.accepts(e, t)) return this.refuse("modifier");
		let a = r !== this.value;
		this.value = r, i(this.i18n.t("shortcutSet", { keys: this.spoken }), { source: this }), a && (o(this, "input"), o(this, "change"));
	}
	onKeyup(e) {
		this.held.length && (this.held = p(e));
	}
	onBlur() {
		this.held = [], this.note = "";
	}
	refuseText(e) {
		e.preventDefault();
	}
	get spoken() {
		return this.value ? m(this.value, { locale: this.i18n.locale }) : "";
	}
	renderKeys() {
		if (this.held.length) {
			let t = f(`${this.held.join("+")}+A`, { locale: this.i18n.locale }).slice(0, -1);
			return e`${t.map((t) => e`<bk-kbd size=${this.size}>${t}</bk-kbd>`)}<span class="placeholder">…</span>`;
		}
		return this.value ? e`<bk-kbd size=${this.size} keys=${this.value}></bk-kbd>` : e`<span class="placeholder">${this.placeholder ?? this.i18n.t("shortcutPlaceholder")}</span>`;
	}
	get clearTabbable() {
		return this.singleKey;
	}
	render() {
		let t = this.label ? void 0 : this.forwardedName;
		return this.renderField(e`<div class=${this.boxClass} part="box">
      ${this.renderStart()}
      ${this.renderPrefix()}
      <div class="record">
        <span class="keys" part="keys" aria-hidden="true">${this.renderKeys()}</span>
        <input part="input" id="control" type="text" inputmode="none" autocomplete="off" spellcheck="false"
          ?data-bk-records-keys=${this.changeable}
          .value=${r(this.spoken)} placeholder=${this.placeholder ?? this.i18n.t("shortcutPlaceholder")}
          ?disabled=${this.isDisabled} ?readonly=${this.readonly} aria-label=${n(t)}
          aria-describedby=${n(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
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
