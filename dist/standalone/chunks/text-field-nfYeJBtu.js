import "./tokens-CMJc0nX-.js";
import "./slots-BtFY2vtW.js";
import "./registry-BTiSxoP0.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, u as n } from "./lit-DhzMfPbw.js";
import { c as r, l as i, t as a } from "./i18n-BSqUlzdX.js";
import { t as o } from "./events-CslF_ewR.js";
import { n as s, t as c } from "./field-Dju4ZVjT.js";
import { t as l } from "./form-control-B4Hsw3p_.js";
import { i as u } from "./define-C0eNrWwq.js";
import { a as d, c as f, i as p, l as m, t as h, y as g } from "./styles-QZza-cKi.js";
import "./bk-icon-4P29r_Z8.js";
import "./close-CcDDKPf9.js";
// dist/i18n/parts/load/internal/text-field.js
i("en", "internal/text-field", {
	clear: "Clear",
	close: "Close"
}), r("internal/text-field", { de: () => import("./text-field-CJU9BiPn.js") });
// dist/internal/text-field.js
var _ = n`
  /* --_bk-text-field-font-size does not inherit from a field around this one: each field sets its own. */
  :host { display: block; --_bk-text-field-font-size: initial; --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-body)); }
  :host([size="sm"]) { --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-small)); }
  :host([size="lg"]) { --_bk-text-field-fs: var(--_bk-text-field-font-size, var(--bk-type-lead)); }
  input, textarea {
    flex: 1; min-width: 0; width: 100%; padding: 0; margin: 0; border: 0; outline: 0; background: none;
    color: inherit; font: inherit; font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px));
  }
  bk-icon.lead, ::slotted(bk-icon) { color: var(--bk-text-muted); --bk-icon-size: var(--_bk-control-icon); }
  .affix {
    flex: none; font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px)); color: var(--bk-field-affix-color, var(--bk-text-muted));
    white-space: nowrap; user-select: none; cursor: text;
  }
  .action {
    --_bk-interactive-hover: var(--bk-field-button-hover-bg, var(--bk-hover));
    --_bk-interactive-pressed: var(--bk-field-button-pressed-bg, var(--bk-pressed));
    --_bk-text-field-size: var(--bk-field-button-size, var(--_bk-control-box-button-size));
    flex: none; display: grid; place-items: center; width: var(--_bk-text-field-size); height: var(--_bk-text-field-size); padding: 0; margin: 0; border: 0;
    border-radius: var(--bk-field-button-radius, var(--_bk-control-box-button-radius)); background: transparent;
    color: var(--bk-field-button-fg, var(--bk-text-muted)); font: inherit;
  }
  .action bk-icon { color: inherit; --bk-icon-size: var(--_bk-control-icon); }
  /* The visible button keeps its size. On a coarse pointer the hit area grows up and down only: buttons sit side by side. */
  .action { position: relative; }
  .action::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
  /* Focus shows once: a focused button inside the box rings itself, the box stays calm. */
  .box:has(.action:focus) {
    border-color: var(--bk-field-border, var(--bk-line-strong)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
  }
  @media (forced-colors: active) { .action { color: ButtonText; } .action:disabled { color: GrayText; } }
`, v = class extends l {
	static fieldLayout = !0;
	static properties = {
		...l.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		hint: {},
		error: {},
		icon: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		prefixText: { attribute: "prefix" },
		suffixText: { attribute: "suffix" },
		clearable: {
			type: Boolean,
			reflect: !0
		},
		clearLabel: { attribute: "clear-label" },
		labelPosition: {
			attribute: "label-position",
			reflect: !0,
			useDefault: !0
		}
	};
	static styles = [
		h,
		f,
		m,
		p,
		d,
		g,
		_
	];
	get leadIcon() {
		return this.icon;
	}
	i18n = new a(this);
	constructor() {
		super(), this.optional = !1, this.label = "", this.hint = "", this.error = "", this.size = "md", this.clearable = !1, this.labelPosition = "top";
	}
	get changeable() {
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
			c(this.fieldHint(this.hint), this.errorText),
			...e
		].filter(Boolean).join(" ") || void 0;
	}
	clear() {
		if (!this.filled || !this.changeable) return;
		let e = this.emptyValue() !== !1;
		this.focus(), e && (o(this, "input"), o(this, "change"));
	}
	keepFocus(e) {
		e.preventDefault();
	}
	onAffixPointerdown = (e) => {
		e.preventDefault(), this.focus();
	};
	onClear = () => this.clear();
	get hasLead() {
		if (this.leadIcon || this.showAffixes && this.prefixText) return !0;
		let e = u(this);
		return !!e && [...e.children].some((e) => e.slot === "start");
	}
	renderStart() {
		let n = this.leadIcon;
		return e`<slot name="start">${n ? e`<bk-icon class="lead" name=${n}></bk-icon>` : t}</slot>`;
	}
	renderEnd() {
		return e`<slot name="end"></slot>`;
	}
	renderPrefix() {
		return this.showAffixes && this.prefixText ? e`<span class="affix" part="prefix" id="prefix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.prefixText}</span>` : t;
	}
	renderSuffix() {
		return this.showAffixes && this.suffixText ? e`<span class="affix" part="suffix" id="suffix" aria-hidden="true" @pointerdown=${this.onAffixPointerdown}>${this.suffixText}</span>` : t;
	}
	get hasClear() {
		return this.clearable;
	}
	get clearTabbable() {
		return !1;
	}
	renderClear() {
		return this.hasClear && this.filled && this.changeable ? e`<button class="action interactive clear" part="clear-button" type="button" tabindex=${this.clearTabbable ? "0" : "-1"}
          aria-label=${this.clearLabel || this.i18n.t("clear")} @pointerdown=${this.keepFocus} @click=${this.onClear}><bk-icon name="close"></bk-icon></button>` : t;
	}
	renderField(e, t = {}) {
		return s({
			label: this.label,
			hint: this.fieldHint(this.hint),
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
export { v as t };
