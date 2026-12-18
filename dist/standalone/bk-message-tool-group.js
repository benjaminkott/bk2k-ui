import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/slots-BV_uGfN5.js";
import "./chunks/state-Dlor7ZAx.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/arrow-right-BpHbedfW.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/host-vars-B8vg3QrR.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { c as i, l as a, t as o } from "./chunks/i18n-BrtEqEf8.js";
import { a as s, t as c } from "./chunks/define-CYsaBO-m.js";
import { i as l } from "./chunks/events-CslF_ewR.js";
import { t as u } from "./chunks/styles-QZza-cKi.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-qATM_Mhb.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/group-RW5fFMy-.js";
// dist/i18n/parts/load/components/bk-message-tool-group.js
a("en", "components/bk-message-tool-group", {
	toolGroupFailed: {
		one: "{count} step failed",
		other: "{count} steps failed"
	},
	toolRunning: "Running"
}), i("components/bk-message-tool-group", { de: () => import("./chunks/bk-message-tool-group-CGnAIogg.js") });
// dist/components/bk-message-tool-group.js
var d = class extends n {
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
	i18n = new o(this);
	observer = s(() => this.readSteps());
	constructor() {
		super(), this.label = "", this.open = !1, this.running = !1, this.failed = 0;
	}
	static styles = [u, r`
    :host { display: block; min-width: 0; }
    bk-disclosure { --bk-disclosure-content-gap: var(--bk-space-2); }
    /* The steps are dense rows: the surface around them is tighter than a compact surface. */
    [part="steps"] { --bk-surface-padding-sm: var(--bk-message-tool-group-padding, var(--bk-space-2)); }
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
		e.stopPropagation(), this.open = e.newState === "open", l(this, this.open);
	}
	render() {
		let n = this.i18n.t("toolGroupFailed", { count: this.failed });
		return e`<bk-disclosure part="disclosure" label=${this.label} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="summary" slot="summary">${this.label}</slot>
      ${this.running ? e`<bk-spinner slot="end" variant="pulse" size="sm" label=${this.i18n.t("toolRunning")}></bk-spinner>` : t}
      ${this.failed ? e`<bk-text slot="end" part="failed" variant="inherit" tone="danger" title=${n}><bk-icon slot="start" name="error" label=${n}></bk-icon><span aria-hidden="true">${this.failed}</span></bk-text>` : t}
      <slot name="end" slot="end"></slot>
      <bk-surface part="steps" layer="raised" padding="sm" radius="md" role="group" aria-label=${this.label}>
        <bk-stack><slot></slot></bk-stack>
      </bk-surface>
    </bk-disclosure>`;
	}
};
c("bk-message-tool-group", d);
export { d as BkMessageToolGroup };
