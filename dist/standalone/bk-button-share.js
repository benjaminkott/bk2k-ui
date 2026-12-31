import "./chunks/tokens-B-dk20vn.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/late-BS7koCCb.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/slots-C2tjcZWf.js";
import "./bk-spinner.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a as e, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, o, s, t as r } from "./chunks/define-DhPnT8na.js";
import { c, t as a } from "./chunks/i18n-CZhU98gG.js";
import { c as l } from "./chunks/anchor-Dv7Zhfv4.js";
import { t as d } from "./chunks/clipboard-NelMoJ4b.js";
import { n } from "./chunks/events-CslF_ewR.js";
import { i as f, t as p } from "./chunks/registry-BWY8tU_Q.js";
import { C as m, t as h } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/link-BZjnN06h.js";
// dist/components/bk-button-share.js
c("en", "components/bk-button-share", {
	copied: "Copied",
	copy: "Copy",
	copyLink: "Copy link",
	linkCopied: "Link copied",
	share: "Share"
}), p("share") || f({ share: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z\"/></svg>" });
var g = class extends i {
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
	i18n = new a(this);
	observer = s(() => this.readLabel());
	clip = new d(this, void 0, (e, t) => n(this, "copyfailed", {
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
		let e = (o(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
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
			t && l(t, e);
		});
	}
	get button() {
		return this.renderRoot?.querySelector("[part=button]") ?? null;
	}
	updated() {
		let e = this.button;
		e && Object.keys(this.forwarded).length && l(e, this.forwarded);
	}
	onClick() {
		this.disabled || this.share();
	}
	render() {
		let t = this.clip.copied, u = this.canShare, i = this.copiedLabel || this.i18n.t("linkCopied"), o = this.copyLabel || this.i18n.t("copyLink"), s = u ? this.label || this.i18n.t("share") : o, r = t ? "check" : u ? "share" : "link", c = e`<span class="sr-only" aria-live="polite">${t ? i : ""}</span>`;
		return this.labelText ? e`<bk-button part="button" class=${t ? "copied" : ""} variant=${this.variant ?? "outline"} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${r}></bk-icon>
          ${t ? i : u ? this.labelText : o}
        </bk-button>${c}` : e`<bk-button part="button" class=${t ? "copied" : ""} variant=${this.variant ?? "ghost"} size=${this.size}
        icon=${r} label=${t ? i : s} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${c}`;
	}
};
r("bk-button-share", g);
export { g as BkButtonShare };
