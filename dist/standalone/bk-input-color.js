import { a as e, l as t, n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/if-defined-C45FBiZz.js";
import { n as i, o as a, t as o } from "./chunks/anchor-Ds1-59El.js";
import { t as s } from "./chunks/define-WVebaTDP.js";
import { t as c } from "./chunks/events-DQ4e9cPN.js";
import { b as l, y as u } from "./chunks/styles-QDmRJ8kG.js";
import { t as d } from "./chunks/text-field-BQc6BjG5.js";
import { allowedFormats as f, normalizeColor as p } from "./bk-color-panel.js";
import "./chunks/bk-icon-CmSCZCNg.js";
import "./bk-swatch.js";
import "./chunks/chevron-down-CpVEjEyi.js";
// dist/components/bk-input-color.js
var m = 0, h = class extends d {
	static properties = {
		...d.properties,
		value: {},
		format: { reflect: !0 },
		formats: {},
		alpha: {
			type: Boolean,
			reflect: !0
		},
		swatches: { attribute: !1 },
		placeholder: {},
		expanded: { state: !0 }
	};
	defaultValue = "";
	key = `bk-color-picker-${++m}`;
	stopAnchor;
	opened = !1;
	focusPending = !1;
	triggerWasOpen = null;
	constructor() {
		super(), this.value = "", this.format = "hex", this.formats = "", this.alpha = !1, this.swatches = [], this.expanded = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "";
	}
	static styles = [
		d.styles,
		l,
		u,
		t`
    /* The swatch leads the box with the same gap on every side; the size rules of the box come first, so repeat them. */
    :host { --_bk-input-color-gap: var(--bk-input-color-swatch-gap, 2px); }
    .box, :host([size="sm"]) .box, :host([size="lg"]) .box {
      position: relative; font-size: var(--_bk-text-field-fs); cursor: pointer;
      padding-inline: var(--_bk-input-color-gap) var(--bk-space-2); user-select: none;
    }
    :host([disabled]) .box { cursor: not-allowed; }
    /* The trigger fills the box: its ::before covers the whole box, so a click anywhere opens the panel. */
    .trigger {
      flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: inherit;
      padding: 0; margin: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start;
      cursor: inherit; outline: none; -webkit-tap-highlight-color: transparent;
    }
    .trigger::before { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    /* What follows the trigger stays clickable above its cover; the chevron is part of the trigger's area. */
    .action, ::slotted([slot="end"]) { position: relative; }
    .affix { cursor: inherit; }
    /* The swatch takes the real height of the box less the gap, whatever the text makes of that height. */
    .box bk-swatch {
      align-self: stretch; block-size: auto; inline-size: auto; aspect-ratio: 1; margin-block: var(--_bk-input-color-gap);
      --bk-swatch-ring: var(--bk-input-color-swatch-ring, var(--bk-line-ink));
      --bk-swatch-radius: var(--bk-input-color-swatch-radius, max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-control-box-bw) - var(--_bk-input-color-gap))));
    }
    .value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }
    .chevron { flex: none; color: var(--bk-input-color-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--_bk-control-icon); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    .trigger[aria-expanded="true"] ~ .chevron { rotate: 180deg; }

    /* The popup is the overlay surface; the panel inside is content (the --bk-color-panel-* tokens inherit into it). */
    [popover] {
      --_bk-popup-bg: var(--bk-input-color-popup-bg);
      --_bk-popup-fg: initial;
      --_bk-popup-border: var(--bk-input-color-popup-border);
      --_bk-popup-radius: var(--bk-input-color-popup-radius);
      --_bk-popup-shadow: var(--bk-input-color-popup-shadow);
      --_bk-popup-padding: var(--bk-input-color-popup-padding, var(--bk-space-3));
      --_bk-popup-offset: var(--bk-input-color-popup-offset);
      --_bk-popup-max-width: initial;
      --_bk-popup-max-height: initial;
      inline-size: var(--bk-input-color-popup-width, var(--bk-popup-width-sm));
      font-size: var(--bk-type-body);
    }
    @media (prefers-reduced-motion: reduce) { .chevron { transition: none; } }
  `
	];
	get control() {
		return this.renderRoot?.querySelector(".trigger") ?? null;
	}
	get filled() {
		return !!this.value;
	}
	emptyValue() {
		this.value = "";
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
	willUpdate(e) {
		if (super.willUpdate(e), e.has("format") || e.has("formats")) {
			let e = f(this.formats);
			e.includes(this.format) || (this.format = e[0]);
		}
		if (e.has("value") || e.has("format") || e.has("formats") || e.has("alpha")) {
			let e = p(this.value, this.format, this.alpha);
			e !== this.value && (this.value = e);
		}
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	showPicker() {
		this.isDisabled || this.expanded || (this.opened = !0, this.focusPending = !0, this.expanded = !0);
	}
	hidePicker() {
		this.expanded = !1;
	}
	get panel() {
		return this.renderRoot?.querySelector("bk-color-panel") ?? null;
	}
	get popup() {
		return this.renderRoot?.querySelector("[popover]") ?? null;
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await this.panel?.updateComplete, e;
	}
	updated(e) {
		super.updated(e);
		let t = this.popup;
		e.has("expanded") && t && (this.expanded && !t.matches(":popover-open") ? this.openPopup(t) : !this.expanded && t.matches(":popover-open") && t.hidePopover());
		let n = this.panel;
		this.expanded && this.focusPending && n && (this.focusPending = !1, n.updateComplete.then(() => n.focus({ preventScroll: !0 })));
	}
	openPopup(e) {
		e.showPopover(), this.stopAnchor?.(), this.stopAnchor = o(e, this.renderRoot.querySelector(".box"), {
			placement: "bottom-start",
			offset: a(e)
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopAnchor?.(), this.stopAnchor = void 0;
	}
	close(e = !0) {
		this.expanded = !1, e && this.control?.focus();
	}
	onBoxPointerdown() {
		this.triggerWasOpen = this.expanded;
	}
	onBoxClick() {
		let e = this.triggerWasOpen ?? this.expanded;
		this.triggerWasOpen = null, e ? this.close(!1) : this.showPicker();
	}
	onBoxKeydown(e) {
		(e.key === "ArrowDown" || e.key === "ArrowUp" && !this.expanded) && (e.preventDefault(), this.showPicker());
	}
	onToggle(e) {
		e.newState === "closed" && (this.stopAnchor?.(), this.stopAnchor = void 0, this.expanded &&= !1);
	}
	onPopupKeydown(e) {
		e.key !== "Escape" || e.defaultPrevented || (e.preventDefault(), e.stopPropagation(), this.close());
	}
	onPopupFocusout(e) {
		let t = e.relatedTarget;
		this.expanded && t && !i(this.popup, t) && this.close(!1);
	}
	onPanelInput(e) {
		e.stopPropagation();
		let t = e.target;
		this.format = t.format, this.value = t.value, c(this, "input");
	}
	onPanelChange(e) {
		e.stopPropagation(), c(this, "change");
	}
	render() {
		let t = this.descriptionIds(), i = this.showInvalid, a = this.i18n.t("chooseColor"), o = this.value || this.placeholder || this.i18n.t("noColor"), s = this.label ? void 0 : `${this.forwardedName ?? a}, ${o}`, c = `${this.key}-popup`;
		return e`${this.renderField(e`<div class=${this.boxClass} part="box">
        <button type="button" class="trigger" part="trigger" id="control"
            aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${c}
            aria-labelledby=${r(this.label ? "label value" : void 0)} aria-label=${r(s)}
            aria-describedby=${r(t)} aria-invalid=${i ? "true" : "false"} ?disabled=${this.isDisabled}
            @pointerdown=${this.onBoxPointerdown} @click=${this.onBoxClick} @keydown=${this.onBoxKeydown}>
          <bk-swatch part="swatch" size="sm" color=${this.value}></bk-swatch>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <span class="value ${this.value ? "" : "placeholder"}" part="value" id="value">${o}</span>
          ${this.renderSuffix()}
        </button>
        ${this.renderClear()}
        ${this.renderEnd()}
        <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
      </div>`)}
      <div popover="auto" part="popup" role="dialog" id=${c} aria-label=${this.label ? `${a}: ${this.label}` : a}
          @toggle=${this.onToggle} @keydown=${this.onPopupKeydown} @focusout=${this.onPopupFocusout}>
        ${this.opened ? e`<bk-color-panel part="panel" .value=${this.value} .format=${this.format} .formats=${this.formats} ?alpha=${this.alpha}
            .swatches=${this.swatches} label=${this.label || a}
            @input=${this.onPanelInput} @change=${this.onPanelChange}></bk-color-panel>` : n}
      </div>`;
	}
};
s("bk-input-color", h);
export { h as BkInputColor };
