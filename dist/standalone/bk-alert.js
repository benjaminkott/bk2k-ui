import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/announcer-haFcvqbe.js";
import { t as a } from "./chunks/define-CzVPD4Zi.js";
import { t as o } from "./chunks/i18n-CVGeNNBO.js";
import { a as s, i as c, n as l, r as u, t as d } from "./chunks/message--qZJ4Gw7.js";
import { t as f } from "./chunks/slots-BHTtBbPo.js";
import { t as p } from "./chunks/state-XYmTmnOw.js";
import { t as m, x as h } from "./chunks/styles-DwSR-9a3.js";
import "./chunks/bk-icon-DssFsNuB.js";
import "./bk-button.js";
import "./chunks/close-CcDDKPf9.js";
// dist/components/bk-alert.js
var g = {
	neutral: "alertInfo",
	accent: "alertInfo",
	info: "alertInfo",
	success: "alertSuccess",
	warning: "alertWarning",
	danger: "alertDanger",
	attention: "alertAttention"
}, _ = class extends n {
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
	i18n = new o(this);
	internals = this.attachInternals();
	slots = new f(this);
	dismissed = new p(this, () => this.persistKey && `alert:${this.persistKey}`, { onChange: (e) => {
		e && (this.hidden = !0);
	} });
	constructor() {
		super(), this.tone = "info", this.variant = "plain", this.heading = "", this.dismissible = !1, this.banner = !1, this.live = !1, this.dismissLabel = "";
	}
	static styles = [
		m,
		h,
		c,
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
			let e = (this.querySelector("[slot=heading]")?.textContent ?? "") + " " + [...this.childNodes].filter((e) => !(e instanceof Element && e.slot)).map((e) => e.textContent).join(" "), t = [this.heading, e.replace(/\s+/g, " ").trim()].filter(Boolean), n = t.length ? [this.i18n.t(g[this.tone]), ...t].join(": ") : "";
			n || (this.lastText = ""), n !== this.lastText && (this.lastText = n, i(n, { assertive: this.tone === "danger" }));
		}, 100));
	}
	firstUpdated() {
		this.autofocus && this.takeFocus();
	}
	takeFocus() {
		if (this.hasAttribute("tabindex")) return;
		let e = this.heading || this.querySelector("[slot=heading]")?.textContent?.replace(/\s+/g, " ").trim();
		this.internals.role = "region", this.internals.ariaLabel = e || this.i18n.t(g[this.tone]), this.setAttribute("tabindex", "-1"), this.addEventListener("blur", () => {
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
		d(this), this.hidden && this.persistKey && this.dismissed.set(!0);
	}
	render() {
		return s({
			icon: u(this.tone, this.icon),
			heading: l(this.heading, this.level),
			prefix: this.i18n.t(g[this.tone]),
			actions: "below",
			hasActions: this.slots.has("actions"),
			close: this.dismissible ? e`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : t
		});
	}
};
a("bk-alert", _);
export { _ as BkAlert };
