import { a as e, n as t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/if-defined-z_20pBRr.js";
import { t as i } from "./chunks/live-CgLyfc6z.js";
import { a, i as o, t as s } from "./chunks/define-BM8h1JiS.js";
import { n as c, t as l } from "./chunks/events-CslF_ewR.js";
import { r as u } from "./chunks/submit-BjBGB8OW.js";
import { n as d, t as f } from "./chunks/tags-CMLAGsVw.js";
import { t as p } from "./chunks/text-field-C6E6jQRs.js";
import "./bk-chip.js";
import { c as m, l as h } from "./chunks/i18n-BpRq73k0.js";
// dist/i18n/parts/load/components/bk-input-tags.js
h("en", "components/bk-input-tags", {
	clear: "Clear",
	remove: "Remove",
	removed: "Removed",
	valueRequired: "Enter a value."
}), m("components/bk-input-tags", { de: () => import("./chunks/bk-input-tags-D649_H-3.js") });
// dist/components/bk-input-tags.js
function g(e) {
	return [...e.childNodes].filter((e) => !(e instanceof Element && e.slot)).map((e) => e.textContent ?? "").join("").trim();
}
var _ = /* @__PURE__ */ new Map();
function v(e) {
	let t = _.get(e);
	return t || _.set(e, t = new Intl.ListFormat(e, {
		type: "unit",
		style: "short"
	})), t;
}
var y = class extends p {
	static properties = {
		...p.properties,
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
		text: { state: !0 }
	};
	static styles = [
		p.styles,
		d("input-tags"),
		n`
    :host { --_bk-text-field-font-size: var(--bk-input-tags-font-size); }
  `
	];
	own = [];
	defaultValues = [];
	connectedOnce = !1;
	observer = a(() => this.requestUpdate());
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
		return e.length ? e.filter((e) => !e.hasAttribute("removed")).map(g) : [...this.own];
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
			value: g(e),
			chip: e
		} : void 0;
	}
	onInput(e) {
		e.stopPropagation(), this.text = e.target.value;
	}
	onKeydown(e) {
		if (this.changeable && !e.isComposing) switch (e.key) {
			case "Enter": {
				if (this.text.trim()) {
					e.preventDefault(), this.addTyped();
					return;
				}
				let t = this.internals.form;
				t && setTimeout(() => u(t));
				return;
			}
			case ",":
				e.preventDefault(), this.addTyped();
				return;
			case "Backspace": {
				let t = this.text ? void 0 : this.lastTag;
				if (!t) return;
				e.preventDefault(), this.removeValue(t.value, t.chip);
				return;
			}
		}
	}
	onPaste(e) {
		if (!this.changeable) return;
		let t = f(e, this.text);
		t && (this.text = this.addValues(t).join(", "));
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
		t.localName === "bk-chip" && t.parentElement === this && (e.stopPropagation(), this.changeable && this.removeValue(g(t), t));
	}
	onTagRemove(e, t) {
		e.stopPropagation(), this.changeable && (this.removeValue(t), this.control?.focus());
	}
	willUpdate(e) {
		super.willUpdate(e), (e.has("readonly") || e.has("disabled")) && !this.changeable && (this.text = "");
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
          ${a.length ? e`<span class="sr-only" id="tags-text">${v(this.i18n.locale).format(a)}</span>` : t}
        </div>
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
      </div>`)}
    </div>`;
	}
};
s("bk-input-tags", y);
export { y as BkInputTags };
