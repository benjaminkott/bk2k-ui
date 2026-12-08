import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/slots-DualW99_.js";
import "./chunks/form-control-BDxAaLxz.js";
import "./chunks/styles-3vLLuSM_.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CebgjnQr.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/late-BHe9NkKA.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./chunks/clipboard-kC6D0p-w.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./chunks/undo-BqrhmdQf.js";
import { a as e, n as t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/if-defined-z_20pBRr.js";
import { t as i } from "./chunks/live-CgLyfc6z.js";
import { a, i as o, t as s } from "./chunks/define-CbD8c8_C.js";
import { n as c, t as l } from "./chunks/events-CslF_ewR.js";
import { t as u } from "./chunks/own-text-mpZVnMyX.js";
import { r as d } from "./chunks/submit-BjBGB8OW.js";
import { i as f, n as p, t as m } from "./chunks/tags-B1CnFAX-.js";
import { t as h } from "./chunks/text-field-CrNW17I2.js";
import "./bk-chip.js";
import { c as g, l as _ } from "./chunks/i18n-C25ICsGB.js";
// dist/i18n/parts/load/components/bk-input-tags.js
_("en", "components/bk-input-tags", {
	clear: "Clear",
	remove: "Remove",
	removed: "Removed",
	valueRequired: "Enter a value."
}), g("components/bk-input-tags", { de: () => import("./chunks/bk-input-tags-BOqzw91N.js") });
// dist/components/bk-input-tags.js
function v(e) {
	return u(e).trim();
}
var y = /* @__PURE__ */ new Map();
function b(e) {
	let t = y.get(e);
	return t || y.set(e, t = new Intl.ListFormat(e, {
		type: "unit",
		style: "short"
	})), t;
}
var x = class extends h {
	static properties = {
		...h.properties,
		values: {
			attribute: !1,
			noAccessor: !0
		},
		placeholder: {},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		enterKeyHint: { attribute: "enterkeyhint" },
		separators: {},
		text: { state: !0 }
	};
	static styles = [
		h.styles,
		f("input-tags"),
		n`
    :host { --_bk-text-field-font-size: var(--bk-input-tags-font-size); }
  `
	];
	own = [];
	defaultValues = [];
	connectedOnce = !1;
	observer = a(() => this.requestUpdate());
	split = new m();
	constructor() {
		super(), this.readonly = !1, this.enterKeyHint = "", this.text = "";
	}
	get chips() {
		let e = o(this);
		return e ? [...e.children].filter((e) => e.localName === "bk-chip" && !e.slot) : [];
	}
	get controlled() {
		return this.chips.length > 0;
	}
	get values() {
		let e = this.chips;
		return e.length ? e.filter((e) => !e.hasAttribute("removed")).map(v) : [...this.own];
	}
	set values(e) {
		let t = this.values;
		this.own = [...new Set((e ?? []).map(String).filter(Boolean))], this.requestUpdate("values", t);
	}
	connectedCallback() {
		super.connectedCallback(), this.connectedOnce || (this.connectedOnce = !0, this.defaultValues.length || (this.defaultValues = [...this.own])), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributes: !0,
			attributeFilter: ["removed", "slot"]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	get control() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	get changeable() {
		return super.changeable && !this.readonly;
	}
	formValue() {
		let e = this.values;
		if (!this.name || !e.length) return null;
		let t = new FormData();
		for (let n of e) t.append(this.name, n);
		return t;
	}
	formState() {
		return JSON.stringify(this.values);
	}
	resetValue() {
		this.values = [...this.defaultValues], this.text = "";
	}
	restoreValue(e) {
		try {
			let t = JSON.parse(e);
			Array.isArray(t) && (this.values = t);
		} catch {}
	}
	computeValidity() {
		return this.required && !this.values.length ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("valueRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	get filled() {
		return !!this.text || !this.controlled && this.own.length > 0;
	}
	emptyValue() {
		if (this.text = "", this.controlled || !this.own.length) return !1;
		this.values = [];
	}
	commit(e) {
		let t = this.own;
		e.join("\0") !== t.join("\0") && (this.own = e, this.requestUpdate("values", t), l(this, "input"), l(this, "change"));
	}
	addValues(e) {
		let t = [], n = this.own;
		for (let r of e) (this.controlled ? this.values : n).includes(r) || (c(this, "add", { value: r }, !0) ? this.controlled || (n = [...n, r]) : t.push(r));
		return this.controlled || this.commit(n), t;
	}
	addTyped() {
		let e = this.text.trim();
		e && this.addValues([e]).length || (this.text = "");
	}
	removeValue(e, t) {
		c(this, "remove", {
			value: e,
			chip: t
		}, !0) && !this.controlled && this.commit(this.own.filter((t) => t !== e));
	}
	get lastTag() {
		if (!this.controlled) return this.own.length ? { value: this.own[this.own.length - 1] } : void 0;
		let e = this.chips.filter((e) => !e.hasAttribute("removed")).pop();
		return e ? {
			value: v(e),
			chip: e
		} : void 0;
	}
	onInput(e) {
		e.stopPropagation(), this.text = e.target.value;
	}
	onKeydown(e) {
		if (this.changeable && !e.isComposing) {
			switch (e.key) {
				case "Enter": {
					if (this.text.trim()) {
						e.preventDefault(), this.addTyped();
						return;
					}
					let t = this.internals.form;
					t && setTimeout(() => d(t));
					return;
				}
				case "Backspace": {
					let t = this.text ? void 0 : this.lastTag;
					if (!t) return;
					e.preventDefault(), this.removeValue(t.value, t.chip);
					return;
				}
			}
			this.split.ends(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && (e.preventDefault(), this.addTyped());
		}
	}
	onPaste(e) {
		if (!this.changeable) return;
		let t = p(e, this.text, this.split);
		t && (this.text = this.split.join(this.addValues(t)));
	}
	onFocusOut(e) {
		let t = e.relatedTarget;
		t && (this.renderRoot.contains(t) || this.contains(t)) || this.changeable && this.text.trim() && this.addTyped();
	}
	onBoxClick(e) {
		this.isDisabled || e.composedPath().some((e) => e instanceof Element && (e.localName === "bk-chip" || e.classList.contains("clear") || e.parentElement === this && e.slot === "end")) || this.control?.focus();
	}
	onSlottedRemove(e) {
		let t = e.target;
		t.localName === "bk-chip" && t.parentElement === this && (e.stopPropagation(), this.changeable && this.removeValue(v(t), t));
	}
	onTagRemove(e, t) {
		e.stopPropagation(), this.changeable && (this.removeValue(t), this.control?.focus());
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("separators") && (this.split = new m(this.separators)), (e.has("readonly") || e.has("disabled")) && !this.changeable && (this.text = "");
	}
	render() {
		let n = this.controlled, a = this.values, o = n || a.length > 0, s = this.descriptionIds(a.length ? "tags-text" : void 0), c = this.changeable, l = this.showInvalid;
		return e`<div @focusout=${this.onFocusOut}>
      ${this.renderField(e`<div class="${this.boxClass}${o ? " has-tags" : ""}${o && !this.hasLead ? " tags-first" : ""}" part="box" @click=${this.onBoxClick}>
        ${this.renderStart()}
        ${this.renderPrefix()}
        <div class="values">
          <span class="tags">${n ? t : this.own.map((t) => e`<bk-chip part="tag" size=${this.size} ?removable=${c}
            @remove=${(e) => this.onTagRemove(e, t)}>${t}</bk-chip>`)}<slot @remove=${this.onSlottedRemove}></slot></span>
          <input part="input" id="control" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
            enterkeyhint=${r(this.enterKeyHint || void 0)} .value=${i(this.text)}
            placeholder=${r(o ? void 0 : this.placeholder)} ?disabled=${this.isDisabled} ?readonly=${this.readonly}
            aria-label=${r(this.label ? void 0 : this.forwardedName)} aria-describedby=${r(s)}
            aria-required=${this.required ? "true" : "false"} aria-invalid=${l ? "true" : "false"}
            @input=${this.onInput} @paste=${this.onPaste} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          ${a.length ? e`<span class="sr-only" id="tags-text">${b(this.i18n.locale).format(a)}</span>` : t}
        </div>
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
      </div>`)}
    </div>`;
	}
};
s("bk-input-tags", x);
export { x as BkInputTags };
