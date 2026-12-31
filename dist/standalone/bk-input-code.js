import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-C2tjcZWf.js";
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { c, d, r, t as o } from "./chunks/i18n-CZhU98gG.js";
import { t as s } from "./chunks/define-DhPnT8na.js";
import { t as a } from "./chunks/events-CslF_ewR.js";
import { n as m, t as u } from "./chunks/field-DvN_kc6t.js";
import { t as p } from "./chunks/form-control-kn61hlLt.js";
import { c as f, i, l, t as h } from "./chunks/styles-BzahBZEO.js";
// dist/i18n/parts/en/components/bk-input-code.js
c("en", "components/bk-input-code", {
	codeCharacter: "Character {n} of {m}",
	invalidValue: "Enter a valid value."
});
// dist/components/bk-input-code.js
var g = class extends p {
	static properties = {
		...p.properties,
		value: {},
		length: { type: Number },
		label: {},
		hint: {},
		error: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		inputmode: {},
		autofocus: { type: Boolean }
	};
	defaultValue;
	i18n = new o(this);
	completeValue = "";
	constructor() {
		super(), this.value = "", this.length = 6, this.label = "", this.hint = "", this.error = "", this.size = "md", this.inputmode = "numeric", this.autofocus = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && (this.defaultValue = this.getAttribute("value") ?? "");
	}
	static styles = [
		h,
		f,
		l,
		i,
		n`
    :host { display: block; --_bk-input-code-w: var(--bk-input-code-width, var(--bk-control-md)); }
    :host([size="sm"]) { --_bk-input-code-w: var(--bk-input-code-width, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-input-code-w: var(--bk-input-code-width, var(--bk-control-lg)); }
    .group { display: flex; gap: var(--bk-input-code-gap, var(--bk-space-2)); }
    input.box {
      display: block; flex: none; inline-size: var(--_bk-input-code-w); min-width: 0; padding: 0; margin: 0; text-align: center; font: inherit;
      font-size: var(--bk-input-code-font-size, var(--bk-type-lead)); font-weight: var(--bk-input-code-font-weight, var(--bk-weight-medium));
      font-variant-numeric: tabular-nums; caret-color: var(--bk-accent-solid);
    }
    :host([size="sm"]) input.box, :host([size="lg"]) input.box { padding-inline: 0; }
    :host([disabled]) input.box { cursor: not-allowed; }
  `
	];
	get cap() {
		return Math.max(1, Math.floor(this.length) || 6);
	}
	get digitsOnly() {
		return this.inputmode === "numeric" || this.inputmode === "decimal" || this.inputmode === "tel";
	}
	clean(e, t = this.cap) {
		let n = this.digitsOnly ? /\D/gu : /[^\p{L}\p{N}]/gu;
		return e.replace(n, "").slice(0, t);
	}
	willUpdate(e) {
		if (super.willUpdate(e), e.has("value") || e.has("length") || e.has("inputmode")) {
			let e = this.clean(this.value ?? "");
			e !== this.value && (this.value = e);
		}
	}
	get control() {
		return this.renderRoot?.querySelector("input[tabindex=\"0\"]") ?? null;
	}
	formValue() {
		return this.value;
	}
	resetValue() {
		this.value = this.defaultValue ?? "", this.completeValue = this.value.length === this.cap ? this.value : "";
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		let e = d(r(this), "invalidValue");
		return this.value.length === 0 ? this.required ? {
			flags: { valueMissing: !0 },
			message: e
		} : {
			flags: {},
			message: ""
		} : this.value.length < this.cap ? {
			flags: { tooShort: !0 },
			message: e
		} : {
			flags: {},
			message: ""
		};
	}
	box(e) {
		return this.renderRoot?.querySelectorAll("input")[e] ?? null;
	}
	focus(e) {
		this.control?.focus(e);
	}
	async goTo(e) {
		let t = Math.max(0, Math.min(this.cap - 1, e));
		await this.updateComplete;
		let n = this.box(t);
		n?.focus(), n?.select();
	}
	spread(e, t) {
		let n = Math.min(t, this.value.length), c = this.clean(e, this.cap - n);
		return c ? (this.commit(this.value.slice(0, n) + c + this.value.slice(n + c.length)), Math.min(this.cap - 1, n + c.length)) : t;
	}
	removeAt(e) {
		this.commit(this.value.slice(0, e) + this.value.slice(e + 1));
	}
	commit(e) {
		e !== this.value && (this.value = e, a(this, "input"), e.length === this.cap && e !== this.completeValue && a(this, "change"), this.completeValue = e.length === this.cap ? e : "");
	}
	get chars() {
		return Array.from({ length: this.cap }, (e, t) => this.value[t] ?? "");
	}
	onInput(e, t) {
		let n = e.target, c = this.clean(n.value);
		if (!c) {
			this.removeAt(t), n.value = this.value[t] ?? "";
			return;
		}
		let d = this.spread(c, t);
		n.value = this.value[t] ?? "", this.goTo(d);
	}
	onKeydown(e, t) {
		if (this.isDisabled) return;
		let n = this.matches(":dir(rtl)");
		switch (e.key) {
			case "Backspace": {
				e.preventDefault();
				let n = t < this.value.length ? t : this.value.length - 1;
				if (n < 0) break;
				this.removeAt(n), this.goTo(n);
				break;
			}
			case "Delete":
				e.preventDefault(), this.removeAt(t), this.goTo(t);
				break;
			case "ArrowLeft":
				e.preventDefault(), this.goTo(t + (n ? 1 : -1));
				break;
			case "ArrowRight":
				e.preventDefault(), this.goTo(t + (n ? -1 : 1));
				break;
			case "Home":
				e.preventDefault(), this.goTo(0);
				break;
			case "End": e.preventDefault(), this.goTo(this.cap - 1);
		}
	}
	onPaste(e, t) {
		e.preventDefault();
		let n = e.clipboardData?.getData("text") ?? "", c = this.clean(n);
		this.goTo(c.length >= this.cap ? this.spread(c, 0) : this.spread(c, t));
	}
	updated(e) {
		super.updated(e), e.has("autofocus") && this.autofocus && this.focus(), this.renderRoot.querySelectorAll("input").forEach((e, t) => {
			let n = this.value[t] ?? "";
			e.value !== n && (e.value = n);
		});
	}
	render() {
		let n = this.cap, c = this.chars, d = Math.min(this.value.length, n - 1), r = this.digitsOnly ? "numeric" : this.inputmode === "latin" ? "text" : this.inputmode, o = e`<div class="group" part="group" translate="no" role="group" aria-labelledby=${this.label ? "label" : t}
        aria-label=${this.label ? t : this.forwardedName ?? t} aria-describedby=${u(this.fieldHint(this.hint), this.error || this.validationText) ?? t}>
      ${c.map((c, o) => e`<input id=${o === 0 ? "box" : t} class="box ${this.invalid || this.error ? "has-error" : ""}" part="box" type="text" inputmode=${r}
        autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" .value=${c}
        tabindex=${o === d ? "0" : "-1"} aria-label=${this.i18n.t("codeCharacter", {
			n: o + 1,
			m: n
		})}
        aria-invalid=${this.invalid || this.error ? "true" : t} ?disabled=${this.isDisabled}
        @input=${(e) => this.onInput(e, o)} @keydown=${(e) => this.onKeydown(e, o)}
        @paste=${(e) => this.onPaste(e, o)} @focus=${(e) => e.target.select()}>`)}
    </div>`;
		return m({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.error || this.validationText,
			required: this.required,
			requiredText: this.requiredText,
			labelFor: "box",
			control: o
		});
	}
};
s("bk-input-code", g);
export { g as BkInputCode };
