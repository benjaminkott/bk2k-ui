import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/form-control-6Z_JN_KC.js";
import "./chunks/styles-BzahBZEO.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./chunks/clipboard-9veLlMDp.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/undo-sFTjA9Vs.js";
import { a as e, n as t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as a } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as h } from "./chunks/live-ISisUpQe.js";
import { n } from "./chunks/same-data-Cn9XjJGn.js";
import { n as l, r, t as b } from "./chunks/counter-DSXV31aH.js";
import { o, s, t as d } from "./chunks/define-DGRS8iyw.js";
import { n as f, t as p } from "./chunks/events-CslF_ewR.js";
import { t as m } from "./chunks/own-text-mpZVnMyX.js";
import { i } from "./chunks/submit-BFiXnMTZ.js";
import { i as g, n as _, t as v } from "./chunks/tags-CgAhFNum.js";
import { t as y } from "./chunks/text-field-CxZr2V37.js";
import "./bk-chip.js";
import { c } from "./chunks/i18n-B_REup1t.js";
// dist/i18n/parts/en/components/bk-input-tags.js
c("en", "components/bk-input-tags", {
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
});
// dist/components/bk-input-tags.js
function x(e) {
	return m(e).trim();
}
var S = /* @__PURE__ */ new Map(), C = class extends y {
	static properties = {
		...y.properties,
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
		y.styles,
		g("input-tags"),
		l,
		u`
    :host { --_bk-text-field-font-size: var(--bk-input-tags-font-size); }
  `
	];
	own = [];
	defaultValues = [];
	connectedOnce = !1;
	observer = s(() => this.requestUpdate());
	split = new v();
	counterState = new b("valueCountLabel", "valuesLeft");
	constructor() {
		super(), this.readonly = !1, this.enterKeyHint = "", this.counter = !1, this.text = "";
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
		return e.length ? e.filter((e) => !e.hasAttribute("removed")).map(x) : [...this.own];
	}
	set values(e) {
		let t = this.values, u = [...new Set((e ?? []).map(String).filter(Boolean))];
		this.hasUpdated && n(u, this.own) || (this.own = u, this.requestUpdate("values", t));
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
		e.join("\0") !== t.join("\0") && (this.own = e, this.requestUpdate("values", t), p(this, "input"), p(this, "change"));
	}
	addValues(e) {
		let t = [], u = this.own;
		for (let a of e) (this.controlled ? this.values : u).includes(a) || (f(this, "add", { value: a }, !0) ? this.controlled || (u = [...u, a]) : t.push(a));
		return this.controlled || this.commit(u), t;
	}
	addTyped() {
		let e = this.text.trim();
		e && this.addValues([e]).length || (this.text = "");
	}
	removeValue(e, t) {
		f(this, "remove", {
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
				case "Enter":
					if (this.text.trim()) {
						e.preventDefault(), this.addTyped();
						return;
					}
					i(e, this.internals.form);
					return;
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
		let t = _(e, this.text, this.split);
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
		super.willUpdate(e), e.has("separators") && (this.split = new v(this.separators)), (e.has("readonly") || e.has("disabled")) && !this.changeable && (this.text = ""), this.counter && this.counterState.update(this.i18n, this.values.length, this.max, this.hasUpdated);
	}
	render() {
		var u, n;
		let l = this.controlled, b = this.values, o = l || b.length > 0, s = this.descriptionIds(b.length ? "tags-text" : void 0, this.counter ? "counter" : void 0), d = this.changeable, f = this.showInvalid;
		return e`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(e`<div class="${this.boxClass}${o ? " has-tags" : ""}${o && !this.hasLead ? " tags-first" : ""}" part="box" @click=${this.onBoxClick}>
        ${this.renderStart()}
        ${this.renderPrefix()}
        <div class="values">
          <span class="tags">${l ? t : this.own.map((t) => e`<bk-chip part="tag" size=${this.size} ?removable=${d}
            @remove=${(e) => this.onTagRemove(e, t)}>${t}</bk-chip>`)}<slot @remove=${this.onSlottedRemove}></slot></span>
          <input part="input" id="control" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
            enterkeyhint=${a(this.enterKeyHint || void 0)} .value=${h(this.text)}
            placeholder=${a(o ? void 0 : this.placeholder)} ?disabled=${this.isDisabled} ?readonly=${this.readonly}
            aria-label=${a(this.label ? void 0 : this.forwardedName)} aria-describedby=${a(s)}
            aria-required=${this.required ? "true" : "false"} aria-invalid=${f ? "true" : "false"}
            @input=${this.onInput} @paste=${this.onPaste} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          ${b.length ? e`<span class="sr-only" id="tags-text">${(u = this.i18n.locale, (n = S.get(u)) || S.set(u, n = new Intl.ListFormat(u, {
			type: "unit",
			style: "short"
		})), n).format(b)}</span>` : t}
        </div>
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
      </div>`, { footEnd: this.counter ? r(this.counterState) : void 0 })}
    </div>`;
	}
};
d("bk-input-tags", C);
export { C as BkInputTags };
