import "./chunks/tokens-B-dk20vn.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./bk-spinner.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, o, s, t as r } from "./chunks/define-DGRS8iyw.js";
import { c, t as e } from "./chunks/i18n-B_REup1t.js";
import { c as l } from "./chunks/anchor-D-2u6MTc.js";
import { t as d } from "./chunks/clipboard-9veLlMDp.js";
import { n } from "./chunks/events-CslF_ewR.js";
import { C as f, t as p } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/copy-BSHL7J1P.js";
import "./chunks/error-CTe8j4Kh.js";
// dist/i18n/parts/en/components/bk-button-copy.js
c("en", "components/bk-button-copy", {
	copied: "Copied",
	copy: "Copy",
	copyFailed: "Cannot copy."
});
// dist/components/bk-button-copy.js
var m = class extends i {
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
	i18n = new e(this);
	observer = s(() => this.readLabel());
	clip = new d(this, void 0, (a, t) => n(this, "copyfailed", {
		error: a,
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
		let a = (o(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
		a !== this.labelText && (this.labelText = a);
	}
	static styles = [
		p,
		f,
		u`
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
		let a = (a) => {
			if (!a) return;
			let t = a.value;
			return typeof t == "string" ? t : void 0;
		};
		if (this.htmlFor) {
			let t = this.getRootNode().getElementById?.(this.htmlFor) ?? null;
			return t ? a(t) ?? (t.textContent ?? "").trim() : "";
		}
		return a(this.parentElement) ?? "";
	}
	async copy(a = this.text) {
		let t = new DataTransfer(), u = new ClipboardEvent("copy", {
			bubbles: !0,
			composed: !0,
			cancelable: !0,
			clipboardData: t
		});
		return !this.dispatchEvent(u) && !(a = (u.clipboardData ?? t).getData("text/plain")) ? !1 : this.clip.copy(a);
	}
	forwardAria(a) {
		this.forwarded = {
			...this.forwarded,
			...a
		}, this.updateComplete.then(() => {
			let t = this.button;
			t && l(t, a);
		});
	}
	get button() {
		return this.renderRoot?.querySelector("[part=button]") ?? null;
	}
	updated() {
		let a = this.button;
		a && Object.keys(this.forwarded).length && l(a, this.forwarded);
	}
	onClick() {
		this.disabled || this.copy();
	}
	render() {
		let t = this.clip.copied, u = this.clip.failed, i = this.copiedLabel || this.i18n.t("copied"), o = this.failedLabel || this.i18n.t("copyFailed"), s = u ? "error" : t ? "check" : "copy", r = u ? "danger" : this.tone, c = u ? "failed" : t ? "copied" : "", e = a`<span class="sr-only" aria-live="polite">${u ? o : t ? i : ""}</span>`;
		return this.labelText ? a`<bk-button part="button" class=${c} variant=${this.variant ?? "outline"} tone=${r} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${s}></bk-icon>
          ${u ? o : t ? i : this.labelText}
        </bk-button>${e}` : a`<bk-button part="button" class=${c} variant=${this.variant ?? "ghost"} tone=${r} size=${this.size}
        icon=${s} label=${u ? o : t ? i : this.label || this.i18n.t("copy")} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${e}`;
	}
};
r("bk-button-copy", m);
export { m as BkButtonCopy };
