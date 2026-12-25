import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/notifications-CWHZqF6N.js";
import "./chunks/warning-BcdURHAe.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/label-DmUQDmlB.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as o } from "./chunks/define-WfZfIn-y.js";
import { c, l, t as s } from "./chunks/i18n-PfFKELlG.js";
import { a as e, i, n as d, r, t as f } from "./chunks/message-BTPzY4sh.js";
import { t as p } from "./chunks/slots-BVo3O-Mr.js";
import { t as m } from "./chunks/styles-BFPFCrrC.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./bk-button.js";
import "./chunks/close-Bk0WdZF6.js";
// dist/i18n/parts/load/components/bk-toast.js
l("en", "components/bk-toast", {
	close: "Close",
	dismiss: "Dismiss"
}), c("components/bk-toast", { de: () => import("./chunks/bk-toast-BJxcTmKt.js") });
// dist/components/bk-toast.js
var h = class extends t {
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
		i,
		u`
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
    /* The actions are beside a text that fits on one line. A longer text gets the full width, and the actions go below it. */
    .content { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--bk-space-3) var(--_bk-msg-gap); }
    .text { flex: 1 1 auto; }
    .actions { flex: none; max-inline-size: 100%; justify-content: flex-end; gap: var(--bk-space-1); margin-block: calc(-1 * var(--bk-space-1)); }
    .actions:not([hidden]) { margin-inline-end: calc(var(--bk-space-1) - var(--_bk-msg-gap)); }
    /* Without a close button, the actions have the same distance from the side as from the bottom. */
    :host(:not([dismissible])) .actions:not([hidden]) { margin-inline-end: calc(-1 * var(--bk-space-1)); }
    .close { flex: none; margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1)) 0; }
  `
	];
	dismiss() {
		f(this);
	}
	render() {
		return e({
			icon: r(this.tone, this.icon),
			heading: d(this.heading, this.level),
			actions: "end",
			hasActions: this.slots.has("actions"),
			close: this.dismissible ? a`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : n,
			boxClass: this.heading || this.slots.has("heading") ? "has-heading" : ""
		});
	}
};
o("bk-toast", h);
export { h as BkToast };
