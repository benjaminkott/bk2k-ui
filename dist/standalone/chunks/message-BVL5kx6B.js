import "./rolldown-runtime-BMBA7GOT.js";
import "./registry-CABGb7ur.js";
import { a as e, n as t, u as n } from "./lit-DhzMfPbw.js";
import { r } from "./events-CslF_ewR.js";
import "./check-circle-k0QIGYbC.js";
import "./error-VFmU_dyR.js";
import "./info-Cb2yzy2W.js";
import "./notifications-CDYCfPBF.js";
import "./warning-Bdzw586k.js";
// dist/internal/message.js
var i = {
	neutral: "info",
	accent: "info",
	info: "info",
	success: "check-circle",
	warning: "warning",
	danger: "error",
	attention: "notifications"
};
function a(e, t) {
	return t === "none" ? null : t || i[e] || i.neutral;
}
function o(e) {
	r(e, "cancel", !0) && (e.hidden = !0, r(e, "close"));
}
function s(n, r) {
	return n ? r ? e`<div class="heading" part="heading" role="heading" aria-level=${r}>${n}</div>` : e`<p class="heading" part="heading">${n}</p>` : t;
}
function c(n) {
	let r = e`<slot name="actions"></slot>`;
	return e`<div class="box ${n.boxClass ?? ""}" part="base">
    <slot name="icon">${n.icon ? e`<bk-icon class="icon" part="icon" name=${n.icon}></bk-icon>` : t}</slot>
    <div class="content">
      <div class="text">
        ${n.prefix ? e`<span class="sr-only">${n.prefix}:</span>` : t}
        <slot name="heading">${n.heading}</slot>
        <div class="message" part="message"><slot></slot></div>
      </div>
      ${n.actions === "below" ? e`<div class="actions" ?hidden=${!n.hasActions}>${r}</div>` : t}
    </div>
    ${n.actions === "end" ? e`<div class="actions end" ?hidden=${!n.hasActions && n.close === t}>${r}${n.close}</div>` : n.close}
  </div>`;
}
var l = n`
  :host {
    --_bk-message-tone-soft: var(--bk-info-soft); --_bk-message-tone-text: var(--bk-info-text);
  }
  :host([tone="accent"]) { --_bk-message-tone-soft: var(--bk-accent-soft); --_bk-message-tone-text: var(--bk-accent-text); }
  :host([tone="neutral"]) { --_bk-message-tone-soft: var(--bk-surface-2); --_bk-message-tone-text: var(--bk-text-muted); }
  :host([tone="success"]) { --_bk-message-tone-soft: var(--bk-success-soft); --_bk-message-tone-text: var(--bk-success-text); }
  :host([tone="warning"]) { --_bk-message-tone-soft: var(--bk-warning-soft); --_bk-message-tone-text: var(--bk-warning-text); }
  :host([tone="danger"]) { --_bk-message-tone-soft: var(--bk-danger-soft); --_bk-message-tone-text: var(--bk-danger-text); }
  :host([tone="attention"]) { --_bk-message-tone-soft: var(--bk-attention-soft); --_bk-message-tone-text: var(--bk-attention-text); }
  .box { display: flex; align-items: flex-start; gap: var(--_bk-msg-gap); }
  .icon, ::slotted([slot="icon"]) {
    flex: none; --bk-icon-size: var(--bk-icon-md);
    margin-block-start: calc((1lh - var(--bk-icon-md)) / 2); color: var(--_bk-msg-icon-color, var(--_bk-message-tone-text));
  }
  /* With a heading the first line is the heading's: the icon centres on its line height. */
  .box:has(.heading) .icon { margin-block-start: round(calc((var(--bk-line-height-heading) - var(--bk-icon-md)) / 2), 1px); }
  .content { flex: 1; min-width: 0; }
  /* minmax(0, …): content that cannot wrap (a code block) scrolls in the column and does not make it wider. */
  .text { min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--_bk-msg-content-gap); }
  .heading, ::slotted([slot="heading"]) { margin: 0; font-size: inherit; font-weight: var(--bk-weight-semibold); line-height: var(--bk-line-height-heading); }
  .message { overflow-wrap: anywhere; }
  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
`;
export { c as a, l as i, s as n, a as r, o as t };
