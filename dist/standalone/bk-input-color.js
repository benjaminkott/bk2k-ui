import { p as e, s as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { t as i } from "./chunks/if-defined-BC5fIZRc.js";
import { n as a, o, t as s } from "./chunks/anchor-Dbe8msvi.js";
import { t as c } from "./chunks/events-DQ4e9cPN.js";
import { _ as l, v as u } from "./chunks/styles-D8KtnTo9.js";
import { t as d } from "./chunks/text-field-B0sUt4Kl.js";
import { normalizeColor as f } from "./bk-color-panel.js";
import "./chunks/bk-icon-sjDnBMdf.js";
import "./bk-swatch.js";
// dist/components/bk-input-color.js
var p = 0, m = class extends d {
	static properties = {
		...d.properties,
		value: {},
		format: { reflect: !0 },
		alpha: {
			type: Boolean,
			reflect: !0
		},
		swatches: { attribute: !1 },
		placeholder: {},
		expanded: { state: !0 }
	};
	defaultValue = "";
	key = `bk-color-picker-${++p}`;
	stopAnchor;
	opened = !1;
	focusPending = !1;
	triggerWasOpen = null;
	constructor() {
		super(), this.value = "", this.format = "hex", this.alpha = !1, this.swatches = [], this.expanded = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "";
	}
	static styles = [
		d.styles,
		u,
		l,
		e`
    .box {
      position: relative; font-size: var(--_bk-text-field-fs); cursor: pointer;
      padding-inline-end: var(--bk-space-2); user-select: none;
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
    .box bk-swatch { --bk-swatch-size-sm: var(--bk-input-color-swatch-size, var(--_bk-control-icon)); }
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
		if (super.willUpdate(e), e.has("value") || e.has("format") || e.has("alpha")) {
			let e = f(this.value, this.format, this.alpha);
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
		e.showPopover(), this.stopAnchor?.(), this.stopAnchor = s(e, this.renderRoot.querySelector(".box"), {
			placement: "bottom-start",
			offset: o(e)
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
		this.expanded && t && !a(this.popup, t) && this.close(!1);
	}
	onPanelInput(e) {
		e.stopPropagation(), this.value = e.target.value, c(this, "input");
	}
	onPanelChange(e) {
		e.stopPropagation(), c(this, "change");
	}
	render() {
		let e = this.descriptionIds(), n = this.showInvalid, a = this.i18n.t("chooseColor"), o = this.value || this.placeholder || this.i18n.t("noColor"), s = this.label ? void 0 : `${this.forwardedName ?? a}, ${o}`, c = `${this.key}-popup`;
		return r`${this.renderField(r`<div class=${this.boxClass} part="box">
        <button type="button" class="trigger" part="trigger" id="control"
            aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${c}
            aria-labelledby=${i(this.label ? "label value" : void 0)} aria-label=${i(s)}
            aria-describedby=${i(e)} aria-invalid=${n ? "true" : "false"} ?disabled=${this.isDisabled}
            @pointerdown=${this.onBoxPointerdown} @click=${this.onBoxClick} @keydown=${this.onBoxKeydown}>
          ${this.renderStart()}
          <bk-swatch part="swatch" size="sm" color=${this.value}></bk-swatch>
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
        ${this.opened ? r`<bk-color-panel part="panel" .value=${this.value} .format=${this.format} ?alpha=${this.alpha}
            .swatches=${this.swatches} label=${this.label || a}
            @input=${this.onPanelInput} @change=${this.onPanelChange}></bk-color-panel>` : t}
      </div>`;
	}
};
n("bk-input-color", m);
export { m as BkInputColor };
