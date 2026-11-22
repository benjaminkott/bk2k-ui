import { f as e, l as t, o as n } from "./define-DuHOzgPA.js";
import { t as r } from "./i18n-1ETkcsDi.js";
import { t as i } from "./events-DQ4e9cPN.js";
import { n as a, t as o } from "./field-i54hod5N.js";
import { t as s } from "./form-control-Bk23G3Fw.js";
import { i as c, o as l, r as u, t as d, u as f } from "./styles-DGcyDZbc.js";
import "./bk-icon-BAW6f1lK.js";
// dist/internal/text-field.js
var p = e`
  /* --_font-size does not inherit from a field around this one: each field sets its own. */
  :host { display: block; --_font-size: initial; --_fs: var(--_font-size, var(--bk-type-body)); }
  :host([size="sm"]) { --_fs: var(--_font-size, var(--bk-type-small)); }
  :host([size="lg"]) { --_fs: var(--_font-size, var(--bk-type-lead)); }
  input, textarea {
    flex: 1; min-width: 0; width: 100%; padding: 0; margin: 0; border: 0; outline: 0; background: none;
    color: inherit; font: inherit; font-size: var(--_fs);
  }
  bk-icon.lead, ::slotted(bk-icon) { color: var(--bk-text-muted); --bk-icon-size: var(--_icon); }
  .affix {
    flex: none; font-size: var(--_fs); color: var(--bk-field-affix-color, var(--bk-text-muted));
    white-space: nowrap; user-select: none; cursor: text;
  }
  .action {
    --_hover: var(--bk-field-button-hover-bg, var(--bk-hover));
    --_pressed: var(--bk-field-button-pressed-bg, var(--bk-pressed));
    --_size: var(--bk-field-button-size, max(var(--bk-target-min), calc(var(--_icon) + 2 * var(--bk-space-1))));
    flex: none; display: grid; place-items: center; width: var(--_size); height: var(--_size); padding: 0; margin: 0; border: 0;
    border-radius: var(--bk-field-button-radius, var(--bk-radius-sm)); background: transparent;
    color: var(--bk-field-button-fg, var(--bk-text-muted)); font: inherit;
  }
  .action bk-icon { color: inherit; --bk-icon-size: var(--_icon); }
  /* Focus shows once: a focused button inside the box rings itself, the box stays calm. */
  .box:has(.action:focus) {
    border-color: var(--bk-field-border, var(--bk-line-mid)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
  }
  @media (forced-colors: active) { .action { color: ButtonText; } .action:disabled { color: GrayText; } }
`, m = class extends s {
	static properties = {
		...s.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		hint: {},
		error: {},
		icon: {},
		size: { reflect: !0 },
		prefixText: { attribute: "prefix" },
		suffixText: { attribute: "suffix" },
		clearable: {
			type: Boolean,
			reflect: !0
		},
		clearLabel: { attribute: "clear-label" }
	};
	static styles = [
		d,
		l,
		u,
		c,
		f,
		p
	];
	get leadIcon() {
		return this.icon;
	}
	i18n = new r(this);
	constructor() {
		super(), this.optional = !1, this.label = "", this.hint = "", this.error = "", this.size = "md", this.clearable = !1;
	}
	get editable() {
		return !this.isDisabled;
	}
	get errorText() {
		return this.error || this.validationText;
	}
	get showInvalid() {
		return this.invalid || !!this.error;
	}
	get boxClass() {
		return this.showInvalid ? "box has-error" : "box";
	}
	get showAffixes() {
		return !0;
	}
	descriptionIds(...e) {
		let t = this.showAffixes;
		return [
			t && this.prefixText ? "prefix" : void 0,
			t && this.suffixText ? "suffix" : void 0,
			o(this.hint, this.errorText),
			...e
		].filter(Boolean).join(" ") || void 0;
	}
	clear() {
		if (!this.filled || !this.editable) return;
		let e = this.emptyValue() !== !1;
		this.focus(), e && (i(this, "input"), i(this, "change"));
	}
	keepFocus(e) {
		e.preventDefault();
	}
	onAffixPointerdown = (e) => {
		e.preventDefault(), this.focus();
	};
	onClear = () => this.clear();
	renderStart() {
		let e = this.leadIcon;
		return t`<slot name="start">${e ? t`<bk-icon class="lead" name=${e}></bk-icon>` : n}</slot>`;
	}
	renderEnd() {
		return t`<slot name="end"></slot>`;
	}
	renderPrefix() {
		return this.showAffixes && this.prefixText ? t`<span class="affix" part="prefix" id="prefix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.prefixText}</span>` : n;
	}
	renderSuffix() {
		return this.showAffixes && this.suffixText ? t`<span class="affix" part="suffix" id="suffix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.suffixText}</span>` : n;
	}
	renderClear() {
		return this.clearable && this.filled && this.editable ? t`<button class="action interactive clear" part="clear-button" type="button" tabindex="-1"
          aria-label=${this.clearLabel || this.i18n.t("clear")} @pointerdown=${this.keepFocus} @click=${this.onClear}><bk-icon name="close"></bk-icon></button>` : n;
	}
	renderField(e, t = {}) {
		return a({
			label: this.label,
			hint: this.hint,
			error: this.errorText,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: t.labelFor ?? "control",
			control: e,
			footEnd: t.footEnd
		});
	}
};
export { m as t };
