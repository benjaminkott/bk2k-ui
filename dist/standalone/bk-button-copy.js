import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-wdcVs4U-.js";
import { $ as e, B as l, Q as n, X as r, _ as i, at as a, c, lt as s, q as o, t, tt as u } from "./chunks/base-BHYrK8c5.js";
import { K as d } from "./chunks/common-DByvcmBg.js";
import { t as f } from "./chunks/clipboard-CZ3R4Kgl.js";
import { _ as p } from "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-button-copy.js
c("en", "components/bk-button-copy", {
	copied: "Copied",
	copy: "Copy",
	copyFailed: "Cannot copy."
});
// dist/components/bk-button-copy.js
var m = class extends r {
	static shadowRootOptions = {
		...u.shadowRootOptions,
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
	i18n = new t(this);
	observer = e(() => this.readLabel());
	clip = new f(this, void 0, (e, l) => p(this, "copyfailed", {
		error: e,
		text: l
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
		let e = (n(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
		e !== this.labelText && (this.labelText = e);
	}
	static styles = [
		i,
		l,
		s`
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
			let l = e.value;
			return typeof l == "string" ? l : void 0;
		};
		if (this.htmlFor) {
			let l = this.getRootNode().getElementById?.(this.htmlFor) ?? null;
			return l ? e(l) ?? (l.textContent ?? "").trim() : "";
		}
		return e(this.parentElement) ?? "";
	}
	async copy(e = this.text) {
		let l = new DataTransfer(), n = new ClipboardEvent("copy", {
			bubbles: !0,
			composed: !0,
			cancelable: !0,
			clipboardData: l
		});
		return !this.dispatchEvent(n) && !(e = (n.clipboardData ?? l).getData("text/plain")) ? !1 : this.clip.copy(e);
	}
	forwardAria(e) {
		this.forwarded = {
			...this.forwarded,
			...e
		}, this.updateComplete.then(() => {
			let l = this.button;
			l && d(l, e);
		});
	}
	get button() {
		return this.renderRoot?.querySelector("[part=button]") ?? null;
	}
	updated() {
		let e = this.button;
		e && Object.keys(this.forwarded).length && d(e, this.forwarded);
	}
	onClick() {
		this.disabled || this.copy();
	}
	render() {
		let e = this.clip.copied, l = this.clip.failed, n = this.copiedLabel || this.i18n.t("copied"), r = this.failedLabel || this.i18n.t("copyFailed"), i = l ? "error" : e ? "check" : "copy", c = l ? "danger" : this.tone, s = l ? "failed" : e ? "copied" : "", o = a`<span class="sr-only" aria-live="polite">${l ? r : e ? n : ""}</span>`;
		return this.labelText ? a`<bk-button part="button" class=${s} variant=${this.variant ?? "outline"} tone=${c} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${i}></bk-icon>
          ${l ? r : e ? n : this.labelText}
        </bk-button>${o}` : a`<bk-button part="button" class=${s} variant=${this.variant ?? "ghost"} tone=${c} size=${this.size}
        icon=${i} label=${l ? r : e ? n : this.label || this.i18n.t("copy")} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${o}`;
	}
};
o("bk-button-copy", m);
export { m as BkButtonCopy };
