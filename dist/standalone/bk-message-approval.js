import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, W as s, Y as n, _ as r, c, ct as a, it as o, t, tt as i } from "./chunks/base-BmP-RTiA.js";
import { _ as l } from "./chunks/state-C5jUTwtS.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/icons-shared-CPoecUeC.js";
// dist/i18n/parts/en/components/bk-message-approval.js
c("en", "components/bk-message-approval", {
	approvalAllow: "Allow",
	approvalApproved: "You approved",
	approvalDenied: "You denied",
	approvalDeny: "Deny"
});
// dist/components/bk-message-approval.js
var u = class extends n {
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
	i18n = new t(this);
	slots = new s(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.heading = "", this.tone = "attention", this.internals.role = "group";
	}
	decide(e) {
		return this.outcome || !l(this, "decide", { approved: e }, !0) ? !1 : (this.outcome = e ? "approved" : "denied", !0);
	}
	static styles = [r, a`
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
		let s = e.target.closest?.("[data-decision]");
		if (!s || s.disabled) return;
		let n = s.getAttribute("data-decision");
		(n === "allow" || n === "deny") && this.decide(n === "allow");
	}
	render() {
		let e = this.heading ? this.level ? o`<div class="heading" part="heading" role="heading" aria-level=${this.level}><bk-icon name="front-hand"></bk-icon>${this.heading}</div>` : o`<p class="heading" part="heading"><bk-icon name="front-hand"></bk-icon>${this.heading}</p>` : i, s = this.outcome === "approved";
		return o`<div class="base" part="base">
      ${e}
      <div class="detail" ?hidden=${!this.slots.has("")}><slot></slot></div>
      ${this.outcome ? o`<p class="outcome" part="outcome"><bk-icon name=${s ? "check-circle" : "block"}></bk-icon>${this.outcomeText || this.i18n.t(s ? "approvalApproved" : "approvalDenied")}</p>` : o`<div class="actions" part="actions" @click=${this.onActionsClick}><slot name="actions">
            <bk-button variant="solid" tone="accent" size="sm" data-decision="allow">${this.allowLabel || this.i18n.t("approvalAllow")}</bk-button>
            <bk-button size="sm" data-decision="deny">${this.denyLabel || this.i18n.t("approvalDeny")}</bk-button>
          </slot></div>`}
    </div>`;
	}
};
e("bk-message-approval", u);
export { u as BkMessageApproval };
