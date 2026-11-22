import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { r as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/slots-CS9tU4ID.js";
import { c, t as l } from "./chunks/styles-DGcyDZbc.js";
import "./bk-icon-button.js";
// dist/components/bk-dialog.js
var u = class extends e {
	static properties = {
		open: {
			type: Boolean,
			reflect: !0
		},
		heading: {},
		level: { type: Number },
		description: {},
		bare: {
			type: Boolean,
			reflect: !0
		},
		size: { reflect: !0 },
		dismissible: { type: Boolean },
		closeLabel: { attribute: "close-label" }
	};
	returnValue = "";
	constructor() {
		super(), this.open = !1, this.heading = "", this.level = 2, this.bare = !1, this.description = "", this.size = "md", this.dismissible = !0, this.closeLabel = "", this.addEventListener("click", (e) => {
			let t = e.composedPath().find((e) => e instanceof Element && e.hasAttribute?.("data-close"));
			t && this.contains(t) && this.close(t.getAttribute("value") ?? "");
		});
	}
	attributeChangedCallback(e, t, n) {
		e === "dismissible" ? this.dismissible = n !== "false" && n !== null : super.attributeChangedCallback(e, t, n);
	}
	static styles = [
		l,
		c,
		t`
    :host { display: contents; }
    dialog {
      --_w: var(--bk-dialog-width, var(--bk-dialog-width-md));
      --_pad: var(--bk-dialog-padding, var(--bk-space-6));
      width: min(var(--_w), var(--bk-dialog-max-width, calc(100vw - 2 * var(--bk-space-4))));
      max-width: none; /* the width above is capped already; the UA cap of a modal dialog (100% - 2em - 6px) would cut it */
      max-height: var(--bk-dialog-max-height, calc(100dvh - 2 * var(--bk-space-8)));
      padding: 0; margin: var(--bk-dialog-margin, auto); display: none; flex-direction: column; overflow: hidden;
      height: var(--bk-dialog-height, fit-content);
      background: var(--bk-dialog-bg, var(--bk-layer-modal-bg)); color: var(--bk-dialog-fg, var(--bk-text));
      border: var(--bk-dialog-border, var(--bk-border-width) solid var(--bk-layer-modal-border)); border-radius: var(--bk-dialog-radius, var(--bk-radius-xl));
      box-shadow: var(--bk-dialog-shadow, var(--bk-layer-modal-shadow)); font-family: var(--bk-font);
      opacity: 0; translate: 0 var(--bk-space-2); scale: 0.98;
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease), scale var(--bk-duration) var(--bk-ease),
        overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    :host([size="sm"]) dialog { --_w: var(--bk-dialog-width, var(--bk-dialog-width-sm)); }
    :host([size="lg"]) dialog { --_w: var(--bk-dialog-width, var(--bk-dialog-width-lg)); }
    :host([size="full"]) dialog { width: calc(100vw - 2 * var(--bk-space-6)); height: calc(100dvh - 2 * var(--bk-space-6)); max-height: none; }
    dialog[open] { display: flex; opacity: 1; translate: 0 0; scale: 1; }
    dialog:focus { outline: none; } /* it only takes focus as a fallback target; no UA ring around the whole dialog */
    @starting-style { dialog[open] { opacity: 0; translate: 0 var(--bk-space-2); scale: 0.98; } }
    dialog::backdrop {
      background: var(--bk-dialog-backdrop, var(--bk-scrim)); backdrop-filter: var(--bk-dialog-backdrop-filter, none); opacity: 0;
      transition: opacity var(--bk-duration), overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    dialog[open]::backdrop { opacity: 1; }
    @starting-style { dialog[open]::backdrop { opacity: 0; } }

    .header { display: flex; align-items: flex-start; gap: var(--bk-space-3); padding: var(--_pad); padding-bottom: 0; }
    .titles { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-1); }
    ::slotted([slot="start"]) { flex: none; }
    /* A heading alone sits on the middle of the start visual, and so does the close button. With a description the
       titles are the taller part: everything starts at the top. */
    .header.single { align-items: center; }
    .header.single .close { margin-block-start: 0; }
    .heading {
      margin: 0; font-size: var(--bk-dialog-heading-size, var(--bk-type-h3)); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); font-family: var(--bk-font-heading, inherit);
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading);
    }
    .desc { margin: 0; color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-leading-body); }
    .close { margin: calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-2)) 0 0; }
    .body {
      position: relative; flex: 1; overflow: auto; padding: var(--bk-dialog-gap, var(--bk-space-4)) var(--_pad);
      color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-leading-body);
    }
    .footer {
      display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--bk-space-cluster);
      padding: var(--bk-dialog-gap, var(--bk-space-4)) var(--_pad) var(--_pad);
    }
    /* The space above the footer belongs to the footer: a body that scrolls does not run up to the buttons. */
    .body.has-footer { padding-block-end: 0; }
    .header-empty { padding: 0; }
    :host([bare]) .header, :host([bare]) .footer { display: none; }
    :host([bare]) .body { padding: 0; display: flex; flex-direction: column; color: inherit; overflow: hidden; }
    :host([bare]) ::slotted(:not([slot])) { flex: 1; min-height: 0; }
  `
	];
	i18n = new a(this);
	get dialog() {
		return this.renderRoot?.querySelector("dialog") ?? null;
	}
	slots = new s(this);
	show() {
		this.open = !0;
	}
	close(e = "") {
		this.returnValue = e, this.open = !1;
	}
	updated(e) {
		let t = this.dialog;
		t && e.has("open") && (this.open && !t.open ? (t.showModal(), this.focusFirst(), o(this, "open")) : !this.open && e.get("open") === !0 && (t.open && t.close(), this.dispatchEvent(new CustomEvent("close", { detail: { returnValue: this.returnValue } }))));
	}
	focusFirst() {
		let e = this.querySelector("[autofocus]");
		if (e) return e.focus();
		let t = this.querySelector("bk-input, bk-select, input, select, textarea");
		if (t) return t.focus();
		this.dialog?.focus();
	}
	dismiss() {
		this.dismissible && o(this, "cancel", !0) && this.close("");
	}
	onCancel(e) {
		e.target === this.dialog && (e.preventDefault(), this.dismiss());
	}
	onNativeClose(e) {
		e.target === this.dialog && this.open && this.close("");
	}
	onBackdrop(e) {
		if (e.target !== this.dialog) return;
		let t = this.dialog.getBoundingClientRect();
		e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom || this.dismiss();
	}
	render() {
		let e = this.heading || this.description || this.dismissible || this.slots.has("start"), t = this.bare && this.heading || void 0;
		return n`<dialog part="dialog" tabindex="-1" aria-labelledby=${this.heading && !this.bare ? "heading" : r}
        aria-label=${t ?? r}
        aria-describedby=${this.description && !this.bare ? "desc" : r} @cancel=${this.onCancel} @close=${this.onNativeClose} @click=${this.onBackdrop}>
      <div class="header ${e ? "" : "header-empty"} ${this.description || this.slots.has("header") ? "" : "single"}" part="header">
        <slot name="start"></slot>
        <div class="titles">
          <slot name="header">
            ${this.heading ? n`<div class="heading" id="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : r}
            ${this.description ? n`<p class="desc" id="desc" part="description">${this.description}</p>` : r}
          </slot>
        </div>
        ${this.dismissible && !this.bare ? n`<bk-icon-button class="close" part="close" icon="close" size="sm" label=${this.closeLabel || this.i18n.t("close")} @click=${() => this.dismiss()}></bk-icon-button>` : r}
      </div>
      <div class="body ${this.slots.has("footer") ? "has-footer" : ""}" part="body"><slot></slot></div>
      <div class="footer" part="footer" ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></div>
    </dialog>`;
	}
};
i("bk-dialog", u);
export { u as BkDialog };
