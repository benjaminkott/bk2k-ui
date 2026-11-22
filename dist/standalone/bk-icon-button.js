import { f as e, l as t, o as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { BkButton as i } from "./bk-button.js";
// dist/components/bk-icon-button.js
var a = class extends i {
	constructor() {
		super(), this.variant = "ghost";
	}
	static styles = [...i.styles, e`
    .control { border-radius: var(--bk-icon-button-radius, var(--bk-button-radius, var(--bk-radius-control, var(--bk-radius-md)))); }
    .control:focus-visible { outline-offset: var(--bk-icon-button-focus-offset, var(--bk-button-focus-offset, var(--bk-focus-offset))); }
    bk-icon, ::slotted(*) { --bk-icon-size: var(--bk-icon-button-icon-size, var(--_icon)); }
    /* An avatar is the face of the button: it fills the button, whatever its own size says, and a round one makes the button round. */
    :host { --_bk-icon-button-avatar: calc(var(--_h) - 2 * var(--bk-icon-button-avatar-inset, var(--bk-space-0))); }
    ::slotted(bk-avatar) { --bk-avatar-size: var(--_bk-icon-button-avatar); }
    :host(:state(round)) .control { border-radius: var(--bk-icon-button-radius, var(--bk-radius-full)); }
  `];
	get iconOnly() {
		return !0;
	}
	onSlot(e) {
		let t = e.target.assignedElements().find((e) => e.localName === "bk-avatar");
		this.internals.states[t && t.getAttribute("shape") !== "square" ? "add" : "delete"]("round");
	}
	renderContent() {
		return t`<slot @slotchange=${this.onSlot}>${this.icon ? t`<bk-icon name=${this.icon}></bk-icon>` : n}</slot>`;
	}
	connectedCallback() {
		super.connectedCallback(), !this.label && !this.querySelector(":scope > bk-avatar[name]:not([decorative])") && console.warn("<bk-icon-button> needs a label: it is the accessible name and tooltip.", this);
	}
};
r("bk-icon-button", a);
export { a as BkIconButton };
