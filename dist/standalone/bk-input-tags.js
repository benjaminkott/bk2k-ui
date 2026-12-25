import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/slots-Cd1uug7b.js";
import "./chunks/form-control-Br-yW5kK.js";
import "./chunks/styles-BFPFCrrC.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/late-DddvZkiF.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./chunks/clipboard-CcAHCFMh.js";
import "./chunks/layout-DFw2MQFo.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/undo-sFTjA9Vs.js";
import { a as e, n as t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as o } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as b } from "./chunks/live-ISisUpQe.js";
import { n, r, t as s } from "./chunks/counter-BS3LFQXn.js";
import { a, i, t as y } from "./chunks/define-C1_30Ewy.js";
import { n as d, t as f } from "./chunks/events-CslF_ewR.js";
import { t as p } from "./chunks/own-text-mpZVnMyX.js";
import { r as m } from "./chunks/submit-BjBGB8OW.js";
import { i as h, n as g, t as _ } from "./chunks/tags-CgAhFNum.js";
import { t as v } from "./chunks/text-field-DlHT_Mam.js";
import "./bk-chip.js";
import { c, l } from "./chunks/i18n-PfFKELlG.js";
// dist/i18n/parts/load/components/bk-input-tags.js
l("en", "components/bk-input-tags", {
	clear: "Clear",
	remove: "Remove",
	removed: "Removed",
	valueCountLabel: ({ max: e }) => e === "" ? {
		one: "{count} value",
		other: "{count} values"
	} : "{count} of {max} values",
	valueRequired: "Enter a value.",
	valuesAtMost: {
		by: "max",
		one: "Enter at most {max} value.",
		other: "Enter at most {max} values."
	},
	valuesLeft: {
		one: "{left} value left",
		other: "{left} values left"
	}
}), c("components/bk-input-tags", { de: () => import("./chunks/bk-input-tags-Cq5OYXgk.js") });
// dist/components/bk-input-tags.js
function x(e) {
	return p(e).trim();
}
var S = /* @__PURE__ */ new Map(), C = class extends v {
	static properties = {
		...v.properties,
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
		max: { type: Number },
		counter: {
			type: Boolean,
			reflect: !0
		},
		text: { state: !0 }
	};
	static styles = [
		v.styles,
		h("input-tags"),
		n,
		u`
    :host { --_bk-text-field-font-size: var(--bk-input-tags-font-size); }
  `
	];
	own = [];
	defaultValues = [];
	connectedOnce = !1;
	observer = a(() => this.requestUpdate());
	split = new _();
	counterState = new s("valueCountLabel", "valuesLeft");
	constructor() {
		super(), this.readonly = !1, this.enterKeyHint = "", this.counter = !1, this.text = "";
	}
	get chips() {
		let e = i(this);
		return e ? [...e.children].filter((e) => e.localName === "bk-chip" && !e.slot) : [];
	}
	get controlled() {
		return this.chips.length > 0;
	}
	get values() {
		let e = this.chips;
		return e.length ? e.filter((e) => !e.hasAttribute("removed")).map(x) : [...this.own];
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
		for (let u of e) t.append(this.name, u);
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
		let e = this.values.length;
		return this.required && !e ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("valueRequired")
		} : this.max != null && e > this.max ? {
			flags: { rangeOverflow: !0 },
			message: this.i18n.t("valuesAtMost", { max: this.max })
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
		e.join("\0") !== t.join("\0") && (this.own = e, this.requestUpdate("values", t), f(this, "input"), f(this, "change"));
	}
	addValues(e) {
		let t = [], u = this.own;
		for (let o of e) (this.controlled ? this.values : u).includes(o) || (d(this, "add", { value: o }, !0) ? this.controlled || (u = [...u, o]) : t.push(o));
		return this.controlled || this.commit(u), t;
	}
	addTyped() {
		let e = this.text.trim();
		e && this.addValues([e]).length || (this.text = "");
	}
	removeValue(e, t) {
		d(this, "remove", {
			value: e,
			chip: t
		}, !0) && !this.controlled && this.commit(this.own.filter((t) => t !== e));
	}
	get lastTag() {
		if (!this.controlled) return this.own.length ? { value: this.own[this.own.length - 1] } : void 0;
		let e = this.chips.filter((e) => !e.hasAttribute("removed")).pop();
		return e ? {
			value: x(e),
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
					t && setTimeout(() => m(t));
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
		let t = g(e, this.text, this.split);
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
		t.localName === "bk-chip" && t.parentElement === this && (e.stopPropagation(), this.changeable && this.removeValue(x(t), t));
	}
	onTagRemove(e, t) {
		e.stopPropagation(), this.changeable && (this.removeValue(t), this.control?.focus());
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("separators") && (this.split = new _(this.separators)), (e.has("readonly") || e.has("disabled")) && !this.changeable && (this.text = ""), this.counter && this.counterState.update(this.i18n, this.values.length, this.max, this.hasUpdated);
	}
	render() {
		var u, n;
		let s = this.controlled, a = this.values, i = s || a.length > 0, y = this.descriptionIds(a.length ? "tags-text" : void 0, this.counter ? "counter" : void 0), d = this.changeable, f = this.showInvalid;
		return e`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(e`<div class="${this.boxClass}${i ? " has-tags" : ""}${i && !this.hasLead ? " tags-first" : ""}" part="box" @click=${this.onBoxClick}>
        ${this.renderStart()}
        ${this.renderPrefix()}
        <div class="values">
          <span class="tags">${s ? t : this.own.map((t) => e`<bk-chip part="tag" size=${this.size} ?removable=${d}
            @remove=${(e) => this.onTagRemove(e, t)}>${t}</bk-chip>`)}<slot @remove=${this.onSlottedRemove}></slot></span>
          <input part="input" id="control" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
            enterkeyhint=${o(this.enterKeyHint || void 0)} .value=${b(this.text)}
            placeholder=${o(i ? void 0 : this.placeholder)} ?disabled=${this.isDisabled} ?readonly=${this.readonly}
            aria-label=${o(this.label ? void 0 : this.forwardedName)} aria-describedby=${o(y)}
            aria-required=${this.required ? "true" : "false"} aria-invalid=${f ? "true" : "false"}
            @input=${this.onInput} @paste=${this.onPaste} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          ${a.length ? e`<span class="sr-only" id="tags-text">${(u = this.i18n.locale, (n = S.get(u)) || S.set(u, n = new Intl.ListFormat(u, {
			type: "unit",
			style: "short"
		})), n).format(a)}</span>` : t}
        </div>
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
      </div>`, { footEnd: this.counter ? r(this.counterState) : void 0 })}
    </div>`;
	}
};
y("bk-input-tags", C);
export { C as BkInputTags };
