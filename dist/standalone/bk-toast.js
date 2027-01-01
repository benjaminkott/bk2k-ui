import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/icons-shared-BTLH2kHh.js";
import { K as e, W as s, Y as d, _ as f, c, ct as l, it as o, t, tt as u } from "./chunks/base-DaKMC_vQ.js";
import { a, i, n, r, t as p } from "./chunks/message-BYFkEB6T.js";
import "./chunks/common-B4VP6NqQ.js";
// dist/i18n/parts/en/components/bk-toast.js
c("en", "components/bk-toast", {
	close: "Close",
	dismiss: "Dismiss"
});
// dist/components/bk-toast.js
var m = class extends d {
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
	i18n = new t(this);
	slots = new s(this);
	constructor() {
		super(), this.tone = "neutral", this.heading = "", this.dismissible = !1, this.dismissLabel = "";
	}
	static styles = [
		f,
		i,
		l`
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
		p(this);
	}
	render() {
		return a({
			icon: r(this.tone, this.icon),
			heading: n(this.heading, this.level),
			actions: "end",
			hasActions: this.slots.has("actions"),
			close: this.dismissible ? o`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : u,
			boxClass: this.heading || this.slots.has("heading") ? "has-heading" : ""
		});
	}
};
e("bk-toast", m);
export { m as BkToast };
