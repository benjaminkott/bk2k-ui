import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-B-dk20vn.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/slots-Czs52KPS.js";
import "./chunks/form-control-Cv5oJjUT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/oklch-D4zTr4xu.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/slider-gjDdT8px.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-DSDQJ3EG.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-button.js";
import "./chunks/counter-bf8MWQdA.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/dictation-DfJjPFry.js";
import "./chunks/late-BamYK50P.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/bk-input-text-D6gLJV-J.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/remove-DYF_4AwL.js";
import "./bk-input-number.js";
import "./bk-input-slider.js";
import "./chunks/link-BZjnN06h.js";
import "./chunks/choice-item-BT-exfib.js";
import "./chunks/own-text-mpZVnMyX.js";
import "./bk-segmented-item.js";
import "./chunks/layout-NQEdzVYS.js";
import "./bk-segmented.js";
import "./chunks/swatches-FOeMFr8j.js";
import "./chunks/eyedropper-Dk6MMXnm.js";
import { a as e, n, u } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as i } from "./chunks/live-ISisUpQe.js";
import { n as a, o, t as s } from "./chunks/anchor-C2IuVVOp.js";
import { t as h } from "./chunks/define-Bsyxro1s.js";
import { t as g } from "./chunks/events-CslF_ewR.js";
import { S as r, x as d } from "./chunks/styles-BzahBZEO.js";
import { t as f } from "./chunks/text-field-BPU5gf4L.js";
import { allowedFormats as p, normalizeColor as m } from "./bk-color-panel.js";
import "./chunks/bk-icon-DfJsbqp7.js";
import "./bk-swatch.js";
import { c, l } from "./chunks/i18n-CkStqZHT.js";
// dist/i18n/parts/load/components/bk-input-color.js
l("en", "components/bk-input-color", {
	alpha: "Opacity",
	chooseColor: "Select colour",
	colorInvalid: "Enter a valid colour.",
	colorRequired: "Select a colour.",
	colorValue: "Colour value",
	dialog: "Dialog",
	noColor: "No colour"
}), c("components/bk-input-color", { de: () => import("./chunks/bk-input-color-QxQgZP-H.js") });
// dist/components/bk-input-color.js
var _ = 0, v = class extends f {
	static properties = {
		...f.properties,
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
		expanded: { state: !0 },
		draft: { state: !0 },
		badText: { state: !0 }
	};
	defaultValue = "";
	key = `bk-color-picker-${++_}`;
	stopAnchor;
	opened = !1;
	focusPending = !1;
	triggerWasOpen = null;
	constructor() {
		super(), this.value = "", this.format = "hex", this.formats = "", this.alpha = !1, this.swatches = [], this.editable = !1, this.expanded = !1, this.draft = void 0, this.badText = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "";
	}
	static styles = [
		f.styles,
		r,
		d,
		u`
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
		let n = this.popup;
		e.has("expanded") && n && (this.expanded && !n.matches(":popover-open") ? this.openPopup(n) : !this.expanded && n.matches(":popover-open") && n.hidePopover());
		let u = this.panel;
		this.expanded && this.focusPending && u && (this.focusPending = !1, u.updateComplete.then(() => u.focus({ preventScroll: !0 })));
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
		this.expanded = !1, e && this.opener?.focus();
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
		e.key !== "Escape" || e.defaultPrevented || (e.preventDefault(), this.close());
	}
	onPopupFocusout(e) {
		let n = e.relatedTarget;
		this.expanded && n && !a(this.popup, n) && this.close(!1);
	}
	onTextInput(e) {
		e.stopPropagation(), this.draft = e.target.value, this.badText = !1;
	}
	onTextChange(e) {
		if (e.stopPropagation(), this.draft === void 0) return;
		let n = this.draft.trim(), u = /^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(n) ? `#${n}` : n, t = n ? m(u, this.format, this.alpha) : "";
		n && !t ? (this.badText = !0, this.invalid = !0) : (this.draft = void 0, this.badText = !1, t !== this.value && (this.value = t, g(this, "input"), g(this, "change")));
	}
	onTextKeydown(e) {
		e.key === "Escape" && !e.isComposing && (this.draft !== void 0 || this.badText) ? (e.preventDefault(), e.stopPropagation(), this.draft = void 0, this.badText = !1) : e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.preventDefault(), this.showPicker());
	}
	onPanelInput(e) {
		e.stopPropagation();
		let n = e.target;
		this.format = n.format, this.value = n.value, g(this, "input");
	}
	onPanelChange(e) {
		e.stopPropagation(), g(this, "change");
	}
	render() {
		let u = this.descriptionIds(), i = this.showInvalid, a = this.i18n.t("chooseColor"), o = this.value || this.placeholder || this.i18n.t("noColor"), s = this.label ? void 0 : `${this.forwardedName ?? a}, ${o}`, h = `${this.key}-popup`, g = this.editable ? this.renderEditableBox(h, a, u, i) : e`<div class=${this.boxClass} part="box">
        <button type="button" class="trigger" part="trigger" id="control"
            aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${h}
            aria-labelledby=${t(this.label ? "label value" : void 0)} aria-label=${t(s)}
            aria-describedby=${t(u)} aria-invalid=${i ? "true" : "false"} ?disabled=${this.isDisabled}
            @pointerdown=${this.onBoxPointerdown} @click=${this.onBoxClick} @keydown=${this.onBoxKeydown}>
          <bk-swatch part="swatch" size="sm" color=${this.value}></bk-swatch>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <span class="value ${this.value ? "" : "placeholder"}" part="value" id="value">${o}</span>
          ${this.renderSuffix()}
        </button>
        ${this.renderClear()}
        ${this.renderEnd()}
      </div>`;
		return e`${this.renderField(g)}
      <div popover="auto" part="popup" role="dialog" id=${h} aria-label=${this.label ? `${a}: ${this.label}` : a}
          @toggle=${this.onToggle} @keydown=${this.onPopupKeydown} @focusout=${this.onPopupFocusout}>
        ${this.opened ? e`<bk-color-panel part="panel" .value=${this.value} .format=${this.format} .formats=${this.formats} ?alpha=${this.alpha}
            .swatches=${this.swatches} label=${this.label || a}
            @input=${this.onPanelInput} @change=${this.onPanelChange}></bk-color-panel>` : n}
      </div>`;
	}
	renderEditableBox(n, u, a, o) {
		let s = this.label ? void 0 : this.forwardedName ?? this.i18n.t("colorValue");
		return e`<div class=${this.boxClass} part="box">
      <button type="button" class="pick" part="trigger" aria-label=${u}
          aria-haspopup="dialog" aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${n} ?disabled=${this.isDisabled}
          @pointerdown=${this.onBoxPointerdown} @click=${this.onBoxClick} @keydown=${this.onBoxKeydown}>
        <bk-swatch part="swatch" size="sm" color=${this.value}></bk-swatch>
      </button>
      ${this.renderStart()}
      ${this.renderPrefix()}
      <input part="input" id="control" type="text" .value=${i(this.draft ?? this.value)}
        placeholder=${this.placeholder || this.i18n.t("noColor")} autocomplete="off" autocapitalize="off" spellcheck="false"
        aria-label=${t(s)} aria-describedby=${t(a)} aria-invalid=${o ? "true" : "false"} ?disabled=${this.isDisabled}
        @input=${this.onTextInput} @change=${this.onTextChange} @keydown=${this.onTextKeydown}>
      ${this.renderSuffix()}
      ${this.renderClear()}
      ${this.renderEnd()}
    </div>`;
	}
};
h("bk-input-color", v);
export { v as BkInputColor };
