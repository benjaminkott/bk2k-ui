import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/state-C-udOcvX.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/arrow-right-D7mIa3R6.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/host-vars-DdccxEVF.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, s, t as o } from "./chunks/define-DhPnT8na.js";
import { c, t as e } from "./chunks/i18n-CZhU98gG.js";
import { i as l } from "./chunks/events-CslF_ewR.js";
import { t as r } from "./chunks/styles-BzahBZEO.js";
import "./bk-disclosure.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/group-Bid22iXi.js";
// dist/i18n/parts/en/components/bk-message-tool-group.js
c("en", "components/bk-message-tool-group", {
	toolGroupFailed: {
		one: "{count} step failed",
		other: "{count} steps failed"
	},
	toolRunning: "Running"
});
// dist/components/bk-message-tool-group.js
var d = class extends i {
	static shadowRootOptions = {
		...t.shadowRootOptions,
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
	i18n = new e(this);
	observer = s(() => this.readSteps());
	constructor() {
		super(), this.label = "", this.open = !1, this.running = !1, this.failed = 0;
	}
	static styles = [r, u`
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
		let a = [...this.children];
		this.running = a.some((a) => a.getAttribute("state") === "running"), this.failed = a.filter((a) => a.getAttribute("state") === "error").length;
	}
	onToggle(a) {
		a.stopPropagation(), this.open = a.newState === "open", l(this, this.open);
	}
	render() {
		let t = this.i18n.t("toolGroupFailed", { count: this.failed });
		return a`<bk-disclosure part="disclosure" label=${this.label} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="summary" slot="summary">${this.label}</slot>
      ${this.running ? a`<bk-spinner slot="end" variant="pulse" size="sm" label=${this.i18n.t("toolRunning")}></bk-spinner>` : n}
      ${this.failed ? a`<bk-text slot="end" part="failed" variant="inherit" tone="danger" title=${t}><bk-icon slot="start" name="error" label=${t}></bk-icon><span aria-hidden="true">${this.failed}</span></bk-text>` : n}
      <slot name="end" slot="end"></slot>
      <bk-surface part="steps" layer="raised" padding="sm" radius="md" role="group" aria-label=${this.label}>
        <bk-stack><slot></slot></bk-stack>
      </bk-surface>
    </bk-disclosure>`;
	}
};
o("bk-message-tool-group", d);
export { d as BkMessageToolGroup };
