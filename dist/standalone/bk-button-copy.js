import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/i18n-CEhOMRwM.js";
import { c as i } from "./chunks/anchor-Ds1-59El.js";
import { t as a } from "./chunks/clipboard-DBGdJ-1S.js";
import { n as o, r as s, t as c } from "./chunks/define-CPJ_o_GO.js";
import { n as l } from "./chunks/events-DQ4e9cPN.js";
import { t as u, x as d } from "./chunks/styles-Bz8F79EW.js";
import "./bk-button.js";
import "./chunks/bk-icon-BCRvRVO-.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/copy-CJUeLP2K.js";
import "./chunks/error-BWRRZUg8.js";
// dist/components/bk-button-copy.js
var f = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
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
	i18n = new r(this);
	observer = s(() => this.readLabel());
	clip = new a(this, void 0, (e) => l(this, "copyfailed", { error: e }));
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
		let e = (o(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
		e !== this.labelText && (this.labelText = e);
	}
	static styles = [
		u,
		d,
		t`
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
			t && i(t, e);
		});
	}
	get button() {
		return this.renderRoot?.querySelector("[part=button]") ?? null;
	}
	updated() {
		let e = this.button;
		e && Object.keys(this.forwarded).length && i(e, this.forwarded);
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
c("bk-button-copy", f);
export { f as BkButtonCopy };
