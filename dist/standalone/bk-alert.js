import "./chunks/tokens-B-dk20vn.js";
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
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/label-DmUQDmlB.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, s, t } from "./chunks/define-DGRS8iyw.js";
import { t as o } from "./chunks/announcer-ChnNRclB.js";
import { c, t as f } from "./chunks/i18n-B_REup1t.js";
import { a as l, i as e, n as d, r, t as p } from "./chunks/message-CcHFTzYm.js";
import { n as m } from "./chunks/slots-BPZzc_Aq.js";
import { t as h } from "./chunks/state-C-udOcvX.js";
import { C as g, t as _ } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-button.js";
import { t as v } from "./chunks/own-text-mpZVnMyX.js";
import "./chunks/close-Bk0WdZF6.js";
// dist/i18n/parts/en/components/bk-alert.js
c("en", "components/bk-alert", {
	alertAttention: "Needs your attention",
	alertDanger: "Error",
	alertInfo: "Information",
	alertSuccess: "Success",
	alertWarning: "Warning",
	close: "Close",
	dismiss: "Dismiss"
});
// dist/components/bk-alert.js
var y = {
	neutral: "alertInfo",
	accent: "alertInfo",
	info: "alertInfo",
	success: "alertSuccess",
	warning: "alertWarning",
	danger: "alertDanger",
	attention: "alertAttention"
}, b = class extends i {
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
	i18n = new f(this);
	internals = this.attachInternals();
	slots = new m(this);
	dismissed = new h(this, () => this.persistKey && `alert:${this.persistKey}`, { onChange: (a) => {
		a && (this.hidden = !0);
	} });
	constructor() {
		super(), this.tone = "info", this.variant = "plain", this.heading = "", this.dismissible = !1, this.banner = !1, this.live = !1, this.dismissLabel = "";
	}
	static styles = [
		_,
		g,
		e,
		u`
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
    /* The actions are at the end of the text while both fit on one line, else below it. A small button there is centred on
       the first line and does not make the box higher: it is taller than the line by --_bk-alert-rise on each side. */
    .content {
      --_bk-alert-rise: max(0px, calc((var(--bk-control-sm) - 1lh) / 2));
      display: flex; flex-wrap: wrap; align-items: flex-start; column-gap: var(--bk-space-4);
      row-gap: calc(var(--_bk-msg-content-gap) + var(--bk-space-1) + var(--_bk-alert-rise));
    }
    .text { flex: 1 1 auto; }
    .actions { margin-block: calc(-1 * var(--_bk-alert-rise)); }
    .close { margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-1)) 0; }
    @media (forced-colors: active) { :host(:not([variant="inline"])) .box { border: var(--bk-border-width) solid CanvasText; } }
  `
	];
	mutations;
	announceTimer = 0;
	lastText = "";
	connectedCallback() {
		super.connectedCallback(), this.mutations = s(() => this.queueAnnounce()), this.mutations.observe(this, {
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
			let a = (this.querySelector("[slot=heading]")?.textContent ?? "") + " " + v(this, " "), n = [this.heading, a.replace(/\s+/g, " ").trim()].filter(Boolean), u = n.length ? [this.i18n.t(y[this.tone]), ...n].join(": ") : "";
			u || (this.lastText = ""), u !== this.lastText && (this.lastText = u, o(u, {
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
		let a = this.heading || this.querySelector("[slot=heading]")?.textContent?.replace(/\s+/g, " ").trim();
		this.internals.role = "region", this.internals.ariaLabel = a || this.i18n.t(y[this.tone]), this.setAttribute("tabindex", "-1"), this.addEventListener("blur", () => {
			this.removeAttribute("tabindex"), this.internals.role = null, this.internals.ariaLabel = null;
		}, { once: !0 }), this.focus({ preventScroll: !0 }), this.scrollIntoView({
			block: "nearest",
			behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
		});
	}
	willUpdate(a) {
		super.willUpdate(a), a.has("persistKey") && this.dismissed.value && (this.hidden = !0);
	}
	updated(a) {
		super.updated(a), this.live && (a.has("live") || a.has("heading") || a.has("tone")) && this.queueAnnounce();
	}
	dismiss() {
		p(this), this.hidden && this.persistKey && this.dismissed.set(!0);
	}
	render() {
		return l({
			icon: r(this.tone, this.icon),
			heading: d(this.heading, this.level),
			prefix: this.i18n.t(y[this.tone]),
			actions: "below",
			hasActions: this.slots.has("actions"),
			close: this.dismissible ? a`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : n
		});
	}
};
t("bk-alert", b);
export { b as BkAlert };
