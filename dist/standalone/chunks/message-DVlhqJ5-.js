import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { ct as e, it as t, tt as n } from "./base-BmP-RTiA.js";
import { v as r } from "./state-C5jUTwtS.js";
import "./icons-shared-CPoecUeC.js";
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
function s(e, r) {
	return e ? r ? t`<div class="heading" part="heading" role="heading" aria-level=${r}>${e}</div>` : t`<p class="heading" part="heading">${e}</p>` : n;
}
function c(e) {
	return t`<div class="box ${e.boxClass ?? ""}" part="base">
    <slot name="icon">${e.icon ? t`<bk-icon class="icon" part="icon" name=${e.icon}></bk-icon>` : n}</slot>
    <div class="content ${e.actions}">
      <div class="text">
        ${e.prefix ? t`<span class="sr-only">${e.prefix}:</span>` : n}
        <slot name="heading">${e.heading}</slot>
        <div class="message" part="message"><slot></slot></div>
      </div>
      <div class="actions" ?hidden=${!e.hasActions}><slot name="actions"></slot></div>
    </div>
    ${e.close}
  </div>`;
}
var l = e`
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
  /* A status dot is smaller than an icon: its middle is on the middle of the first line. */
  ::slotted(bk-status-dot[slot="icon"]) { margin-block-start: round(calc((1lh - var(--bk-status-dot-size, var(--bk-space-2))) / 2), 1px); }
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
