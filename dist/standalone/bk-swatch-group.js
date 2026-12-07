import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/slots-KrBbC9yh.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BMvn17E7.js";
import "./bk-swatch.js";
import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { a as n, i as r, t as i } from "./chunks/define-BvAAyfAu.js";
import { t as a } from "./chunks/events-CslF_ewR.js";
import { n as o, t as s } from "./chunks/field-DkBkSgJI.js";
import { t as c } from "./chunks/form-control-DtPU7Za1.js";
import { s as l, t as u, v as d } from "./chunks/styles-DasXxGNe.js";
import { n as f, t as p } from "./chunks/swatches-CezBzmmK.js";
import { c as m, l as h, t as g } from "./chunks/i18n-BcvrIcOe.js";
// dist/i18n/parts/load/components/bk-swatch-group.js
h("en", "components/bk-swatch-group", {
	colorRequired: "Select a colour.",
	colorSwatch: "Colour {value}",
	colorSwatches: "Swatches",
	noColor: "No colour"
}), m("components/bk-swatch-group", { de: () => import("./chunks/bk-swatch-group-XV0u0fvm.js") });
// dist/components/bk-swatch-group.js
var _ = class extends c {
	static properties = {
		...c.properties,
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
	i18n = new g(this);
	items = [];
	observer = n(() => this.requestUpdate());
	constructor() {
		super(), this.optional = !1, this.value = "", this.colors = [], this.label = "", this.hint = "", this.size = "md", this.shape = "square", this.clearable = !1, this.noneLabel = "";
	}
	static styles = [
		u,
		d,
		l,
		f("--bk-swatches"),
		t`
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
		}) : [...r(this)?.querySelectorAll("option") ?? []].map((e) => ({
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
		this.isDisabled || t === this.value || (this.value = t, a(this, "input"), a(this, "change"));
	}
	render() {
		let t = this.validationText, n = this.items.findIndex((e) => e.color === this.value);
		return e`${o({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: t,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "",
			control: p({
				host: this,
				items: this.items,
				checked: n,
				disabled: this.isDisabled,
				shape: this.shape,
				labelledby: this.label ? "label" : void 0,
				label: this.forwardedName || this.i18n.t("colorSwatches"),
				describedby: s(this.fieldHint(this.hint), t),
				required: this.required,
				invalid: this.invalid,
				pick: (e) => this.pick(e)
			})
		})}<slot></slot>`;
	}
};
i("bk-swatch-group", _);
export { _ as BkSwatchGroup };
