import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { B as e, Q as l, X as n, _ as r, at as i, c, lt as o, nt as s, q as a, t } from "./chunks/base-BHYrK8c5.js";
import { L as u, t as d } from "./chunks/common-DByvcmBg.js";
import { _ as f, v as p } from "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import "./chunks/save-lrIJttxh.js";
// dist/i18n/parts/en/components/bk-input-inline.js
c("en", "components/bk-input-inline", {
	cancel: "Cancel",
	close: "Close",
	edit: "Edit",
	editItem: "Edit {item}",
	save: "Save",
	valueRequired: "Enter a value."
});
// dist/components/bk-input-inline.js
var m = class extends n {
	static properties = {
		value: {},
		label: {},
		placeholder: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		disabledReason: { attribute: "disabled-reason" },
		required: {
			type: Boolean,
			reflect: !0
		},
		editLabel: { attribute: "edit-label" },
		editing: {
			type: Boolean,
			reflect: !0
		},
		busy: { state: !0 },
		error: { state: !0 }
	};
	i18n = new t(this);
	internals = this.attachInternals();
	restoreFocus = !1;
	customDisplay = !1;
	customEdit = !1;
	adopted = !1;
	constructor() {
		super(), this.value = "", this.label = "", this.placeholder = "", this.size = "md", this.disabledReason = "", this.required = !1, this.editLabel = "", this.editing = !1, this.busy = !1, this.error = "", this.addEventListener("focusout", this.onFocusOut);
	}
	static styles = [
		r,
		e,
		o`
    :host {
      display: inline-flex; align-items: center; gap: var(--bk-input-inline-gap, var(--bk-space-1)); min-width: 0; max-width: 100%; vertical-align: middle;
      --_bk-inline-px: var(--bk-input-inline-pad-inline, var(--bk-space-1-5));
      --_bk-inline-py: var(--bk-input-inline-pad-block, var(--bk-space-1));
      --_bk-inline-bw: var(--bk-field-border-width, var(--bk-border-width));
      --_bk-input-inline-ctl: var(--bk-control-md);
      --_bk-input-inline-pencil-gap: max(var(--bk-input-inline-gap, var(--bk-space-1)), calc(var(--_bk-inline-px) + var(--_bk-inline-bw)));
    }
    :host([size="sm"]) { --_bk-input-inline-ctl: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-input-inline-ctl: var(--bk-control-lg); }
    :host([size="sm"]) :is(.text, input) { font-size: var(--bk-type-small); }
    :host([size="lg"]) :is(.text, input) { font-size: var(--bk-type-lead); }
    /* One line, as tall in both: with line-height normal an input and a span measure their line differently. */
    .text, input { box-sizing: content-box; block-size: 1lh; }
    .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: box-shadow var(--bk-duration-fast); }
    .text.empty { color: var(--bk-input-inline-placeholder-color, var(--bk-text-faint)); }
    /* A click on the text opens the field too (the pencil is the way for the keyboard). */
    :host(:not([disabled-reason])) .text { cursor: text; }
    /* Hover tints the text where the frame of the field opens. A shadow paints it: it takes no room and catches no
       pointer, so the text at rest covers nothing next to it. Two shadows, shifted to the sides, reach farther beside
       the text than above and below it. */
    @media (hover: hover) {
      :host(:not([disabled-reason]):hover) .text {
        --_bk-inline-tint: var(--bk-input-inline-hover-bg, var(--bk-hover));
        --_bk-inline-sx: calc(var(--_bk-inline-px) - var(--_bk-inline-py));
        --_bk-inline-spread: calc(var(--_bk-inline-py) + var(--_bk-inline-bw));
        border-radius: max(0px, calc(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-inline-spread)));
        box-shadow: calc(-1 * var(--_bk-inline-sx)) 0 0 var(--_bk-inline-spread) var(--_bk-inline-tint), var(--_bk-inline-sx) 0 0 var(--_bk-inline-spread) var(--_bk-inline-tint);
      }
    }
    /* The pencil and the buttons are controls, often taller than the line of text they sit on (a title, a tab): they
       reach over the line by the same amount above and below instead of making the line taller, so the text stays. */
    .pencil {
      display: inline-flex;
      margin-block: min(0px, calc((1lh - var(--_bk-input-inline-ctl)) / 2));
    }
    .pencil { opacity: var(--bk-input-inline-edit-opacity, 0); transition: opacity var(--bk-duration-fast); }
    /* The pencil reaches over the line: its focus ring goes inside it, so it does not touch the text around. */
    .pencil bk-button { --bk-button-focus-offset: var(--bk-focus-offset-inset); }
    :host(:focus-within) .pencil, :host([editing]) .pencil { opacity: 1; }
    @media (hover: hover) { :host(:hover) .pencil { opacity: 1; } }
    @media (hover: none) { .pencil { opacity: 1; } }

    /* A field of several lines has no width of its own when it is empty: it takes the line. */
    :host(:state(multiline)) { inline-size: 100%; }
    .edit { position: relative; display: inline-flex; min-width: 0; }
    .display { display: inline-flex; align-items: center; min-width: 0; cursor: text; }
    :host([disabled-reason]) .display { cursor: default; }
    .edit.slotted { display: block; flex: 1; }
    .edit.slotted .control { display: block; }
    .edit.slotted .error { inset-block-start: calc(100% + var(--bk-space-1)); inset-inline-start: 0; }
    .cancel-button { display: inline-flex; }
    /* The field is the text, framed: the same font and line. Its padding and border reach out from the text, and its
       negative margin gives both back, so neither the text nor the line moves. It is as wide as its text. */
    input {
      margin: calc(-1 * (var(--_bk-inline-py) + var(--_bk-inline-bw))) calc(-1 * (var(--_bk-inline-px) + var(--_bk-inline-bw)));
      padding: var(--_bk-inline-py) var(--_bk-inline-px);
      border: var(--_bk-inline-bw) solid;
      border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
      font: inherit; letter-spacing: inherit; color: inherit; line-height: inherit; text-transform: inherit;
      min-inline-size: 4ch; max-inline-size: 100%; field-sizing: content;
      background: var(--bk-field-bg, var(--bk-field-surface, var(--bk-surface)));
      border-color: var(--bk-field-border-focus, var(--bk-focus-color, var(--bk-accent-ring)));
      box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus));
      outline: none;
    }
    @supports not (field-sizing: content) { input { inline-size: calc(var(--_bk-inline-len, 4) * 1ch); } }
    input::placeholder { color: var(--bk-input-inline-placeholder-color, var(--bk-field-placeholder, var(--bk-text-faint))); opacity: 1; }
    input:disabled { opacity: var(--bk-disabled-opacity); }
    input[aria-invalid="true"] { border-color: var(--bk-danger-solid); }
    /* The pencil, and the check in its place, stand past the reach of the frame: the frame never covers the check,
       and the check stands exactly where the pencil stood. */
    .pencil { margin-inline-start: max(0px, calc(var(--_bk-inline-px) + var(--_bk-inline-bw) - var(--bk-input-inline-gap, var(--bk-space-1)))); }
    .error {
      position: absolute; inset-block-start: calc(100% + var(--_bk-inline-py) + var(--bk-space-1)); inset-inline-start: calc(-1 * var(--_bk-inline-px)); z-index: 1;
      padding: var(--bk-space-1) var(--bk-space-2); border-radius: var(--bk-radius-sm);
      background: var(--bk-input-inline-error-bg, var(--bk-layer-overlay-bg)); box-shadow: var(--bk-input-inline-error-shadow, var(--bk-layer-overlay-shadow));
      color: var(--bk-input-inline-error-color, var(--bk-danger-text)); font-size: var(--bk-type-small); font-weight: var(--bk-weight-regular); line-height: var(--bk-line-height-tight);
      white-space: nowrap; text-transform: none; letter-spacing: normal;
    }
    /* Where the pencil shows only on hover and focus, it keeps its room in the row after the text, also while it is
       hidden: the intrinsic width of the element includes it. A container as wide as its content (a heading in a
       flex row) is then wide enough for the text, and nothing moves when the pencil shows. Its box starts at the end
       of the text, so the pointer keeps the hover on the way to it. Hidden, it catches no pointer. The check of the
       open field stands in the same place. With a slotted editor the check and the cancel button stay in the row. */
    @media (hover: hover) and (forced-colors: none) {
      :is(.text, .display, .edit:not(.slotted)) + .pencil {
        position: relative; z-index: 1; flex: none;
        inline-size: calc(var(--_bk-input-inline-pencil-gap) + var(--_bk-input-inline-ctl));
        margin-inline-start: calc(-1 * var(--bk-input-inline-gap, var(--bk-space-1)));
        padding-inline-start: var(--_bk-input-inline-pencil-gap);
        pointer-events: none;
      }
      :host(:hover) .pencil, :host(:focus-within) .pencil, :host([editing]) .pencil { pointer-events: auto; }
    }
    @media (forced-colors: active) { .pencil { opacity: 1; } input { border-color: Highlight; } }
  `
	];
	get controlSize() {
		return this.size === "sm" || this.size === "lg" ? this.size : "md";
	}
	get input() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	get pencil() {
		return this.renderRoot?.querySelector("bk-button.pencil-button") ?? null;
	}
	edit() {
		this.disabledReason || (this.error = "", this.editing = !0);
	}
	cancel() {
		!this.busy && this.editing && (this.close(), this.syncControl(), p(this, "cancel"));
	}
	close() {
		this.error = "", this.restoreFocus = this.matches(":focus-within"), this.editing = !1;
	}
	get control() {
		return this.querySelector?.(":scope > [slot='edit']");
	}
	get multiline() {
		let e = this.control;
		return !!e && (e.localName === "textarea" || e.localName === "bk-input-rich" || !!e.multiline || e.hasAttribute("multiline"));
	}
	syncControl() {
		let e = this.control;
		e && e.value !== this.value && (e.value = this.value);
	}
	willUpdate(e) {
		if (e.has("editing") && !this.editing && (this.busy = !1), this.customDisplay = !!l(this)?.querySelector(":scope > [slot='display']"), this.customEdit = !!this.control, this.editing && this.customEdit && this.multiline ? this.internals.states.add("multiline") : this.internals.states.delete("multiline"), !this.adopted && this.customEdit) {
			this.adopted = !0;
			let e = this.control;
			!this.value && e?.value && (this.value = String(e.value));
		}
	}
	async updated(e) {
		if (e.has("editing")) {
			if (this.editing ? document.addEventListener("pointerdown", this.onOutside, !0) : document.removeEventListener("pointerdown", this.onOutside, !0), this.editing && e.get("editing") !== void 0) {
				if (this.customEdit) this.syncControl(), this.control?.focus();
				else {
					let e = this.input;
					e?.focus(), e?.select();
				}
			} else if (this.restoreFocus) {
				this.restoreFocus = !1;
				let e = this.pencil;
				await e?.updateComplete, e?.focus();
			}
		}
	}
	save() {
		if (this.busy || !this.editing) return;
		let e = this.customEdit ? this.control : null;
		if (e && e.reportValidity && !e.reportValidity()) return;
		let l = e ? String(e.value ?? "") : (this.input?.value ?? "").trim();
		if (!e && !l && this.required) {
			this.error = this.i18n.t("valueRequired"), this.input?.focus();
			return;
		}
		if (l === this.value) {
			this.cancel();
			return;
		}
		let n = !1, r = (r) => {
			n || (n = !0, this.busy = !1, e && "disabled" in e && (e.disabled = i), r ? (this.error = r, this.updateComplete.then(() => (e ?? this.input)?.focus())) : (this.value = l, this.close()));
		};
		this.error = "";
		let i = e && "disabled" in e ? !!e.disabled : !1, c = f(this, "save", {
			value: l,
			done: r
		}, !0);
		n || (c ? r() : (this.busy = !0, e && "disabled" in e && (e.disabled = !0)));
	}
	onKeydown(e) {
		e.isComposing || (e.key === "Enter" ? (e.preventDefault(), this.save()) : e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this.cancel()));
	}
	onControlKey = (e, l) => {
		if (e.isComposing) return;
		let n = e.composedPath()[0], r = e.composedPath().find((e) => e instanceof HTMLElement && [
			"BK-INPUT-TEXT",
			"BK-INPUT-NUMBER",
			"INPUT"
		].includes(e.tagName)), i = !!r && !r.multiline && n?.tagName !== "TEXTAREA";
		if (e.key === "Enter" && this.multiline) {
			if (l !== "capture" || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
			e.preventDefault(), e.stopPropagation(), this.save();
		} else e.key === "Enter" && l === "capture" === i && !e.defaultPrevented && !e.shiftKey && n?.tagName !== "TEXTAREA" && !n?.closest?.("bk-button, button") ? (e.preventDefault(), this.save()) : e.key === "Escape" && l === "bubble" && !e.defaultPrevented && (e.preventDefault(), e.stopPropagation(), this.cancel());
	};
	renderPencil() {
		let e = this.editLabel || (this.label ? this.i18n.t("editItem", { item: this.label }) : this.i18n.t("edit")), l = i`<bk-button variant="ghost" class="pencil-button" part="edit-button" icon="edit" size=${this.controlSize}
      label=${e} disabled-reason=${this.disabledReason || s} @click=${() => this.edit()}></bk-button>`;
		return i`<span class="pencil">${l}</span>`;
	}
	renderSave() {
		let e = u(this.i18n.t("save"), this.customEdit && this.multiline ? "Mod+Enter" : "Enter", { locale: this.i18n.locale });
		return i`<span class="pencil" @keydown=${{
			handleEvent: (e) => this.onKeydown(e),
			capture: !0
		}}><bk-button variant="ghost" class="save-button" part="save-button" icon="check" size=${this.controlSize}
      label=${e} ?loading=${this.busy} @click=${() => this.save()}></bk-button></span>`;
	}
	onDisplayClick = (e) => {
		e.composedPath().some((e) => e !== this && e.matches?.("a[href], button, bk-button, input, select")) || this.edit();
	};
	onOutside = (e) => {
		this.busy || e.composedPath().includes(this) || this.save();
	};
	onFocusOut = (e) => {
		if (!this.editing || this.busy) return;
		let l = e.relatedTarget;
		!l || l === this || this.contains(l) || this.renderRoot?.contains(l) || (this.save(), this.restoreFocus = !1);
	};
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("pointerdown", this.onOutside, !0);
	}
	render() {
		if (this.editing && this.customEdit) {
			let e = this.error, l = this.i18n.t("cancel");
			return i`<span class="edit slotted" @keydown=${{
				handleEvent: (e) => this.onControlKey(e, "capture"),
				capture: !0
			}}>
          <span class="control" @keydown=${(e) => this.onControlKey(e, "bubble")}><slot name="edit"></slot></span>
          ${e ? i`<span class="error" id="error" part="error">${e}</span>` : s}
        </span>
        ${this.renderSave()}
        <bk-button variant="ghost" class="cancel-button" part="cancel-button" icon="close" size=${this.controlSize} label=${l}
          ?disabled=${this.busy} @click=${() => this.cancel()}></bk-button>
        <span class="sr-only" role="alert">${e}</span>`;
		}
		if (!this.editing) {
			if (this.customDisplay) return i`<span class="display" part="display" @click=${this.onDisplayClick}><slot name="display" @slotchange=${() => this.requestUpdate()}></slot></span>${this.renderPencil()}`;
			let e = !this.value;
			return i`<span class="text ${e ? "empty" : ""}" part="text" title=${this.value || s} @click=${() => this.edit()}>${this.value || this.placeholder}</span>${this.renderPencil()}`;
		}
		let e = this.error;
		return i`<span class="edit" @keydown=${{
			handleEvent: (e) => this.onKeydown(e),
			capture: !0
		}}>
        <input part="input" .value=${this.value} placeholder=${this.placeholder || s} aria-label=${this.label || this.i18n.t("edit")}
          aria-description=${u(this.i18n.t("cancel"), "Escape", { locale: this.i18n.locale })}
          ?required=${this.required} ?disabled=${this.busy} aria-invalid=${e ? "true" : s} aria-describedby=${e ? "error" : s}
          style=${d({ "--_bk-inline-len": String(Math.max(this.value.length, this.placeholder.length, 4) + 1) })}>
        ${e ? i`<span class="error" id="error" part="error">${e}</span>` : s}
      </span>
      ${this.renderSave()}
      <span class="sr-only" role="alert">${e}</span>`;
	}
};
a("bk-input-inline", m);
export { m as BkInputInline };
