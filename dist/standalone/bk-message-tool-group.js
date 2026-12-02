import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/i18n-CzvfUhTl.js";
import { i as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/styles-D8KtnTo9.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-sjDnBMdf.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./chunks/bk-surface-DEZHsDAC.js";
import "./bk-text.js";
// dist/components/bk-message-tool-group.js
var c = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		label: {},
		open: {
			type: Boolean,
			reflect: !0
		},
		running: { state: !0 },
		failed: { state: !0 }
	};
	i18n = new a(this);
	observer = new MutationObserver(() => this.readSteps());
	constructor() {
		super(), this.label = "", this.open = !1, this.running = !1, this.failed = 0;
	}
	static styles = [s, t`
    :host { display: block; min-width: 0; }
    bk-disclosure { --bk-disclosure-content-gap: var(--bk-space-2); }
    /* The pulse and the failed count stay whole: a long text in the end slot gives way instead. */
    bk-spinner, [part="failed"] { flex: none; white-space: nowrap; }
  `];
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["state"]
		}), this.readSteps();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	readSteps() {
		let e = [...this.children];
		this.running = e.some((e) => e.getAttribute("state") === "running"), this.failed = e.filter((e) => e.getAttribute("state") === "error").length;
	}
	onToggle(e) {
		e.stopPropagation(), this.open = e.newState === "open", o(this, this.open);
	}
	render() {
		let e = this.i18n.t("toolGroupFailed", { count: this.failed });
		return i`<bk-disclosure part="disclosure" label=${this.label} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="summary" slot="summary">${this.label}</slot>
      ${this.running ? i`<bk-spinner slot="end" variant="pulse" size="sm" label=${this.i18n.t("toolRunning")}></bk-spinner>` : n}
      ${this.failed ? i`<bk-text slot="end" part="failed" variant="inherit" tone="danger" title=${e}><bk-icon slot="start" name="error" label=${e}></bk-icon><span aria-hidden="true">${this.failed}</span></bk-text>` : n}
      <slot name="end" slot="end"></slot>
      <bk-surface part="steps" layer="raised" padding="2" radius="md" role="group" aria-label=${this.label}>
        <bk-stack><slot></slot></bk-stack>
      </bk-surface>
    </bk-disclosure>`;
	}
};
r("bk-message-tool-group", c);
export { c as BkMessageToolGroup };
