import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { c as i, l as a, t as o } from "./chunks/i18n-C25ICsGB.js";
import { t as s } from "./chunks/define-CbD8c8_C.js";
import { n as c } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/slots-DualW99_.js";
import { t as u } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-button.js";
import "./chunks/bk-icon-zb0NIjWy.js";
import "./chunks/block-BnkC6tdx.js";
import "./chunks/check-circle-DYcaKS5n.js";
import "./chunks/front-hand-DK5FZLl4.js";
// dist/i18n/parts/load/components/bk-message-approval.js
a("en", "components/bk-message-approval", {
	approvalAllow: "Allow",
	approvalApproved: "You approved",
	approvalDenied: "You denied",
	approvalDeny: "Deny"
}), i("components/bk-message-approval", { de: () => import("./chunks/bk-message-approval-S_cNbIGt.js") });
// dist/components/bk-message-approval.js
var d = class extends n {
	static properties = {
		heading: {},
		level: { type: Number },
		tone: {
			reflect: !0,
			useDefault: !0
		},
		outcome: { reflect: !0 },
		outcomeText: { attribute: "outcome-text" },
		allowLabel: { attribute: "allow-label" },
		denyLabel: { attribute: "deny-label" }
	};
	i18n = new o(this);
	slots = new l(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.heading = "", this.tone = "attention", this.internals.role = "group";
	}
	decide(e) {
		return this.outcome || !c(this, "decide", { approved: e }, !0) ? !1 : (this.outcome = e ? "approved" : "denied", !0);
	}
	static styles = [u, r`
    :host {
      display: block; min-width: 0;
      --_bk-appr-soft: var(--bk-attention-soft); --_bk-appr-solid: var(--bk-attention-solid); --_bk-appr-text: var(--bk-attention-text);
    }
    :host([tone="warning"]) { --_bk-appr-soft: var(--bk-warning-soft); --_bk-appr-solid: var(--bk-warning-solid); --_bk-appr-text: var(--bk-warning-text); }
    :host([tone="danger"]) { --_bk-appr-soft: var(--bk-danger-soft); --_bk-appr-solid: var(--bk-danger-solid); --_bk-appr-text: var(--bk-danger-text); }
    :host([tone="info"]) { --_bk-appr-soft: var(--bk-info-soft); --_bk-appr-solid: var(--bk-info-solid); --_bk-appr-text: var(--bk-info-text); }
    :host([tone="neutral"]) { --_bk-appr-soft: var(--bk-layer-sunken-bg); --_bk-appr-solid: var(--bk-line-strong); --_bk-appr-text: var(--bk-text-muted); }
    /* Decided: the request steps back, the tone stays in the border only. */
    :host([outcome]) { --_bk-appr-soft: transparent; --_bk-appr-solid: var(--bk-line); }
    .base {
      display: grid; gap: var(--bk-message-approval-gap, var(--bk-space-2)); grid-template-columns: minmax(0, 1fr);
      padding: var(--bk-message-approval-padding, var(--bk-space-3));
      background: var(--bk-message-approval-bg, var(--_bk-appr-soft));
      border: var(--bk-border-width) solid var(--bk-message-approval-border, var(--_bk-appr-solid));
      border-radius: var(--bk-message-approval-radius, var(--bk-radius-container, var(--bk-radius-md)));
    }
    .heading { display: flex; align-items: center; gap: var(--bk-space-1-5); margin: 0; font-size: inherit; font-weight: var(--bk-weight-semibold); line-height: var(--bk-line-height-heading); }
    .heading bk-icon { flex: none; --bk-icon-size: var(--bk-icon-md); color: var(--_bk-appr-text); }
    .detail { min-width: 0; }
    .detail[hidden] { display: none; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    .outcome { margin: 0; display: flex; align-items: center; gap: var(--bk-space-1); font-size: var(--bk-type-small); color: var(--bk-message-approval-outcome-fg, var(--bk-text-muted)); }
    .outcome bk-icon { --bk-icon-size: var(--bk-icon-sm); }
    @media (forced-colors: active) { .base { border-color: CanvasText; } }
  `];
	willUpdate(e) {
		e.has("heading") && (this.internals.ariaLabel = this.heading || null);
	}
	onActionsClick(e) {
		let t = e.target.closest?.("[data-decision]");
		if (!t || t.disabled) return;
		let n = t.getAttribute("data-decision");
		(n === "allow" || n === "deny") && this.decide(n === "allow");
	}
	render() {
		let n = this.heading ? this.level ? e`<div class="heading" part="heading" role="heading" aria-level=${this.level}><bk-icon name="front-hand"></bk-icon>${this.heading}</div>` : e`<p class="heading" part="heading"><bk-icon name="front-hand"></bk-icon>${this.heading}</p>` : t, r = this.outcome === "approved";
		return e`<div class="base" part="base">
      ${n}
      <div class="detail" ?hidden=${!this.slots.has("")}><slot></slot></div>
      ${this.outcome ? e`<p class="outcome" part="outcome"><bk-icon name=${r ? "check-circle" : "block"}></bk-icon>${this.outcomeText || this.i18n.t(r ? "approvalApproved" : "approvalDenied")}</p>` : e`<div class="actions" part="actions" @click=${this.onActionsClick}><slot name="actions">
            <bk-button variant="solid" tone="accent" size="sm" data-decision="allow">${this.allowLabel || this.i18n.t("approvalAllow")}</bk-button>
            <bk-button size="sm" data-decision="deny">${this.denyLabel || this.i18n.t("approvalDeny")}</bk-button>
          </slot></div>`}
    </div>`;
	}
};
s("bk-message-approval", d);
export { d as BkMessageApproval };
