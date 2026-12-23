import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./chunks/clipboard-CIIiI2y1.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/error-VFmU_dyR.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/remove-BfjZtp2L.js";
import "./chunks/undo-CtWJZ_3L.js";
import { a as e, n as t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/if-defined-Cl56BkEC.js";
import { t as i } from "./chunks/live-Cp7PpI3U.js";
import { n as a, r as o, t as s } from "./chunks/counter-x-tcrjcZ.js";
import { a as c, i as l, t as u } from "./chunks/define-C0eNrWwq.js";
import { n as d, t as f } from "./chunks/events-CslF_ewR.js";
import { t as p } from "./chunks/own-text-mpZVnMyX.js";
import { r as m } from "./chunks/submit-BjBGB8OW.js";
import { i as h, n as g, t as _ } from "./chunks/tags-BitDZegW.js";
import { t as v } from "./chunks/text-field-CKVEMEuH.js";
import "./bk-chip.js";
import { c as y, l as b } from "./chunks/i18n-Bmm0-lrE.js";
// dist/i18n/parts/load/components/bk-input-tags.js
b("en", "components/bk-input-tags", {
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
}), y("components/bk-input-tags", { de: () => import("./chunks/bk-input-tags-D3JpPalt.js") });
// dist/components/bk-input-tags.js
function x(e) {
	return p(e).trim();
}
var S = /* @__PURE__ */ new Map();
function C(e) {
	let t = S.get(e);
	return t || S.set(e, t = new Intl.ListFormat(e, {
		type: "unit",
		style: "short"
	})), t;
}
var w = class extends v {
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
		a,
		n`
    :host { --_bk-text-field-font-size: var(--bk-input-tags-font-size); }
  `
	];
	own = [];
	defaultValues = [];
	connectedOnce = !1;
	observer = c(() => this.requestUpdate());
	split = new _();
	counterState = new s("valueCountLabel", "valuesLeft");
	constructor() {
		super(), this.readonly = !1, this.enterKeyHint = "", this.counter = !1, this.text = "";
	}
	get chips() {
		let e = l(this);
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
		let t = [], n = this.own;
		for (let r of e) (this.controlled ? this.values : n).includes(r) || (d(this, "add", { value: r }, !0) ? this.controlled || (n = [...n, r]) : t.push(r));
		return this.controlled || this.commit(n), t;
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
		let n = this.controlled, a = this.values, s = n || a.length > 0, c = this.descriptionIds(a.length ? "tags-text" : void 0, this.counter ? "counter" : void 0), l = this.changeable, u = this.showInvalid;
		return e`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(e`<div class="${this.boxClass}${s ? " has-tags" : ""}${s && !this.hasLead ? " tags-first" : ""}" part="box" @click=${this.onBoxClick}>
        ${this.renderStart()}
        ${this.renderPrefix()}
        <div class="values">
          <span class="tags">${n ? t : this.own.map((t) => e`<bk-chip part="tag" size=${this.size} ?removable=${l}
            @remove=${(e) => this.onTagRemove(e, t)}>${t}</bk-chip>`)}<slot @remove=${this.onSlottedRemove}></slot></span>
          <input part="input" id="control" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
            enterkeyhint=${r(this.enterKeyHint || void 0)} .value=${i(this.text)}
            placeholder=${r(s ? void 0 : this.placeholder)} ?disabled=${this.isDisabled} ?readonly=${this.readonly}
            aria-label=${r(this.label ? void 0 : this.forwardedName)} aria-describedby=${r(c)}
            aria-required=${this.required ? "true" : "false"} aria-invalid=${u ? "true" : "false"}
            @input=${this.onInput} @paste=${this.onPaste} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          ${a.length ? e`<span class="sr-only" id="tags-text">${C(this.i18n.locale).format(a)}</span>` : t}
        </div>
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
      </div>`, { footEnd: this.counter ? o(this.counterState) : void 0 })}
    </div>`;
	}
};
u("bk-input-tags", w);
export { w as BkInputTags };
