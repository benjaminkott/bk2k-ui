import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-_JV9Pund.js";
import "./bk-swatch.js";
import { F as e, K as d, Q as f, Z as p, _ as i, c, ct as o, it as s, t, w as l } from "./chunks/base-s3v2ML2a.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a, n, r } from "./chunks/parts-Dij-JSZL.js";
import { n as m, t as h } from "./chunks/swatches-CTyKz9g_.js";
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
	observer = f(() => this.requestUpdate());
	constructor() {
		super(), this.optional = !1, this.value = "", this.colors = [], this.label = "", this.hint = "", this.size = "md", this.shape = "square", this.clearable = !1, this.noneLabel = "";
	}
	static styles = [
		i,
		e,
		l,
		m("--bk-swatches"),
		o`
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
		let d = (e) => this.i18n.t("colorSwatch", { value: e }), f = (this.colors.length ? this.colors.map((e) => typeof e == "string" ? {
			color: e,
			label: d(e)
		} : {
			color: e.color,
			label: e.label || d(e.color)
		}) : [...p(this)?.querySelectorAll("option") ?? []].map((e) => ({
			color: e.value,
			label: e.label || e.textContent?.trim() || d(e.value)
		}))).filter((e) => e.color);
		this.items = this.clearable ? [{
			color: "",
			label: this.noneLabel || this.i18n.t("noColor")
		}, ...f] : f;
	}
	pick(e) {
		let d = this.items[e]?.color ?? "";
		this.isDisabled || d === this.value || (this.value = d, g(this, "input"), g(this, "change"));
	}
	render() {
		let e = this.validationText, d = this.items.findIndex((e) => e.color === this.value);
		return s`${r({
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
				checked: d,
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
d("bk-swatch-group", u);
export { u as BkSwatchGroup };
