import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-DByvcmBg.js";
import "./bk-swatch.js";
import { $ as e, I as l, Q as f, T as p, _ as i, at as d, c, lt as s, q as o, t } from "./chunks/base-BHYrK8c5.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a, n, r } from "./chunks/parts-wdcVs4U-.js";
import { n as m, t as h } from "./chunks/swatches-5Q3OhCpG.js";
// dist/i18n/parts/en/components/bk-swatch-group.js
c("en", "components/bk-swatch-group", {
	colorRequired: "Select a colour.",
	colorSwatch: "Colour {value}",
	colorSwatches: "Swatches",
	noColor: "No colour"
});
// dist/components/bk-swatch-group.js
var u = class extends a {
	static properties = {
		...a.properties,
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
	i18n = new t(this);
	items = [];
	observer = e(() => this.requestUpdate());
	constructor() {
		super(), this.optional = !1, this.value = "", this.colors = [], this.label = "", this.hint = "", this.size = "md", this.shape = "square", this.clearable = !1, this.noneLabel = "";
	}
	static styles = [
		i,
		l,
		p,
		m("--bk-swatches"),
		s`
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
		let l = (e) => this.i18n.t("colorSwatch", { value: e }), p = (this.colors.length ? this.colors.map((e) => typeof e == "string" ? {
			color: e,
			label: l(e)
		} : {
			color: e.color,
			label: e.label || l(e.color)
		}) : [...f(this)?.querySelectorAll("option") ?? []].map((e) => ({
			color: e.value,
			label: e.label || e.textContent?.trim() || l(e.value)
		}))).filter((e) => e.color);
		this.items = this.clearable ? [{
			color: "",
			label: this.noneLabel || this.i18n.t("noColor")
		}, ...p] : p;
	}
	pick(e) {
		let l = this.items[e]?.color ?? "";
		this.isDisabled || l === this.value || (this.value = l, g(this, "input"), g(this, "change"));
	}
	render() {
		let e = this.validationText, l = this.items.findIndex((e) => e.color === this.value);
		return d`${r({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "",
			control: h({
				host: this,
				items: this.items,
				checked: l,
				disabled: this.isDisabled,
				shape: this.shape,
				labelledby: this.label ? "label" : void 0,
				label: this.forwardedName || this.i18n.t("colorSwatches"),
				describedby: n(this.fieldHint(this.hint), e),
				required: this.required,
				invalid: this.invalid,
				pick: (e) => this.pick(e)
			})
		})}<slot></slot>`;
	}
};
o("bk-swatch-group", u);
export { u as BkSwatchGroup };
