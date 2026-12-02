import { p as e, t, u as n } from "./chunks/define-D5nfJz_H.js";
import { t as r } from "./chunks/events-DQ4e9cPN.js";
import { n as i, t as a } from "./chunks/field-DOeP_Pt8.js";
import { t as o } from "./chunks/form-control-APD7mgD_.js";
import { g as s, s as c, t as l } from "./chunks/styles-D8KtnTo9.js";
import { n as u, t as d } from "./chunks/swatches-gTuIiro5.js";
import { t as f } from "./chunks/i18n-CzvfUhTl.js";
// dist/components/bk-swatch-group.js
var p = class extends o {
	static properties = {
		...o.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: {},
		colors: { attribute: !1 },
		label: {},
		hint: {},
		size: { reflect: !0 },
		shape: { reflect: !0 },
		clearable: {
			type: Boolean,
			reflect: !0
		},
		noneLabel: { attribute: "none-label" }
	};
	defaultValue = "";
	i18n = new f(this);
	items = [];
	observer = new MutationObserver(() => this.requestUpdate());
	constructor() {
		super(), this.optional = !1, this.value = "", this.colors = [], this.label = "", this.hint = "", this.size = "md", this.shape = "square", this.clearable = !1, this.noneLabel = "";
	}
	static styles = [
		l,
		s,
		c,
		u("--bk-swatches"),
		e`
    :host { display: block; --_bk-swatch-row-size: var(--bk-swatch-group-size, var(--bk-control-md)); }
    :host([size="sm"]) { --_bk-swatch-row-size: var(--bk-swatch-group-size, var(--bk-control-sm)); }
    :host([size="lg"]) { --_bk-swatch-row-size: var(--bk-swatch-group-size, var(--bk-control-lg)); }
    :host([disabled]) .swatches { opacity: var(--bk-disabled-opacity); }
    slot { display: none; }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? this.value, this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributes: !0,
			attributeFilter: ["value", "label"]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	get control() {
		return this.renderRoot?.querySelector(".swatch[tabindex=\"0\"]") ?? null;
	}
	formValue() {
		return this.value || null;
	}
	resetValue() {
		this.value = this.defaultValue;
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		return this.required && !this.value ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("colorRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		this.control?.focus(e);
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = (e) => this.i18n.t("colorSwatch", { value: e }), n = (this.colors.length ? this.colors.map((e) => typeof e == "string" ? {
			color: e,
			label: t(e)
		} : {
			color: e.color,
			label: e.label || t(e.color)
		}) : [...this.querySelectorAll("option")].map((e) => ({
			color: e.value,
			label: e.label || e.textContent?.trim() || t(e.value)
		}))).filter((e) => e.color);
		this.items = this.clearable ? [{
			color: "",
			label: this.noneLabel || this.i18n.t("noColor")
		}, ...n] : n;
	}
	pick(e) {
		let t = this.items[e]?.color ?? "";
		this.isDisabled || t === this.value || (this.value = t, r(this, "input"), r(this, "change"));
	}
	render() {
		let e = this.validationText, t = this.items.findIndex((e) => e.color === this.value);
		return n`${i({
			label: this.label,
			hint: this.hint,
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "",
			control: d({
				host: this,
				items: this.items,
				checked: t,
				disabled: this.isDisabled,
				shape: this.shape,
				labelledby: this.label ? "label" : void 0,
				label: this.forwardedName || this.i18n.t("colorSwatches"),
				describedby: a(this.hint, e),
				required: this.required,
				invalid: this.invalid,
				pick: (e) => this.pick(e)
			})
		})}<slot></slot>`;
	}
};
t("bk-swatch-group", p);
export { p as BkSwatchGroup };
