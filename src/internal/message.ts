import { css, html, nothing, type TemplateResult } from "lit";
import { emitLifecycle } from "./events.js";

/** Tone of a message (`<bk-alert>`, `<bk-toast>`): its icon and the icon colour. */
export type MessageTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

/** Default icon of each tone. */
export const TONE_ICONS: Record<MessageTone, string> = {
  neutral: "info", accent: "info", info: "info", success: "check-circle", warning: "warning", danger: "error", attention: "notifications",
};

/** The icon a message shows: `icon` (`none` = no icon), else the icon of the tone. */
export function messageIcon(tone: MessageTone, icon: string | undefined) {
  return icon === "none" ? null : (icon || TONE_ICONS[tone] || TONE_ICONS.neutral);
}

/**
 * Dismisses a message like its close button: fires `cancel` (cancelable; a host can keep it or
 * animate it out itself), then hides it and fires `close`. Both events do not bubble.
 */
export function dismissMessage(el: HTMLElement) {
  if (!emitLifecycle(el, "cancel", true)) return;
  el.hidden = true;
  emitLifecycle(el, "close");
}

/** The heading text: plain bold text, or a real heading when `level` (1-6) is set. */
export function messageHeading(heading: string, level: number | undefined) {
  if (!heading) return nothing;
  return level
    ? html`<div class="heading" part="heading" role="heading" aria-level=${level}>${heading}</div>`
    : html`<p class="heading" part="heading">${heading}</p>`;
}

export interface MessageParts {
  /** Icon name, or null for no icon. */
  icon: string | null;
  /** Rendered heading (see messageHeading); the `heading` slot replaces it. */
  heading: TemplateResult | typeof nothing;
  /** Text read before the content by screen readers only (for example "Warning"). */
  prefix?: string;
  /** Where the `actions` slot goes: `below` the message, or at the `end` of the row next to `close`. */
  actions: "below" | "end";
  /** The `actions` slot has content. */
  hasActions: boolean;
  /** The dismiss button, or nothing. */
  close: TemplateResult | typeof nothing;
  /** Extra classes of the box. */
  boxClass?: string;
}

/**
 * Icon, heading, message, actions and close button of a message (`<bk-alert>`, `<bk-toast>`).
 * Use with `messageStyles` (and `srOnly` for `prefix`).
 */
export function messageTemplate(p: MessageParts) {
  const actions = html`<slot name="actions"></slot>`;
  return html`<div class="box ${p.boxClass ?? ""}" part="base">
    <slot name="icon">${p.icon ? html`<bk-icon class="icon" part="icon" name=${p.icon}></bk-icon>` : nothing}</slot>
    <div class="content">
      ${p.prefix ? html`<span class="sr-only">${p.prefix}:</span>` : nothing}
      <slot name="heading">${p.heading}</slot>
      <div class="message" part="message"><slot></slot></div>
      ${p.actions === "below" ? html`<div class="actions" ?hidden=${!p.hasActions}>${actions}</div>` : nothing}
    </div>
    ${p.actions === "end"
      ? html`<div class="actions end" ?hidden=${!p.hasActions && p.close === nothing}>${actions}${p.close}</div>`
      : p.close}
  </div>`;
}

/**
 * Layout of messageTemplate. The component maps its tokens to private variables:
 *   --_msg-gap (between icon, content and close), --_msg-content-gap (between heading, message and
 *   actions below), --_msg-icon-color.
 * The tone sets --_tone-soft, --_tone-text and --_tone (solid) on the host.
 * The icon is centred on the first line of text.
 */
export const messageStyles = css`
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
