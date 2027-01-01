import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-Dij-JSZL.js";
import { K as e, Q as i, Y as n, _ as r, c, ct as a, et as o, it as s, t, tt as l } from "./chunks/base-s3v2ML2a.js";
import { y as u } from "./chunks/state-C5jUTwtS.js";
import "./bk-disclosure.js";
import "./chunks/common-_JV9Pund.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/i18n/parts/en/components/bk-message-tool-group.js
c("en", "components/bk-message-tool-group", {
	toolGroupFailed: {
		one: "{count} step failed",
		other: "{count} steps failed"
	},
	toolRunning: "Running"
});
// dist/components/bk-message-tool-group.js
var d = class extends n {
	static shadowRootOptions = {
		...o.shadowRootOptions,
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
	i18n = new t(this);
	observer = i(() => this.readSteps());
	constructor() {
		super(), this.label = "", this.open = !1, this.running = !1, this.failed = 0;
	}
	static styles = [r, a`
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
		e.stopPropagation(), this.open = e.newState === "open", u(this, this.open);
	}
	render() {
		let e = this.i18n.t("toolGroupFailed", { count: this.failed });
		return s`<bk-disclosure part="disclosure" label=${this.label} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="summary" slot="summary">${this.label}</slot>
      ${this.running ? s`<bk-spinner slot="end" variant="pulse" size="sm" label=${this.i18n.t("toolRunning")}></bk-spinner>` : l}
      ${this.failed ? s`<bk-text slot="end" part="failed" variant="inherit" tone="danger" title=${e}><bk-icon slot="start" name="error" label=${e}></bk-icon><span aria-hidden="true">${this.failed}</span></bk-text>` : l}
      <slot name="end" slot="end"></slot>
      <bk-surface part="steps" layer="raised" padding="sm" radius="md" role="group" aria-label=${this.label}>
        <bk-stack><slot></slot></bk-stack>
      </bk-surface>
    </bk-disclosure>`;
	}
};
e("bk-message-tool-group", d);
export { d as BkMessageToolGroup };
