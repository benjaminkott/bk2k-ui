import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/slider-g4LrxRsw.js";
import "./chunks/counter-CNpx149y.js";
import "./chunks/dictation-OCAuLQpA.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/bk-input-text-Dn49ANzY.js";
import "./bk-input-number.js";
import "./bk-input-slider.js";
import "./chunks/choice-item-owQvKPry.js";
import "./bk-segmented-item.js";
import "./bk-segmented.js";
import "./chunks/swatches-DFUmujAR.js";
import { K as e, L as t, R as n, c, ct as i, it as a, tt as o } from "./chunks/base-BmP-RTiA.js";
import { H as s, J as r, st as l } from "./chunks/common-CB91Ehn2.js";
import { f, t as d } from "./chunks/parts-Ck7O1K0a.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { allowedFormats as p, normalizeColor as m } from "./bk-color-panel.js";
import "./bk-swatch.js";
import "./chunks/icons-shared-CPoecUeC.js";
// dist/i18n/parts/en/components/bk-input-color.js
c("en", "components/bk-input-color", {
	alpha: "Opacity",
	chooseColor: "Select colour",
	colorInvalid: "Enter a valid colour.",
	colorRequired: "Select a colour.",
	colorValue: "Colour value",
	dialog: "Dialog",
	noColor: "No colour",
	sliderReset: "Reset to {value}"
});
// dist/components/bk-input-color.js
var h = 0, u = class extends d {
	static properties = {
		...d.properties,
		value: {},
		format: {
			reflect: !0,
			useDefault: !0
		},
		formats: {},
		alpha: {
			type: Boolean,
			reflect: !0
		},
		swatches: { attribute: !1 },
		placeholder: {},
		editable: {
			type: Boolean,
			reflect: !0,
			useDefault: !0
		},
		reference: {},
		open: {
			type: Boolean,
			reflect: !0
		},
		draft: { state: !0 },
		badText: { state: !0 }
	};
	defaultValue = "";
	key = `bk-color-picker-${++h}`;
	stopAnchor;
	opened = !1;
	focusPending = !1;
	triggerWasOpen = null;
	constructor() {
		super(), this.value = "", this.format = "hex", this.formats = "", this.alpha = !1, this.swatches = [], this.editable = !1, this.open = !1, this.draft = void 0, this.badText = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "";
	}
	static styles = [
		d.styles,
		n,
		t,
		i`
    /* The swatch leads the box with the same gap on every side; the size rules of the box come first, so repeat them. */
    :host { --_bk-input-color-gap: var(--bk-input-color-swatch-gap, 2px); }
    .box, :host([size="sm"]) .box, :host([size="lg"]) .box {
      position: relative; font-size: var(--_bk-text-field-fs); cursor: pointer;
      padding-inline: var(--_bk-input-color-gap) var(--bk-space-2); user-select: none;
    }
    :host([disabled]) .box { cursor: not-allowed; }
    :host([editable]) .box { cursor: auto; user-select: auto; }
    .box { --_bk-input-color-radius: var(--bk-input-color-swatch-radius, max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-control-box-bw) - var(--_bk-input-color-gap)))); }
    /* editable: the swatch is the button that opens the panel. Its ring shows once, on the swatch; the box stays calm. */
    .pick {
      position: relative; flex: none; align-self: stretch; display: flex; padding: 0; margin: 0; border: 0; background: none;
      color: inherit; cursor: pointer; border-radius: var(--_bk-input-color-radius); outline: none; -webkit-tap-highlight-color: transparent;
    }
    .pick::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .pick:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .pick:disabled { cursor: not-allowed; }
    .box:has(.pick:focus) {
      border-color: var(--bk-field-border, var(--bk-line-strong)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
    }
    input { font-variant-numeric: tabular-nums; }
    /* The trigger fills the box: its ::before covers the whole box, so a click anywhere opens the panel. */
    .trigger {
      flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: inherit;
      padding: 0; margin: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start;
      cursor: inherit; outline: none; -webkit-tap-highlight-color: transparent;
    }
    .trigger::before { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    /* What follows the trigger stays clickable above its cover. */
    .action, ::slotted([slot="end"]) { position: relative; }
    .affix { cursor: inherit; }
    /* The swatch takes the real height of the box less the gap, whatever the text makes of that height. */
    .box bk-swatch {
      align-self: stretch; block-size: auto; inline-size: auto; aspect-ratio: 1; margin-block: var(--_bk-input-color-gap);
      /* In a box with no definite height (a field row of bk-grid), the ratio has no height yet: keep the width of the box height. */
      min-inline-size: calc(var(--_bk-control-box-h) - 2 * var(--_bk-control-box-bw) - 2 * var(--_bk-input-color-gap));
      --bk-swatch-ring: var(--bk-input-color-swatch-ring, var(--bk-line-ink));
      --bk-swatch-radius: var(--_bk-input-color-radius);
    }
    .value { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); }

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
  `
	];
	get control() {
		return this.renderRoot?.querySelector("#control") ?? null;
	}
	get opener() {
		return this.renderRoot?.querySelector(".trigger, .pick") ?? null;
	}
	get filled() {
		return !!this.value || !!this.draft;
	}
	emptyValue() {
		let e = !!this.value;
		return this.draft = void 0, this.badText = !1, this.value = "", e ? void 0 : !1;
	}
	formValue() {
		return this.value || null;
	}
	resetValue() {
		this.draft = void 0, this.badText = !1, this.value = this.defaultValue;
	}
	restoreValue(e) {
		this.draft = void 0, this.badText = !1, this.value = e;
	}
	computeValidity() {
		return this.badText ? {
			flags: { badInput: !0 },
			message: this.i18n.t("colorInvalid")
		} : this.required && !this.value ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("colorRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	willUpdate(e) {
		if (super.willUpdate(e), e.has("value") && e.get("value") !== void 0 && (this.draft = void 0, this.badText = !1), e.has("format") || e.has("formats")) {
			let e = p(this.formats);
			e.includes(this.format) || (this.format = e[0]);
		}
		if (e.has("value") || e.has("format") || e.has("formats") || e.has("alpha")) {
			let e = m(this.value, this.format, this.alpha);
			e !== this.value && (this.value = e);
		}
		e.has("open") && this.open && (this.isDisabled ? this.open = !1 : this.opened = this.focusPending = !0), this.differs ? this.internals.states.add("differs") : this.internals.states.delete("differs");
	}
	get home() {
		return this.reference === void 0 || this.reference === null ? void 0 : m(this.reference, this.format, this.alpha);
	}
	get differs() {
		return this.home !== void 0 && this.home !== this.value;
	}
	get hasClear() {
		return super.hasClear && this.home !== "";
	}
	goHome() {
		this.changeable && this.differs && (this.draft = void 0, this.badText = !1, this.value = this.home, g(this, "input"), g(this, "change"), this.control?.focus({
			preventScroll: !0,
			focusVisible: !1
		}));
	}
	renderReset() {
		if (!this.differs || !this.changeable) return o;
		let e = this.home || this.placeholder || this.i18n.t("noColor");
		return a`<button class="action interactive" part="reset" type="button" aria-label=${this.i18n.t("sliderReset", { value: e })}
      @pointerdown=${this.keepFocus} @click=${this.goHome}><bk-icon name="restart-alt"></bk-icon></button>`;
	}
	focus(e) {
		this.control?.focus(e);
	}
	blur() {
		this.control?.blur();
	}
	showPicker() {
		this.isDisabled || this.open || (this.open = !0);
	}
	hidePicker() {
		this.open = !1;
	}
	get panel() {
		return this.renderRoot?.querySelector("bk-color-panel") ?? null;
	}
	get popup() {
		return this.renderRoot?.querySelector("[popover]") ?? null;
	}
	async settling() {
		await this.panel?.updateComplete;
	}
	updated(e) {
		super.updated(e);
		let t = this.popup;
		e.has("open") && t && (this.open ? document.addEventListener("keydown", this.onOutsideKeydown, !0) : document.removeEventListener("keydown", this.onOutsideKeydown, !0), this.open && !t.matches(":popover-open") ? this.openPopup(t) : !this.open && t.matches(":popover-open") && t.hidePopover());
		let n = this.panel;
		this.open && this.focusPending && n && (this.focusPending = !1, n.updateComplete.then(() => n.focus({ preventScroll: !0 })));
	}
	openPopup(e) {
		this.stopAnchor?.(), this.stopAnchor = r(e, this.renderRoot.querySelector(".box"), { placement: "bottom-start" });
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("keydown", this.onOutsideKeydown, !0), this.open = !1, this.stopAnchor?.(), this.stopAnchor = void 0;
	}
	close(e = !0) {
		this.open = !1, e && this.opener?.focus();
	}
	onBoxPointerdown() {
		this.triggerWasOpen = this.open;
	}
	onBoxClick() {
		let e = this.triggerWasOpen ?? this.open;
		this.triggerWasOpen = null, e ? this.close(!1) : this.showPicker();
	}
	onBoxKeydown(e) {
		(e.key === "ArrowDown" || e.key === "ArrowUp" && !this.open) && (e.preventDefault(), this.showPicker());
	}
	onToggle(e) {
		e.newState === "closed" && (this.stopAnchor?.(), this.stopAnchor = void 0, this.open &&= !1);
	}
	onPopupKeydown(e) {
		e.key !== "Escape" || e.defaultPrevented || (e.preventDefault(), this.close());
	}
	onOutsideKeydown = (e) => {
		!e.isComposing && !e.composedPath().includes(this.popup) && this.onPopupKeydown(e);
	};
	onPopupFocusout(e) {
		let t = e.relatedTarget;
		this.open && t && !s(this.popup, t) && this.close(!1);
	}
	onTextInput(e) {
		e.stopPropagation(), this.draft = e.target.value, this.badText = !1;
	}
	onTextChange(e) {
		if (e.stopPropagation(), this.draft === void 0) return;
		let t = this.draft.trim(), n = /^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(t) ? `#${t}` : t, c = t ? m(n, this.format, this.alpha) : "";
		t && !c ? (this.badText = !0, this.invalid = !0) : (this.draft = void 0, this.badText = !1, c !== this.value && (this.value = c, g(this, "input"), g(this, "change")));
	}
	onTextKeydown(e) {
		e.key === "Escape" && !e.isComposing && (this.draft !== void 0 || this.badText) ? (e.preventDefault(), e.stopPropagation(), this.draft = void 0, this.badText = !1) : e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.preventDefault(), this.showPicker());
	}
	onPanelInput(e) {
		e.stopPropagation();
		let t = e.target;
		this.format = t.format, this.value = t.value, g(this, "input");
	}
	onPanelChange(e) {
		e.stopPropagation(), g(this, "change");
	}
	render() {
		let e = this.descriptionIds(), t = this.showInvalid, n = this.i18n.t("chooseColor"), c = this.value || this.placeholder || this.i18n.t("noColor"), i = this.label ? void 0 : `${this.forwardedName ?? n}, ${c}`, s = `${this.key}-popup`, r = this.editable ? this.renderEditableBox(s, n, e, t) : a`<div class=${this.boxClass} part="box">
        <button type="button" class="trigger" part="trigger" id="control"
            aria-haspopup="dialog" aria-expanded=${this.open ? "true" : "false"} aria-controls=${s}
            aria-labelledby=${l(this.label ? "label value" : void 0)} aria-label=${l(i)}
            aria-describedby=${l(e)} aria-invalid=${t ? "true" : "false"} ?disabled=${this.isDisabled}
            @pointerdown=${this.onBoxPointerdown} @click=${this.onBoxClick} @keydown=${this.onBoxKeydown}>
          <bk-swatch part="swatch" size="sm" color=${this.value}></bk-swatch>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <span class="value ${this.value ? "" : "placeholder"}" part="value" id="value">${c}</span>
          ${this.renderSuffix()}
        </button>
        ${this.renderClear()}
        ${this.renderReset()}
        ${this.renderEnd()}
      </div>`;
		return a`${this.renderField(r)}
      <div popover="auto" part="popup" role="dialog" id=${s} aria-label=${this.label ? `${n}: ${this.label}` : n}
          @toggle=${this.onToggle} @keydown=${this.onPopupKeydown} @focusout=${this.onPopupFocusout}>
        ${this.opened ? a`<bk-color-panel part="panel" .value=${this.value} .format=${this.format} .formats=${this.formats} ?alpha=${this.alpha}
            .swatches=${this.swatches} label=${this.label || n}
            @input=${this.onPanelInput} @change=${this.onPanelChange}></bk-color-panel>` : o}
      </div>`;
	}
	renderEditableBox(e, t, n, c) {
		let i = this.label ? void 0 : this.forwardedName ?? this.i18n.t("colorValue");
		return a`<div class=${this.boxClass} part="box">
      <button type="button" class="pick" part="trigger" aria-label=${t}
          aria-haspopup="dialog" aria-expanded=${this.open ? "true" : "false"} aria-controls=${e} ?disabled=${this.isDisabled}
          @pointerdown=${this.onBoxPointerdown} @click=${this.onBoxClick} @keydown=${this.onBoxKeydown}>
        <bk-swatch part="swatch" size="sm" color=${this.value}></bk-swatch>
      </button>
      ${this.renderStart()}
      ${this.renderPrefix()}
      <input part="input" id="control" type="text" .value=${f(this.draft ?? this.value)}
        placeholder=${this.placeholder || this.i18n.t("noColor")} autocomplete="off" autocapitalize="off" spellcheck="false"
        aria-label=${l(i)} aria-describedby=${l(n)} aria-invalid=${c ? "true" : "false"} ?disabled=${this.isDisabled}
        @input=${this.onTextInput} @change=${this.onTextChange} @keydown=${this.onTextKeydown}>
      ${this.renderSuffix()}
      ${this.renderClear()}
      ${this.renderReset()}
      ${this.renderEnd()}
    </div>`;
	}
};
e("bk-input-color", u);
export { u as BkInputColor };
