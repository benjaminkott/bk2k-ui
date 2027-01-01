import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/clipboard-B5C9ex8o.js";
import "./chunks/icons-shared-BTLH2kHh.js";
import { K as e, Q as t, Z as p, c, ct as v, it as a, tt as s } from "./chunks/base-DaKMC_vQ.js";
import { m, o, st as l } from "./chunks/common-B4VP6NqQ.js";
import { f, t as d, w as u } from "./chunks/parts-BT-EPJbj.js";
import { n, r, t as h } from "./chunks/counter-BU-ZT6ie.js";
import { _, g } from "./chunks/state-C5jUTwtS.js";
import { i, n as y, t as b } from "./chunks/tags-BCWYESd3.js";
import "./bk-chip.js";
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
	return u(e).trim();
}
var S = /* @__PURE__ */ new Map(), C = class extends d {
	static properties = {
		...d.properties,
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
		d.styles,
		i("input-tags"),
		n,
		v`
    :host { --_bk-text-field-font-size: var(--bk-input-tags-font-size); }
  `
	];
	own = [];
	defaultValues = [];
	connectedOnce = !1;
	observer = t(() => this.requestUpdate());
	split = new b();
	counterState = new h("valueCountLabel", "valuesLeft");
	constructor() {
		super(), this.readonly = !1, this.enterKeyHint = "", this.counter = !1, this.text = "";
	}
	get chips() {
		let e = p(this);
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
		let t = this.values, p = [...new Set((e ?? []).map(String).filter(Boolean))];
		this.hasUpdated && o(p, this.own) || (this.own = p, this.requestUpdate("values", t));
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
		for (let p of e) t.append(this.name, p);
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
		e.join("\0") !== t.join("\0") && (this.own = e, this.requestUpdate("values", t), g(this, "input"), g(this, "change"));
	}
	addValues(e) {
		let t = [], p = this.own;
		for (let c of e) (this.controlled ? this.values : p).includes(c) || (_(this, "add", { value: c }, !0) ? this.controlled || (p = [...p, c]) : t.push(c));
		return this.controlled || this.commit(p), t;
	}
	addTyped() {
		let e = this.text.trim();
		e && this.addValues([e]).length || (this.text = "");
	}
	removeValue(e, t) {
		_(this, "remove", {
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
					m(e, this.internals.form);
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
		let t = y(e, this.text, this.split);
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
		super.willUpdate(e), e.has("separators") && (this.split = new b(this.separators)), (e.has("readonly") || e.has("disabled")) && !this.changeable && (this.text = ""), this.counter && this.counterState.update(this.i18n, this.values.length, this.max, this.hasUpdated);
	}
	render() {
		var e, t;
		let p = this.controlled, c = this.values, v = p || c.length > 0, m = this.descriptionIds(c.length ? "tags-text" : void 0, this.counter ? "counter" : void 0), o = this.changeable, d = this.showInvalid;
		return a`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(a`<div class="${this.boxClass}${v ? " has-tags" : ""}${v && !this.hasLead ? " tags-first" : ""}" part="box" @click=${this.onBoxClick}>
        ${this.renderStart()}
        ${this.renderPrefix()}
        <div class="values">
          <span class="tags">${p ? s : this.own.map((e) => a`<bk-chip part="tag" size=${this.size} ?removable=${o}
            @remove=${(t) => this.onTagRemove(t, e)}>${e}</bk-chip>`)}<slot @remove=${this.onSlottedRemove}></slot></span>
          <input part="input" id="control" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
            enterkeyhint=${l(this.enterKeyHint || void 0)} .value=${f(this.text)}
            placeholder=${l(v ? void 0 : this.placeholder)} ?disabled=${this.isDisabled} ?readonly=${this.readonly}
            aria-label=${l(this.label ? void 0 : this.forwardedName)} aria-describedby=${l(m)}
            aria-required=${this.required ? "true" : "false"} aria-invalid=${d ? "true" : "false"}
            @input=${this.onInput} @paste=${this.onPaste} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          ${c.length ? a`<span class="sr-only" id="tags-text">${(e = this.i18n.locale, (t = S.get(e)) || S.set(e, t = new Intl.ListFormat(e, {
			type: "unit",
			style: "short"
		})), t).format(c)}</span>` : s}
        </div>
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${this.renderEnd()}
      </div>`, { footEnd: this.counter ? r(this.counterState) : void 0 })}
    </div>`;
	}
};
e("bk-input-tags", C);
export { C as BkInputTags };
