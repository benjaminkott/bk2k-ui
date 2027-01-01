import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-_JV9Pund.js";
import { K as e, T as t, _ as n, b as i, c, ct as p, d, it as s, r, t as l, tt as u, w as o } from "./chunks/base-s3v2ML2a.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a, n as m, r as h } from "./chunks/parts-Dij-JSZL.js";
// dist/i18n/parts/en/components/bk-input-code.js
c("en", "components/bk-input-code", {
	codeCharacter: "Character {n} of {m}",
	invalidValue: "Enter a valid value."
});
// dist/components/bk-input-code.js
var f = class extends a {
	static properties = {
		...a.properties,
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
	i18n = new l(this);
	completeValue = "";
	constructor() {
		super(), this.value = "", this.length = 6, this.label = "", this.hint = "", this.error = "", this.size = "md", this.inputmode = "numeric", this.autofocus = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue === void 0 && (this.defaultValue = this.getAttribute("value") ?? "");
	}
	static styles = [
		n,
		o,
		t,
		i,
		p`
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
		let n = Math.min(t, this.value.length), i = this.clean(e, this.cap - n);
		return i ? (this.commit(this.value.slice(0, n) + i + this.value.slice(n + i.length)), Math.min(this.cap - 1, n + i.length)) : t;
	}
	removeAt(e) {
		this.commit(this.value.slice(0, e) + this.value.slice(e + 1));
	}
	commit(e) {
		e !== this.value && (this.value = e, g(this, "input"), e.length === this.cap && e !== this.completeValue && g(this, "change"), this.completeValue = e.length === this.cap ? e : "");
	}
	get chars() {
		return Array.from({ length: this.cap }, (e, t) => this.value[t] ?? "");
	}
	onInput(e, t) {
		let n = e.target, i = this.clean(n.value);
		if (!i) {
			this.removeAt(t), n.value = this.value[t] ?? "";
			return;
		}
		let c = this.spread(i, t);
		n.value = this.value[t] ?? "", this.goTo(c);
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
		let n = e.clipboardData?.getData("text") ?? "", i = this.clean(n);
		this.goTo(i.length >= this.cap ? this.spread(i, 0) : this.spread(i, t));
	}
	updated(e) {
		super.updated(e), e.has("autofocus") && this.autofocus && this.focus(), this.renderRoot.querySelectorAll("input").forEach((e, t) => {
			let n = this.value[t] ?? "";
			e.value !== n && (e.value = n);
		});
	}
	render() {
		let e = this.cap, t = this.chars, n = Math.min(this.value.length, e - 1), i = this.digitsOnly ? "numeric" : this.inputmode === "latin" ? "text" : this.inputmode, c = s`<div class="group" part="group" translate="no" role="group" aria-labelledby=${this.label ? "label" : u}
        aria-label=${this.label ? u : this.forwardedName ?? u} aria-describedby=${m(this.fieldHint(this.hint), this.error || this.validationText) ?? u}>
      ${t.map((t, c) => s`<input id=${c === 0 ? "box" : u} class="box ${this.invalid || this.error ? "has-error" : ""}" part="box" type="text" inputmode=${i}
        autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" .value=${t}
        tabindex=${c === n ? "0" : "-1"} aria-label=${this.i18n.t("codeCharacter", {
			n: c + 1,
			m: e
		})}
        aria-invalid=${this.invalid || this.error ? "true" : u} ?disabled=${this.isDisabled}
        @input=${(e) => this.onInput(e, c)} @keydown=${(e) => this.onKeydown(e, c)}
        @paste=${(e) => this.onPaste(e, c)} @focus=${(e) => e.target.select()}>`)}
    </div>`;
		return h({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: this.error || this.validationText,
			required: this.required,
			requiredText: this.requiredText,
			labelFor: "box",
			control: c
		});
	}
};
e("bk-input-code", f);
export { f as BkInputCode };
