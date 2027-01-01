import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-Dij-JSZL.js";
import { K as e, Q as d, Y as n, Z as r, _ as i, c, ct as o, et as s, f, h, it as u, t, z as a } from "./chunks/base-s3v2ML2a.js";
import { K as p } from "./chunks/common-_JV9Pund.js";
import { t as m } from "./chunks/clipboard-BPSI4Y_K.js";
import { _ as l } from "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/components/bk-button-share.js
c("en", "components/bk-button-share", {
	copied: "Copied",
	copy: "Copy",
	copyLink: "Copy link",
	linkCopied: "Link copied",
	share: "Share"
}), f("share") || h({ share: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z\"/></svg>" });
var g = class extends n {
	static shadowRootOptions = {
		...s.shadowRootOptions,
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
	i18n = new t(this);
	observer = d(() => this.readLabel());
	clip = new m(this, void 0, (e, d) => l(this, "copyfailed", {
		error: e,
		text: d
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
		let e = (r(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
		e !== this.labelText && (this.labelText = e);
	}
	static styles = [
		i,
		a,
		o`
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
			return await navigator.share(e), l(this, "share", {
				method: "native",
				url: e.url
			}), !0;
		} catch (e) {
			if (e?.name === "AbortError") return !1;
		}
		return await this.clip.copy(e.url) ? (l(this, "share", {
			method: "copy",
			url: e.url
		}), !0) : !1;
	}
	forwardAria(e) {
		this.forwarded = {
			...this.forwarded,
			...e
		}, this.updateComplete.then(() => {
			let d = this.button;
			d && p(d, e);
		});
	}
	get button() {
		return this.renderRoot?.querySelector("[part=button]") ?? null;
	}
	updated() {
		let e = this.button;
		e && Object.keys(this.forwarded).length && p(e, this.forwarded);
	}
	onClick() {
		this.disabled || this.share();
	}
	render() {
		let e = this.clip.copied, d = this.canShare, n = this.copiedLabel || this.i18n.t("linkCopied"), r = this.copyLabel || this.i18n.t("copyLink"), i = d ? this.label || this.i18n.t("share") : r, c = e ? "check" : d ? "share" : "link", o = u`<span class="sr-only" aria-live="polite">${e ? n : ""}</span>`;
		return this.labelText ? u`<bk-button part="button" class=${e ? "copied" : ""} variant=${this.variant ?? "outline"} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${c}></bk-icon>
          ${e ? n : d ? this.labelText : r}
        </bk-button>${o}` : u`<bk-button part="button" class=${e ? "copied" : ""} variant=${this.variant ?? "ghost"} size=${this.size}
        icon=${c} label=${e ? n : i} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${o}`;
	}
};
e("bk-button-share", g);
export { g as BkButtonShare };
