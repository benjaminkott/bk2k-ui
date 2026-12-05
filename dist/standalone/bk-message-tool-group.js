import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/i18n-CNsBRNPu.js";
import { r as a, t as o } from "./chunks/define-CzVPD4Zi.js";
import { i as s } from "./chunks/events-DQ4e9cPN.js";
import { t as c } from "./chunks/styles-DwSR-9a3.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-DssFsNuB.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./chunks/bk-surface-DkIhrWMt.js";
import "./bk-text.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/group-RW5fFMy-.js";
// dist/components/bk-message-tool-group.js
var l = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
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
	i18n = new i(this);
	observer = a(() => this.readSteps());
	constructor() {
		super(), this.label = "", this.open = !1, this.running = !1, this.failed = 0;
	}
	static styles = [c, r`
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
		e.stopPropagation(), this.open = e.newState === "open", s(this, this.open);
	}
	render() {
		let n = this.i18n.t("toolGroupFailed", { count: this.failed });
		return e`<bk-disclosure part="disclosure" label=${this.label} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="summary" slot="summary">${this.label}</slot>
      ${this.running ? e`<bk-spinner slot="end" variant="pulse" size="sm" label=${this.i18n.t("toolRunning")}></bk-spinner>` : t}
      ${this.failed ? e`<bk-text slot="end" part="failed" variant="inherit" tone="danger" title=${n}><bk-icon slot="start" name="error" label=${n}></bk-icon><span aria-hidden="true">${this.failed}</span></bk-text>` : t}
      <slot name="end" slot="end"></slot>
      <bk-surface part="steps" layer="raised" padding="2" radius="md" role="group" aria-label=${this.label}>
        <bk-stack><slot></slot></bk-stack>
      </bk-surface>
    </bk-disclosure>`;
	}
};
o("bk-message-tool-group", l);
export { l as BkMessageToolGroup };
