import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/check-circle-DYcaKS5n.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/notifications-BeOyqamh.js";
import "./chunks/warning-BxRrPipZ.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-CbD8c8_C.js";
import { c as a, l as o, t as s } from "./chunks/i18n-C25ICsGB.js";
import { a as c, i as l, n as u, r as d, t as f } from "./chunks/message-T-CB1ZA7.js";
import { t as p } from "./chunks/slots-DualW99_.js";
import { t as m } from "./chunks/styles-R5Ao6OjN.js";
import "./chunks/bk-icon-zb0NIjWy.js";
import "./bk-button.js";
import "./chunks/close-CcDDKPf9.js";
// dist/i18n/parts/load/components/bk-toast.js
o("en", "components/bk-toast", {
	close: "Close",
	dismiss: "Dismiss"
}), a("components/bk-toast", { de: () => import("./chunks/bk-toast-B1UaJQr4.js") });
// dist/components/bk-toast.js
var h = class extends n {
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
	i18n = new s(this);
	slots = new p(this);
	constructor() {
		super(), this.tone = "neutral", this.heading = "", this.dismissible = !1, this.dismissLabel = "";
	}
	static styles = [
		m,
		l,
		r`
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
		f(this);
	}
	render() {
		return c({
			icon: d(this.tone, this.icon),
			heading: u(this.heading, this.level),
			actions: "end",
			hasActions: this.slots.has("actions"),
			close: this.dismissible ? e`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : t,
			boxClass: this.heading || this.slots.has("heading") ? "has-heading" : ""
		});
	}
};
i("bk-toast", h);
export { h as BkToast };
