import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/late-BHe9NkKA.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/slots-DualW99_.js";
import "./chunks/registry-BTiSxoP0.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { c as r, l as i, t as a } from "./chunks/i18n-C25ICsGB.js";
import { c as o } from "./chunks/anchor-CNX3nt2F.js";
import { t as s } from "./chunks/clipboard-kC6D0p-w.js";
import { a as c, i as l, t as u } from "./chunks/define-CbD8c8_C.js";
import { n as d } from "./chunks/events-CslF_ewR.js";
import { C as f, t as p } from "./chunks/styles-3vLLuSM_.js";
import "./bk-button.js";
import "./chunks/bk-icon-CebgjnQr.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/copy-CJUeLP2K.js";
import "./chunks/error-BWRRZUg8.js";
// dist/i18n/parts/load/components/bk-button-copy.js
i("en", "components/bk-button-copy", {
	copied: "Copied",
	copy: "Copy",
	copyFailed: "Cannot copy."
}), r("components/bk-button-copy", { de: () => import("./chunks/bk-button-copy-BbdBJR2f.js") });
// dist/components/bk-button-copy.js
var m = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		value: {},
		htmlFor: { attribute: "for" },
		label: {},
		copiedLabel: { attribute: "copied-label" },
		failedLabel: { attribute: "failed-label" },
		variant: { reflect: !0 },
		tone: {
			reflect: !0,
			useDefault: !0
		},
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
	observer = c(() => this.readLabel());
	clip = new s(this, void 0, (e, t) => d(this, "copyfailed", {
		error: e,
		text: t
	}, !0));
	forwarded = {};
	constructor() {
		super(), this.size = "md", this.tone = "neutral", this.disabled = !1, this.labelText = "";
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
		let e = (l(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
		e !== this.labelText && (this.labelText = e);
	}
	static styles = [
		p,
		f,
		n`
    :host { display: inline-flex; vertical-align: middle; }
    /* After a copy the check (and only the check) takes the success colour. */
    bk-button.copied { --bk-button-neutral-text: var(--bk-button-copy-copied-color, var(--bk-success-text)); }
    .copied bk-icon { color: var(--bk-button-copy-copied-color, var(--bk-success-text)); }
    @media (forced-colors: active) { .copied bk-icon { color: ButtonText; } }
  `
	];
	get copied() {
		return this.clip.copied;
	}
	get failed() {
		return this.clip.failed;
	}
	get text() {
		if (this.value != null) return this.value;
		let e = (e) => {
			if (!e) return;
			let t = e.value;
			return typeof t == "string" ? t : void 0;
		};
		if (this.htmlFor) {
			let t = this.getRootNode().getElementById?.(this.htmlFor) ?? null;
			return t ? e(t) ?? (t.textContent ?? "").trim() : "";
		}
		return e(this.parentElement) ?? "";
	}
	async copy(e = this.text) {
		let t = new DataTransfer(), n = new ClipboardEvent("copy", {
			bubbles: !0,
			composed: !0,
			cancelable: !0,
			clipboardData: t
		});
		return !this.dispatchEvent(n) && (e = (n.clipboardData ?? t).getData("text/plain"), !e) ? !1 : this.clip.copy(e);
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
		this.disabled || this.copy();
	}
	render() {
		let t = this.clip.copied, n = this.clip.failed, r = this.copiedLabel || this.i18n.t("copied"), i = this.failedLabel || this.i18n.t("copyFailed"), a = n ? "error" : t ? "check" : "copy", o = n ? "danger" : this.tone, s = n ? "failed" : t ? "copied" : "", c = e`<span class="sr-only" aria-live="polite">${n ? i : t ? r : ""}</span>`;
		return this.labelText ? e`<bk-button part="button" class=${s} variant=${this.variant ?? "outline"} tone=${o} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${a}></bk-icon>
          ${n ? i : t ? r : this.labelText}
        </bk-button>${c}` : e`<bk-button part="button" class=${s} variant=${this.variant ?? "ghost"} tone=${o} size=${this.size}
        icon=${a} label=${n ? i : t ? r : this.label || this.i18n.t("copy")} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${c}`;
	}
};
u("bk-button-copy", m);
export { m as BkButtonCopy };
