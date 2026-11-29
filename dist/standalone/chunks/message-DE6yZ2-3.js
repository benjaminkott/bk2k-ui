import { p as e, s as t, u as n } from "./define-DLAUWXzs.js";
import { r } from "./events-DQ4e9cPN.js";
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
	return e ? r ? n`<div class="heading" part="heading" role="heading" aria-level=${r}>${e}</div>` : n`<p class="heading" part="heading">${e}</p>` : t;
}
function c(e) {
	let r = n`<slot name="actions"></slot>`;
	return n`<div class="box ${e.boxClass ?? ""}" part="base">
    <slot name="icon">${e.icon ? n`<bk-icon class="icon" part="icon" name=${e.icon}></bk-icon>` : t}</slot>
    <div class="content">
      ${e.prefix ? n`<span class="sr-only">${e.prefix}:</span>` : t}
      <slot name="heading">${e.heading}</slot>
      <div class="message" part="message"><slot></slot></div>
      ${e.actions === "below" ? n`<div class="actions" ?hidden=${!e.hasActions}>${r}</div>` : t}
    </div>
    ${e.actions === "end" ? n`<div class="actions end" ?hidden=${!e.hasActions && e.close === t}>${r}${e.close}</div>` : e.close}
  </div>`;
}
var l = e`
  :host {
    --_tone-soft: var(--bk-info-soft); --_tone-text: var(--bk-info-text); --_tone: var(--bk-info-solid);
  }
  :host([tone="accent"]) { --_tone-soft: var(--bk-accent-soft); --_tone-text: var(--bk-accent-text); --_tone: var(--bk-accent-solid); }
  :host([tone="neutral"]) { --_tone-soft: var(--bk-surface-2); --_tone-text: var(--bk-text-muted); --_tone: var(--bk-line-mid); }
  :host([tone="success"]) { --_tone-soft: var(--bk-success-soft); --_tone-text: var(--bk-success-text); --_tone: var(--bk-success-solid); }
  :host([tone="warning"]) { --_tone-soft: var(--bk-warning-soft); --_tone-text: var(--bk-warning-text); --_tone: var(--bk-warning-solid); }
  :host([tone="danger"]) { --_tone-soft: var(--bk-danger-soft); --_tone-text: var(--bk-danger-text); --_tone: var(--bk-danger-solid); }
  :host([tone="attention"]) { --_tone-soft: var(--bk-attention-soft); --_tone-text: var(--bk-attention-text); --_tone: var(--bk-attention-solid); }
  .box { display: flex; align-items: flex-start; gap: var(--_msg-gap); }
  .icon, ::slotted([slot="icon"]) {
    flex: none; --bk-icon-size: var(--bk-icon-md);
    margin-block-start: calc((1lh - var(--bk-icon-md)) / 2); color: var(--_msg-icon-color, var(--_tone-text));
  }
  /* With a heading the first line is the heading's: the icon centres on its line height. */
  .box:has(.heading) .icon { margin-block-start: calc((1em * var(--bk-leading-heading) - var(--bk-icon-md)) / 2); }
  .content { flex: 1; min-width: 0; display: grid; gap: var(--_msg-content-gap); }
  .heading, ::slotted([slot="heading"]) { margin: 0; font-size: inherit; font-weight: var(--bk-weight-semibold); line-height: var(--bk-leading-heading); }
  .message { overflow-wrap: anywhere; }
  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
`;
export { c as a, l as i, s as n, a as r, o as t };
