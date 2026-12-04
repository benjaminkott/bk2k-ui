import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/define-CPJ_o_GO.js";
import { t as a } from "./chunks/i18n-CEhOMRwM.js";
import { a as o, i as s, n as c, r as l, t as u } from "./chunks/message-BY5Tk7MB.js";
import { t as d } from "./chunks/slots-CS9tU4ID.js";
import { t as f } from "./chunks/styles-Bz8F79EW.js";
import "./chunks/bk-icon-BCRvRVO-.js";
import "./bk-button.js";
import "./chunks/close-CcDDKPf9.js";
// dist/components/bk-toast.js
var p = class extends r {
	static properties = {
		tone: {
			reflect: !0,
			useDefault: !0
		},
		heading: {},
		level: { type: Number },
		icon: {},
		dismissible: {
			type: Boolean,
			reflect: !0
		},
		dismissLabel: { attribute: "dismiss-label" }
	};
	i18n = new a(this);
	slots = new d(this);
	constructor() {
		super(), this.tone = "neutral", this.heading = "", this.dismissible = !1, this.dismissLabel = "";
	}
	static styles = [
		f,
		s,
		t`
    :host {
      display: block; color: var(--bk-toast-fg, var(--bk-text));
      font-size: var(--bk-type-body); line-height: var(--bk-line-height-tight);
      --_bk-msg-gap: var(--bk-toast-gap, var(--bk-space-3));
      --_bk-msg-content-gap: var(--bk-toast-content-gap, var(--bk-space-0));
      --_bk-msg-icon-color: var(--bk-toast-icon-color, var(--_bk-message-tone-text));
    }
    /* A toast is neutral by default (the shared message styles start with info). */
    :host(:not([tone])) { --_bk-message-tone-soft: var(--bk-surface-2); --_bk-message-tone-text: var(--bk-text-muted); }
    /* The text starts a little lower to line up with the actions; the icon follows it. */
    .content { padding-block-start: var(--bk-space-0); }
    .icon, ::slotted([slot="icon"]) { margin-block-start: calc(var(--bk-space-0) + (1lh - var(--bk-icon-md)) / 2); }
    .box:has(.heading) .icon { margin-block-start: round(calc(var(--bk-space-0) + (var(--bk-line-height-heading) - var(--bk-icon-md)) / 2), 1px); }
    .has-heading .message { font-size: var(--bk-type-small); color: var(--bk-toast-message-color, var(--bk-text-muted)); }
    .actions {
      flex: none; flex-wrap: nowrap; gap: var(--bk-space-1);
      margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1)) 0;
    }
  `
	];
	dismiss() {
		u(this);
	}
	render() {
		return o({
			icon: l(this.tone, this.icon),
			heading: c(this.heading, this.level),
			actions: "end",
			hasActions: this.slots.has("actions"),
			close: this.dismissible ? e`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : n,
			boxClass: this.heading || this.slots.has("heading") ? "has-heading" : ""
		});
	}
};
i("bk-toast", p);
export { p as BkToast };
