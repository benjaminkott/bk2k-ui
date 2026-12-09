import "./chunks/tokens-DG-CTQUZ.js";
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
import { t as i } from "./chunks/announcer-6tMlCOq1.js";
import { t as a } from "./chunks/define-CWjK4kmD.js";
import { c as o, l as s, t as c } from "./chunks/i18n-C25ICsGB.js";
import { a as l, i as u, n as d, r as f, t as p } from "./chunks/message-T-CB1ZA7.js";
import { t as m } from "./chunks/slots-DN_l7IzC.js";
import { t as h } from "./chunks/state-D6tbJjnn.js";
import { C as g, t as _ } from "./chunks/styles-R5Ao6OjN.js";
import "./chunks/bk-icon-DJmsIw8J.js";
import "./bk-button.js";
import { t as v } from "./chunks/own-text-mpZVnMyX.js";
import "./chunks/close-CcDDKPf9.js";
// dist/i18n/parts/load/components/bk-alert.js
s("en", "components/bk-alert", {
	alertAttention: "Needs your attention",
	alertDanger: "Error",
	alertInfo: "Information",
	alertSuccess: "Success",
	alertWarning: "Warning",
	close: "Close",
	dismiss: "Dismiss"
}), o("components/bk-alert", { de: () => import("./chunks/bk-alert-B-MoDwDK.js") });
// dist/components/bk-alert.js
var y = {
	neutral: "alertInfo",
	accent: "alertInfo",
	info: "alertInfo",
	success: "alertSuccess",
	warning: "alertWarning",
	danger: "alertDanger",
	attention: "alertAttention"
}, b = class extends n {
	static properties = {
		tone: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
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
		banner: {
			type: Boolean,
			reflect: !0
		},
		live: {
			type: Boolean,
			reflect: !0
		},
		dismissLabel: { attribute: "dismiss-label" },
		persistKey: { attribute: "persist-key" }
	};
	i18n = new c(this);
	internals = this.attachInternals();
	slots = new m(this);
	dismissed = new h(this, () => this.persistKey && `alert:${this.persistKey}`, { onChange: (e) => {
		e && (this.hidden = !0);
	} });
	constructor() {
		super(), this.tone = "info", this.variant = "plain", this.heading = "", this.dismissible = !1, this.banner = !1, this.live = !1, this.dismissLabel = "";
	}
	static styles = [
		_,
		g,
		u,
		r`
    :host {
      display: block;
      --_bk-msg-gap: var(--bk-alert-gap, var(--bk-space-3));
      --_bk-msg-content-gap: var(--bk-alert-content-gap, var(--bk-space-1));
      --_bk-msg-icon-color: var(--bk-alert-icon-color, var(--_bk-message-tone-text));
    }
    .box {
      padding: var(--bk-alert-padding, var(--bk-space-3) var(--bk-space-4));
      background: var(--bk-alert-bg, var(--bk-layer-raised-bg)); color: var(--bk-alert-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-alert-border, var(--bk-layer-border));
      border-radius: var(--bk-alert-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    :host([variant="soft"]) .box {
      background: var(--bk-alert-bg, var(--_bk-message-tone-soft));
      border-color: var(--bk-alert-border, color-mix(in oklab, var(--_bk-message-tone-text) 30%, transparent));
    }
    /* A status in the line: no box, the text in the tone. The tokens of the box still apply. */
    :host([variant="inline"]) { display: inline-block; vertical-align: top; --_bk-msg-gap: var(--bk-alert-gap, var(--bk-space-1-5)); }
    :host([variant="inline"]) .box {
      padding: var(--bk-alert-padding, 0); background: var(--bk-alert-bg, none); border: 0; border-radius: 0;
      color: var(--bk-alert-fg, var(--_bk-message-tone-text));
    }
    :host([banner]) .box { border-radius: var(--bk-alert-radius, 0); border-inline: 0; }
    :host(:focus) { outline: none; }
    :host(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .actions { margin-top: var(--bk-space-1); }
    .close { margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-1)) 0; }
    @media (forced-colors: active) { :host(:not([variant="inline"])) .box { border: var(--bk-border-width) solid CanvasText; } }
  `
	];
	mutations;
	announceTimer = 0;
	lastText = "";
	connectedCallback() {
		super.connectedCallback(), this.mutations = new MutationObserver(() => this.queueAnnounce()), this.mutations.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.mutations?.disconnect(), clearTimeout(this.announceTimer);
	}
	queueAnnounce() {
		this.live && (clearTimeout(this.announceTimer), this.announceTimer = window.setTimeout(() => {
			let e = (this.querySelector("[slot=heading]")?.textContent ?? "") + " " + v(this, " "), t = [this.heading, e.replace(/\s+/g, " ").trim()].filter(Boolean), n = t.length ? [this.i18n.t(y[this.tone]), ...t].join(": ") : "";
			n || (this.lastText = ""), n !== this.lastText && (this.lastText = n, i(n, {
				assertive: this.tone === "danger",
				source: this
			}));
		}, 100));
	}
	firstUpdated() {
		this.autofocus && this.takeFocus();
	}
	takeFocus() {
		if (this.hasAttribute("tabindex")) return;
		let e = this.heading || this.querySelector("[slot=heading]")?.textContent?.replace(/\s+/g, " ").trim();
		this.internals.role = "region", this.internals.ariaLabel = e || this.i18n.t(y[this.tone]), this.setAttribute("tabindex", "-1"), this.addEventListener("blur", () => {
			this.removeAttribute("tabindex"), this.internals.role = null, this.internals.ariaLabel = null;
		}, { once: !0 }), this.focus({ preventScroll: !0 }), this.scrollIntoView({
			block: "nearest",
			behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
		});
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("persistKey") && this.dismissed.value && (this.hidden = !0);
	}
	updated(e) {
		super.updated(e), this.live && (e.has("live") || e.has("heading") || e.has("tone")) && this.queueAnnounce();
	}
	dismiss() {
		p(this), this.hidden && this.persistKey && this.dismissed.set(!0);
	}
	render() {
		return l({
			icon: f(this.tone, this.icon),
			heading: d(this.heading, this.level),
			prefix: this.i18n.t(y[this.tone]),
			actions: "below",
			hasActions: this.slots.has("actions"),
			close: this.dismissible ? e`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : t
		});
	}
};
a("bk-alert", b);
export { b as BkAlert };
