import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/i18n-1ETkcsDi.js";
import { s as a } from "./chunks/anchor-C9wLKZen.js";
import { t as o } from "./chunks/clipboard-DIUVmUts.js";
import { p as s, t as c } from "./chunks/styles-DGcyDZbc.js";
import "./bk-button.js";
import "./chunks/bk-icon-BAW6f1lK.js";
import "./bk-icon-button.js";
// dist/components/bk-copy-button.js
var l = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		value: {},
		htmlFor: { attribute: "for" },
		label: {},
		copiedLabel: { attribute: "copied-label" },
		variant: { reflect: !0 },
		size: { reflect: !0 },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		labelText: { state: !0 }
	};
	i18n = new i(this);
	observer = new MutationObserver(() => this.readLabel());
	clip = new o(this);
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
		let e = (this.textContent ?? "").replace(/\s+/g, " ").trim();
		e !== this.labelText && (this.labelText = e);
	}
	static styles = [
		c,
		s,
		t`
    :host { display: inline-flex; vertical-align: middle; }
    /* After a copy the check (and only the check) takes the success colour. */
    bk-icon-button.copied { --bk-button-neutral-text: var(--bk-copy-button-copied-color, var(--bk-success-text)); }
    .copied bk-icon { color: var(--bk-copy-button-copied-color, var(--bk-success-text)); }
    @media (forced-colors: active) { .copied bk-icon { color: ButtonText; } }
  `
	];
	get copied() {
		return this.clip.copied;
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
			t && a(t, e);
		});
	}
	get button() {
		return this.renderRoot?.querySelector("[part=button]") ?? null;
	}
	updated() {
		let e = this.button;
		e && Object.keys(this.forwarded).length && a(e, this.forwarded);
	}
	onClick() {
		this.disabled || this.copy();
	}
	render() {
		let e = this.clip.copied, t = this.copiedLabel || this.i18n.t("copied"), r = e ? "check" : "copy", i = n`<span class="sr-only" aria-live="polite">${e ? t : ""}</span>`;
		return this.labelText ? n`<bk-button part="button" class=${e ? "copied" : ""} variant=${this.variant ?? "outline"} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${r}></bk-icon>
          ${e ? t : this.labelText}
        </bk-button>${i}` : n`<bk-icon-button part="button" class=${e ? "copied" : ""} variant=${this.variant ?? "ghost"} size=${this.size}
        icon=${r} label=${e ? t : this.label || this.i18n.t("copy")} ?disabled=${this.disabled} @click=${this.onClick}></bk-icon-button>${i}`;
	}
};
r("bk-copy-button", l);
export { l as BkCopyButton };
