import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./bk-swatch.js";
import { a as e, u } from "./chunks/lit-CE6ENMV5.js";
import { o, s, t } from "./chunks/define-DGRS8iyw.js";
import { t as a } from "./chunks/events-CslF_ewR.js";
import { n, t as r } from "./chunks/field-DvN_kc6t.js";
import { t as l } from "./chunks/form-control-6Z_JN_KC.js";
import { c, t as i, y as d } from "./chunks/styles-BzahBZEO.js";
import { n as f, t as p } from "./chunks/swatches-FOeMFr8j.js";
import { c as m, t as h } from "./chunks/i18n-B_REup1t.js";
// dist/i18n/parts/en/components/bk-swatch-group.js
m("en", "components/bk-swatch-group", {
	colorRequired: "Select a colour.",
	colorSwatch: "Colour {value}",
	colorSwatches: "Swatches",
	noColor: "No colour"
});
// dist/components/bk-swatch-group.js
var g = class extends l {
	static properties = {
		...l.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: {},
		colors: { attribute: !1 },
		label: {},
		hint: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		shape: {
			reflect: !0,
			useDefault: !0
		},
		clearable: {
			type: Boolean,
			reflect: !0
		},
		noneLabel: { attribute: "none-label" }
	};
	defaultValue = "";
	i18n = new h(this);
	items = [];
	observer = s(() => this.requestUpdate());
	constructor() {
		super(), this.optional = !1, this.value = "", this.colors = [], this.label = "", this.hint = "", this.size = "md", this.shape = "square", this.clearable = !1, this.noneLabel = "";
	}
	static styles = [
		i,
		d,
		c,
		f("--bk-swatches"),
		u`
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
		let u = (e) => this.i18n.t("colorSwatch", { value: e }), s = (this.colors.length ? this.colors.map((e) => typeof e == "string" ? {
			color: e,
			label: u(e)
		} : {
			color: e.color,
			label: e.label || u(e.color)
		}) : [...o(this)?.querySelectorAll("option") ?? []].map((e) => ({
			color: e.value,
			label: e.label || e.textContent?.trim() || u(e.value)
		}))).filter((e) => e.color);
		this.items = this.clearable ? [{
			color: "",
			label: this.noneLabel || this.i18n.t("noColor")
		}, ...s] : s;
	}
	pick(e) {
		let u = this.items[e]?.color ?? "";
		this.isDisabled || u === this.value || (this.value = u, a(this, "input"), a(this, "change"));
	}
	render() {
		let u = this.validationText, o = this.items.findIndex((e) => e.color === this.value);
		return e`${n({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: u,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "",
			control: p({
				host: this,
				items: this.items,
				checked: o,
				disabled: this.isDisabled,
				shape: this.shape,
				labelledby: this.label ? "label" : void 0,
				label: this.forwardedName || this.i18n.t("colorSwatches"),
				describedby: r(this.fieldHint(this.hint), u),
				required: this.required,
				invalid: this.invalid,
				pick: (e) => this.pick(e)
			})
		})}<slot></slot>`;
	}
};
t("bk-swatch-group", g);
export { g as BkSwatchGroup };
