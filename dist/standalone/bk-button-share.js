import { g as e, l as t, n, p as r, r as i, t as a } from "./chunks/define-ck1XlDEh.js";
import { t as o } from "./chunks/i18n-CW5us3ys.js";
import { c as s } from "./chunks/anchor-BEnwEu7r.js";
import { t as c } from "./chunks/clipboard-D_VANyBj.js";
import { n as l } from "./chunks/events-DQ4e9cPN.js";
import { a as u, n as d } from "./chunks/bk-icon-BY8i2KiX.js";
import { t as f, x as p } from "./chunks/styles-BeN4emrq.js";
import "./bk-button.js";
// dist/components/bk-button-share.js
d("share") || u({ share: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z\"/></svg>" });
var m = class extends t {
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
		size: { reflect: !0 },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		labelText: { state: !0 }
	};
	i18n = new o(this);
	observer = i(() => this.readLabel());
	clip = new c(this);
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
		let e = (n(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
		e !== this.labelText && (this.labelText = e);
	}
	static styles = [
		f,
		p,
		e`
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
			let t = this.button;
			t && s(t, e);
		});
	}
	get button() {
		return this.renderRoot?.querySelector("[part=button]") ?? null;
	}
	updated() {
		let e = this.button;
		e && Object.keys(this.forwarded).length && s(e, this.forwarded);
	}
	onClick() {
		this.disabled || this.share();
	}
	render() {
		let e = this.clip.copied, t = this.canShare, n = this.copiedLabel || this.i18n.t("linkCopied"), i = this.copyLabel || this.i18n.t("copyLink"), a = t ? this.label || this.i18n.t("share") : i, o = e ? "check" : t ? "share" : "link", s = r`<span class="sr-only" aria-live="polite">${e ? n : ""}</span>`;
		return this.labelText ? r`<bk-button part="button" class=${e ? "copied" : ""} variant=${this.variant ?? "outline"} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${o}></bk-icon>
          ${e ? n : t ? this.labelText : i}
        </bk-button>${s}` : r`<bk-button part="button" class=${e ? "copied" : ""} variant=${this.variant ?? "ghost"} size=${this.size}
        icon=${o} label=${e ? n : a} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${s}`;
	}
};
a("bk-button-share", m);
export { m as BkButtonShare };
