import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, c, ct as n, it as h } from "./chunks/base-DaKMC_vQ.js";
import { R as i, T as a, b as o, j as s, k as p, m, st as u, x as d } from "./chunks/common-YuB8hGS8.js";
import { f, t } from "./chunks/parts-QQiPdDw7.js";
import { g, r } from "./chunks/state-C5jUTwtS.js";
// dist/i18n/parts/en/components/bk-input-shortcut.js
c("en", "components/bk-input-shortcut", {
	shortcutKeyUnusable: "A shortcut cannot contain this key. Press another key.",
	shortcutNeedsModifier: "Hold {keys} while you press the key.",
	shortcutPlaceholder: "Press the keys",
	shortcutRemoved: "Shortcut removed",
	shortcutRequired: "Press the keys for the shortcut.",
	shortcutSet: "Shortcut: {keys}"
});
// dist/components/bk-input-shortcut.js
var l = /* @__PURE__ */ new Set([
	"Control",
	"Shift",
	"Alt",
	"Meta",
	"AltGraph",
	"OS"
]), _ = class extends t {
	static properties = {
		...t.properties,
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
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "", this.unsubscribe = i(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [t.styles, n`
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
		this.value = "", this.note = "", r(this.i18n.t("shortcutRemoved"), { source: this });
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
		let e = this.i18n.locale, c = a(), n = [
			"Ctrl",
			"Alt",
			"Meta"
		].map((n) => d(`${n}+A`, {
			locale: e,
			apple: c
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
		this.note = e, r(this.noteText, { source: this });
	}
	accepts(e, c) {
		return this.singleKey || c.some((e) => e !== "Shift") || c.length > 0 && [...e.key].length > 1 && e.key !== "Dead";
	}
	onKeydown(e) {
		if (!this.changeable || e.isComposing) return;
		let c = s(e), n = !c.length;
		if (e.key === "Tab" && (n || c.join() === "Shift") || e.key === "Escape" && n) return;
		if (!this.singleKey && n && e.key === "Enter") {
			let c = this.internals.form;
			if (!c) return;
			e.preventDefault(), e.repeat || m(e, c);
			return;
		}
		if (e.preventDefault(), e.stopPropagation(), e.repeat) return;
		if (this.note = "", l.has(e.key)) {
			this.held = c;
			return;
		}
		if (this.held = [], !this.singleKey && n && (e.key === "Backspace" || e.key === "Delete")) {
			this.clear();
			return;
		}
		let h = p(e);
		if (!h) return this.refuse("key");
		if (!this.accepts(e, c)) return this.refuse("modifier");
		let i = h !== this.value;
		this.value = h, r(this.i18n.t("shortcutSet", { keys: this.spoken }), { source: this }), i && (g(this, "input"), g(this, "change"));
	}
	onKeyup(e) {
		this.held.length && (this.held = s(e));
	}
	onBlur() {
		this.held = [], this.note = "";
	}
	refuseText(e) {
		e.preventDefault();
	}
	get spoken() {
		return this.value ? o(this.value, { locale: this.i18n.locale }) : "";
	}
	renderKeys() {
		if (this.held.length) {
			let e = d(`${this.held.join("+")}+A`, { locale: this.i18n.locale }).slice(0, -1);
			return h`${e.map((e) => h`<bk-kbd size=${this.size}>${e}</bk-kbd>`)}<span class="placeholder">…</span>`;
		}
		return this.value ? h`<bk-kbd size=${this.size} keys=${this.value}></bk-kbd>` : h`<span class="placeholder">${this.placeholder ?? this.i18n.t("shortcutPlaceholder")}</span>`;
	}
	get clearTabbable() {
		return this.singleKey;
	}
	render() {
		let e = this.label ? void 0 : this.forwardedName;
		return this.renderField(h`<div class=${this.boxClass} part="box">
      ${this.renderStart()}
      ${this.renderPrefix()}
      <div class="record">
        <span class="keys" part="keys" aria-hidden="true">${this.renderKeys()}</span>
        <input part="input" id="control" type="text" inputmode="none" autocomplete="off" spellcheck="false"
          ?data-bk-records-keys=${this.changeable}
          .value=${f(this.spoken)} placeholder=${this.placeholder ?? this.i18n.t("shortcutPlaceholder")}
          ?disabled=${this.isDisabled} ?readonly=${this.readonly} aria-label=${u(e)}
          aria-describedby=${u(this.descriptionIds())} aria-required=${this.required ? "true" : "false"}
          aria-invalid=${this.showInvalid ? "true" : "false"}
          @beforeinput=${this.refuseText} @keydown=${this.onKeydown} @keyup=${this.onKeyup} @blur=${this.onBlur} />
      </div>
      ${this.renderSuffix()}
      ${this.renderClear()}
      ${this.renderEnd()}
    </div>`);
	}
};
e("bk-input-shortcut", _);
export { _ as BkInputShortcut };
