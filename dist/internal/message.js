import { css, html, nothing } from "lit";
import { emitLifecycle } from "./events.js";
import "../icons/set/check-circle.js";
import "../icons/set/error.js";
import "../icons/set/info.js";
import "../icons/set/notifications.js";
import "../icons/set/warning.js";
const TONE_ICONS = {
  neutral: "info",
  accent: "info",
  info: "info",
  success: "check-circle",
  warning: "warning",
  danger: "error",
  attention: "notifications"
};
function messageIcon(tone, icon) {
  return icon === "none" ? null : icon || TONE_ICONS[tone] || TONE_ICONS.neutral;
}
function dismissMessage(el) {
  if (!emitLifecycle(el, "cancel", true))
    return;
  el.hidden = true;
  emitLifecycle(el, "close");
}
function messageHeading(heading, level) {
  if (!heading)
    return nothing;
  return level ? html`<div class="heading" part="heading" role="heading" aria-level=${level}>${heading}</div>` : html`<p class="heading" part="heading">${heading}</p>`;
}
function messageTemplate(p) {
  return html`<div class="box ${p.boxClass ?? ""}" part="base">
    <slot name="icon">${p.icon ? html`<bk-icon class="icon" part="icon" name=${p.icon}></bk-icon>` : nothing}</slot>
    <div class="content ${p.actions}">
      <div class="text">
        ${p.prefix ? html`<span class="sr-only">${p.prefix}:</span>` : nothing}
        <slot name="heading">${p.heading}</slot>
        <div class="message" part="message"><slot></slot></div>
      </div>
      <div class="actions" ?hidden=${!p.hasActions}><slot name="actions"></slot></div>
    </div>
    ${p.close}
  </div>`;
}
const messageStyles = css`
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
export {
  TONE_ICONS,
  dismissMessage,
  messageHeading,
  messageIcon,
  messageStyles,
  messageTemplate
};
//# sourceMappingURL=message.js.map
