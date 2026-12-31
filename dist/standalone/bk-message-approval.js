import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { c, t as o } from "./chunks/i18n-CZhU98gG.js";
import { n as s } from "./chunks/events-CslF_ewR.js";
import { n as e } from "./chunks/slots-C2tjcZWf.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/block-pepxl00k.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/front-hand-4Uq8JwSh.js";
// dist/i18n/parts/en/components/bk-message-approval.js
c("en", "components/bk-message-approval", {
	approvalAllow: "Allow",
	approvalApproved: "You approved",
	approvalDenied: "You denied",
	approvalDeny: "Deny"
});
// dist/components/bk-message-approval.js
var r = class extends i {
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
	slots = new e(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.heading = "", this.tone = "attention", this.internals.role = "group";
	}
	decide(a) {
		return this.outcome || !s(this, "decide", { approved: a }, !0) ? !1 : (this.outcome = a ? "approved" : "denied", !0);
	}
	static styles = [l, u`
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
	willUpdate(a) {
		a.has("heading") && (this.internals.ariaLabel = this.heading || null);
	}
	onActionsClick(a) {
		let n = a.target.closest?.("[data-decision]");
		if (!n || n.disabled) return;
		let u = n.getAttribute("data-decision");
		(u === "allow" || u === "deny") && this.decide(u === "allow");
	}
	render() {
		let u = this.heading ? this.level ? a`<div class="heading" part="heading" role="heading" aria-level=${this.level}><bk-icon name="front-hand"></bk-icon>${this.heading}</div>` : a`<p class="heading" part="heading"><bk-icon name="front-hand"></bk-icon>${this.heading}</p>` : n, i = this.outcome === "approved";
		return a`<div class="base" part="base">
      ${u}
      <div class="detail" ?hidden=${!this.slots.has("")}><slot></slot></div>
      ${this.outcome ? a`<p class="outcome" part="outcome"><bk-icon name=${i ? "check-circle" : "block"}></bk-icon>${this.outcomeText || this.i18n.t(i ? "approvalApproved" : "approvalDenied")}</p>` : a`<div class="actions" part="actions" @click=${this.onActionsClick}><slot name="actions">
            <bk-button variant="solid" tone="accent" size="sm" data-decision="allow">${this.allowLabel || this.i18n.t("approvalAllow")}</bk-button>
            <bk-button size="sm" data-decision="deny">${this.denyLabel || this.i18n.t("approvalDeny")}</bk-button>
          </slot></div>`}
    </div>`;
	}
};
t("bk-message-approval", r);
export { r as BkMessageApproval };
