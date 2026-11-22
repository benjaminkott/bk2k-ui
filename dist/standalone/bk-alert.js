import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { a as o, i as s, n as c, r as l, t as u } from "./chunks/message-Bz0szB2M.js";
import { t as d } from "./chunks/slots-CS9tU4ID.js";
import { p as f, t as p } from "./chunks/styles-DGcyDZbc.js";
import "./chunks/bk-icon-BAW6f1lK.js";
import "./bk-icon-button.js";
// dist/components/bk-alert.js
var m = {
	neutral: "alertInfo",
	accent: "alertInfo",
	info: "alertInfo",
	success: "alertSuccess",
	warning: "alertWarning",
	danger: "alertDanger",
	attention: "alertAttention"
}, h = class extends e {
	static properties = {
		tone: { reflect: !0 },
		variant: { reflect: !0 },
		heading: {},
		level: { type: Number },
		icon: {},
		dismissible: {
			type: Boolean,
			reflect: !0
		},
		banner: {
			type: Boolean,
			reflect: !0
		},
		live: {
			type: Boolean,
			reflect: !0
		},
		dismissLabel: { attribute: "dismiss-label" }
	};
	i18n = new a(this);
	slots = new d(this);
	constructor() {
		super(), this.tone = "info", this.variant = "plain", this.heading = "", this.dismissible = !1, this.banner = !1, this.live = !1, this.dismissLabel = "";
	}
	static styles = [
		p,
		f,
		s,
		t`
    :host {
      display: block;
      --_msg-gap: var(--bk-alert-gap, var(--bk-space-3));
      --_msg-content-gap: var(--bk-alert-content-gap, var(--bk-space-1));
      --_msg-icon-color: var(--bk-alert-icon-color, var(--_tone-text));
    }
    .box {
      padding: var(--bk-alert-padding, var(--bk-space-3) var(--bk-space-4));
      background: var(--bk-alert-bg, var(--bk-layer-raised-bg)); color: var(--bk-alert-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-alert-border, var(--bk-layer-border));
      border-radius: var(--bk-alert-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      font-size: var(--bk-type-body); line-height: var(--bk-leading-body);
    }
    :host([variant="soft"]) .box {
      background: var(--bk-alert-bg, var(--_tone-soft));
      border-color: var(--bk-alert-border, color-mix(in oklab, var(--_tone-text) 30%, transparent));
    }
    :host([banner]) .box { border-radius: var(--bk-alert-radius, 0); border-inline: 0; }
    .actions { margin-top: var(--bk-space-1); }
    .close { margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-1)) 0; }
    @media (forced-colors: active) { .box { border: var(--bk-border-width) solid CanvasText; } }
  `
	];
	willUpdate(e) {
		(e.has("live") || e.has("tone")) && (this.live ? this.setAttribute("role", this.tone === "danger" ? "alert" : "status") : this.removeAttribute("role"));
	}
	dismiss() {
		u(this);
	}
	render() {
		return o({
			icon: l(this.tone, this.icon),
			heading: c(this.heading, this.level),
			prefix: this.i18n.t(m[this.tone]),
			actions: "below",
			hasActions: this.slots.has("actions"),
			close: this.dismissible ? n`<bk-icon-button class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-icon-button>` : r
		});
	}
};
i("bk-alert", h);
export { h as BkAlert };
