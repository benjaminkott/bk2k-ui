import "./chunks/tokens-Chigt90c.js";
import "./chunks/late-CfgxQIop.js";
import "./chunks/shortcuts-CE-5UvY5.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-BZFhndBA.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as r } from "./chunks/i18n-D3y5_9G0.js";
import { c as o } from "./chunks/anchor-C2IuVVOp.js";
import { t as s } from "./chunks/clipboard-Da_WwkJ6.js";
import { a, i, t as d } from "./chunks/define-BakTEp2d.js";
import { n } from "./chunks/events-CslF_ewR.js";
import { i as f, t as p } from "./chunks/registry-BWY8tU_Q.js";
import { C as m, t as h } from "./chunks/styles-X0gPQvC3.js";
import "./bk-button.js";
import "./chunks/bk-icon-oxJRSr-w.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/link-BZjnN06h.js";
// dist/components/bk-button-share.js
l("en", "components/bk-button-share", {
	copied: "Copied",
	copy: "Copy",
	copyLink: "Copy link",
	linkCopied: "Link copied",
	share: "Share"
}), c("components/bk-button-share", { de: () => import("./chunks/bk-button-share-CayAuwnf.js") }), p("share") || f({ share: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z\"/></svg>" });
var g = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		heading: {},
		text: {},
		url: {},
		label: {},
		copyLabel: { attribute: "copy-label" },
		copiedLabel: { attribute: "copied-label" },
		variant: { reflect: !0 },
		size: {
			reflect: !0,
			useDefault: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		labelText: { state: !0 }
	};
	i18n = new r(this);
	observer = a(() => this.readLabel());
	clip = new s(this, void 0, (e, t) => n(this, "copyfailed", {
		error: e,
		text: t
	}, !0));
	forwarded = {};
	constructor() {
		super(), this.size = "md", this.disabled = !1, this.labelText = "";
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0
		}), this.readLabel();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	readLabel() {
		let e = (i(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
		e !== this.labelText && (this.labelText = e);
	}
	static styles = [
		h,
		m,
		u`
    :host { display: inline-flex; vertical-align: middle; }
    bk-button.copied { --bk-button-neutral-text: var(--bk-button-share-copied-color, var(--bk-success-text)); }
    .copied bk-icon { color: var(--bk-button-share-copied-color, var(--bk-success-text)); }
    @media (forced-colors: active) { .copied bk-icon { color: ButtonText; } }
  `
	];
	get data() {
		let e = { url: this.url || location.href };
		return this.heading && (e.title = this.heading), this.text && (e.text = this.text), e;
	}
	get canShare() {
		return typeof navigator > "u" || typeof navigator.share != "function" ? !1 : typeof navigator.canShare != "function" || navigator.canShare(this.data);
	}
	get copied() {
		return this.clip.copied;
	}
	async share() {
		let e = this.data;
		if (this.canShare) try {
			return await navigator.share(e), n(this, "share", {
				method: "native",
				url: e.url
			}), !0;
		} catch (e) {
			if (e?.name === "AbortError") return !1;
		}
		return await this.clip.copy(e.url) ? (n(this, "share", {
			method: "copy",
			url: e.url
		}), !0) : !1;
	}
	forwardAria(e) {
		this.forwarded = {
			...this.forwarded,
			...e
		}, this.updateComplete.then(() => {
			let t = this.button;
			t && o(t, e);
		});
	}
	get button() {
		return this.renderRoot?.querySelector("[part=button]") ?? null;
	}
	updated() {
		let e = this.button;
		e && Object.keys(this.forwarded).length && o(e, this.forwarded);
	}
	onClick() {
		this.disabled || this.share();
	}
	render() {
		let t = this.clip.copied, u = this.canShare, c = this.copiedLabel || this.i18n.t("linkCopied"), l = this.copyLabel || this.i18n.t("copyLink"), r = u ? this.label || this.i18n.t("share") : l, o = t ? "check" : u ? "share" : "link", s = e`<span class="sr-only" aria-live="polite">${t ? c : ""}</span>`;
		return this.labelText ? e`<bk-button part="button" class=${t ? "copied" : ""} variant=${this.variant ?? "outline"} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${o}></bk-icon>
          ${t ? c : u ? this.labelText : l}
        </bk-button>${s}` : e`<bk-button part="button" class=${t ? "copied" : ""} variant=${this.variant ?? "ghost"} size=${this.size}
        icon=${o} label=${t ? c : r} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${s}`;
	}
};
d("bk-button-share", g);
export { g as BkButtonShare };
