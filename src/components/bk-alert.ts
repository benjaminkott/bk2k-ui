import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { mutationObserver } from "../internal/server.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { dismissMessage, messageHeading, messageIcon, messageStyles, messageTemplate, type MessageTone } from "../internal/message.js";
import { SlotController } from "../internal/slots.js";
import { StateController } from "../internal/state.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-button.js";
import { ownText } from "../internal/own-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-alert.js";
import "#bk/i18n/parts/de/components/bk-alert.js";
import "#bk/i18n/parts/load/components/bk-alert.js";
// end of texts

export type AlertTone = MessageTone;
const TONE_KEYS = { neutral: "alertInfo", accent: "alertInfo", info: "alertInfo", success: "alertSuccess", warning: "alertWarning", danger: "alertDanger", attention: "alertAttention" } as const;

/**
 * An inline message about the page or a section: maintenance notices, quota warnings, errors that need action.
 * For the results of a user action use `toast()`. For decisions use `<bk-dialog>`.
 *
 * Static by default (a screen reader reads it in document order). Set `live` when the app inserts or changes the alert at runtime and the alert needs an announcement.
 * A live alert has no live role, because a screen reader often does not read a role that appears together with its content.
 * Instead, the alert sends its text (tone, heading, message) once to the shared live region (`announce()`) when it connects and when its text changes.
 * That region also works while a modal dialog is open.
 *
 * `variant="soft"` tints the whole box in the tone (background and border). Use it for a message that must stand out from the content around it (an error in a conversation).
 * The default box is the raised layer; there the tone shows in the icon.
 *
 * A status row (the connection to a device, a sync) is a soft alert with a `<bk-status-dot>` in the `icon` slot, one line of
 * text and one small button in `actions`. With `live` a screen reader hears each new state.
 *
 * ```html
 * <bk-alert variant="soft" tone="warning" live>
 *   <bk-status-dot slot="icon" tone="warning"></bk-status-dot>No printer connected
 *   <bk-button slot="actions" size="sm">Connect</bk-button>
 * </bk-alert>
 * ```
 *
 * `variant="inline"` draws no box: the icon and the text show in the tone, in the line of the content.
 * It is the short status next to a button after an action ("Saved.", "Cannot save."). Add `live` when the app sets the text at runtime: the alert then announces it.
 * For a result that must not move the layout, use `toast()`.
 *
 * `banner` makes a strip across the page without corners and side borders: an announcement in the `banner`
 * slot of `<bk-shell-app>`, above the header. With `dismissible` and `persist-key` a dismissed announcement
 * stays hidden on the next pages and visits. Use a new key for a new announcement.
 *
 * The heading is plain bold text by default, because most alerts are in content whose outline they must not change.
 * Set `level` (1-6) to expose it as a heading of that level.
 *
 * `autofocus` (the native attribute) is for a message that follows a redirect ("Saved" at the top of the new page), because a live region does not announce on a page load.
 * The alert takes focus once when it first renders, becomes a named region (the name is the heading) and scrolls into view.
 * Keyboard and screen reader users start at the message. It has no tab stop: the focus ends on the next click or Tab.
 *
 * i18n keys: dismiss, alertInfo, alertSuccess, alertWarning, alertDanger (screen-reader prefix).
 *
 * @tag bk-alert
 * @slot - Message.
 * @slot heading - Rich heading instead of `heading`.
 * @slot icon - Custom icon, or a `<bk-status-dot>`: it is in the middle of the first line.
 * @slot actions - Buttons or links.
 * @csspart base - The box.
 * @csspart icon - The icon.
 * @csspart heading - The heading.
 * @csspart message - The message.
 * @csspart close - The dismiss button.
 * @cssprop --bk-alert-radius - Corner radius (default --bk-radius-lg; banner: 0).
 * @cssprop --bk-alert-padding - Inner padding (default --bk-space-3 --bk-space-4; inline: 0).
 * @cssprop --bk-alert-gap - Gap between icon, content and close button (default --bk-space-3; inline: --bk-space-1-5).
 * @cssprop --bk-alert-content-gap - Gap between heading, message and actions (default --bk-space-1).
 * @cssprop --bk-alert-bg - Background (default --bk-layer-raised-bg; the tone shows in the icon; soft: --bk-{tone}-soft; inline: none).
 * @cssprop --bk-alert-border - Border colour (default --bk-layer-border; soft: the tone's text colour at 30%).
 * @cssprop --bk-alert-fg - Text colour (default --bk-text; inline: --bk-{tone}-text).
 * @cssprop --bk-alert-icon-color - Icon colour (default --bk-{tone}-text).
 * @fires {Event} close - After the alert is dismissed (the element hides itself). Does not bubble. The `cancel` event, which fires first, is cancelable.
 * @fires {Event} cancel - Before the alert is dismissed. Cancel it to keep the alert. Does not bubble.
 * @a11y Static content by default. A `live` alert sends its text to the shared live region when it connects and when its text changes. An alert with `autofocus` takes the focus once and is a `region` with the heading as its name. `heading` is a heading of `level`. The close button has a name.
 */
export class BkAlert extends BkElement {
  static properties = {
    tone: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    heading: {},
    level: { type: Number },
    icon: {},
    dismissible: { type: Boolean, reflect: true },
    banner: { type: Boolean, reflect: true },
    live: { type: Boolean, reflect: true },
    dismissLabel: { attribute: "dismiss-label" },
    persistKey: { attribute: "persist-key" },
  };

  /** `info` (default), `success`, `warning`, `danger`, `attention`, `neutral`, `accent`. */
  declare tone: AlertTone;
  /** `plain` (default): the raised layer, the tone in the icon. `soft`: the box tinted in the tone. `inline`: no box, the icon and the text in the tone. */
  declare variant: "plain" | "soft" | "inline";
  /** Heading text; use the `heading` slot for rich markup. */
  declare heading: string;
  /** Exposes `heading` as a heading of this level (1-6). Unset (default): plain bold text. */
  declare level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** Icon name; `none` hides the icon. Default per tone. */
  declare icon: string | undefined;
  /** Shows a close button. */
  declare dismissible: boolean;
  /** Full-width strip without radius and side borders (top of the page or a card). */
  declare banner: boolean;
  /** Announces the text when the app inserts or changes the alert at runtime. */
  declare live: boolean;
  /** Accessible name of the close button (default: i18n `dismiss`). */
  declare dismissLabel: string;
  /** Saves a dismissal in the app state (entry `alert:<key>`): the alert stays hidden on the next pages and visits. */
  declare persistKey: string | undefined;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();
  private slots = new SlotController(this);
  private dismissed = new StateController<boolean>(this, () => this.persistKey && `alert:${this.persistKey}`, {
    onChange: (v) => { if (v) this.hidden = true; },
  });

  constructor() {
    super();
    this.tone = "info";
    this.variant = "plain";
    this.heading = "";
    this.dismissible = false;
    this.banner = false;
    this.live = false;
    this.dismissLabel = "";
  }

  static styles = [base, srOnly, messageStyles, css`
    :host {
      display: block;
      --_bk-msg-gap: var(--bk-alert-gap, var(--bk-space-3));
      --_bk-msg-content-gap: var(--bk-alert-content-gap, var(--bk-space-1));
      --_bk-msg-icon-color: var(--bk-alert-icon-color, var(--_bk-message-tone-text));
    }
    .box {
      padding: var(--bk-alert-padding, var(--bk-space-3) var(--bk-space-4));
      background: var(--bk-alert-bg, var(--bk-layer-raised-bg)); color: var(--bk-alert-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-alert-border, var(--bk-layer-border));
      border-radius: var(--bk-alert-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    :host([variant="soft"]) .box {
      background: var(--bk-alert-bg, var(--_bk-message-tone-soft));
      border-color: var(--bk-alert-border, color-mix(in oklab, var(--_bk-message-tone-text) 30%, transparent));
    }
    /* A status in the line: no box, the text in the tone. The tokens of the box still apply. */
    :host([variant="inline"]) { display: inline-block; vertical-align: top; --_bk-msg-gap: var(--bk-alert-gap, var(--bk-space-1-5)); }
    :host([variant="inline"]) .box {
      padding: var(--bk-alert-padding, 0); background: var(--bk-alert-bg, none); border: 0; border-radius: 0;
      color: var(--bk-alert-fg, var(--_bk-message-tone-text));
    }
    :host([banner]) .box { border-radius: var(--bk-alert-radius, 0); border-inline: 0; }
    :host(:focus) { outline: none; }
    :host(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The actions are at the end of the text while both fit on one line, else below it. A small button there is centred on
       the first line and does not make the box higher: it is taller than the line by --_bk-alert-rise on each side. */
    .content {
      --_bk-alert-rise: max(0px, calc((var(--bk-control-sm) - 1lh) / 2));
      display: flex; flex-wrap: wrap; align-items: flex-start; column-gap: var(--bk-space-4);
      row-gap: calc(var(--_bk-msg-content-gap) + var(--bk-space-1) + var(--_bk-alert-rise));
    }
    .text { flex: 1 1 auto; }
    .actions { margin-block: calc(-1 * var(--_bk-alert-rise)); }
    .close { margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-1)) 0; }
    @media (forced-colors: active) { :host(:not([variant="inline"])) .box { border: var(--bk-border-width) solid CanvasText; } }
  `];

  private mutations?: MutationObserver;
  private announceTimer = 0;
  private lastText = "";

  connectedCallback() {
    super.connectedCallback();
    this.mutations = mutationObserver(() => this.queueAnnounce());
    this.mutations.observe(this, { childList: true, characterData: true, subtree: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.mutations?.disconnect();
    clearTimeout(this.announceTimer);
  }

  /** One announcement for a burst of changes (the text of a message often changes in several steps). */
  private queueAnnounce() {
    if (!this.live) return;
    clearTimeout(this.announceTimer);
    this.announceTimer = window.setTimeout(() => {
      const body = (this.querySelector("[slot=heading]")?.textContent ?? "") + " " + ownText(this, " ");
      const parts = [this.heading, body.replace(/\s+/g, " ").trim()].filter(Boolean);
      // An empty alert (a status that the app fills later) says nothing.
      const text = parts.length ? [this.i18n.t(TONE_KEYS[this.tone]), ...parts].join(": ") : "";
      if (!text) this.lastText = "";
      if (text === this.lastText) return;
      this.lastText = text;
      announce(text, { assertive: this.tone === "danger", source: this });
    }, 100);
  }

  protected firstUpdated() {
    // structure-ok: one alert takes the focus, once.
    if (this.autofocus) this.takeFocus();
  }

  /** Focus once: a named region with a temporary tab index; both go when the focus leaves. */
  private takeFocus() {
    if (this.hasAttribute("tabindex")) return;
    const heading = this.heading || this.querySelector("[slot=heading]")?.textContent?.replace(/\s+/g, " ").trim();
    this.internals.role = "region";
    this.internals.ariaLabel = heading || this.i18n.t(TONE_KEYS[this.tone]);
    this.setAttribute("tabindex", "-1");
    this.addEventListener("blur", () => {
      this.removeAttribute("tabindex");
      this.internals.role = null;
      this.internals.ariaLabel = null;
    }, { once: true });
    this.focus({ preventScroll: true });
    this.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // A dismissal that the app state keeps: the alert stays hidden.
    if (changed.has("persistKey") && this.dismissed.value) this.hidden = true;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.live && (changed.has("live") || changed.has("heading") || changed.has("tone"))) this.queueAnnounce();
  }

  /** Dismisses the alert like the close button: fires `cancel` (cancelable), then hides the alert and fires `close`. */
  dismiss() {
    dismissMessage(this);
    if (this.hidden && this.persistKey) this.dismissed.set(true);
  }

  render() {
    return messageTemplate({
      icon: messageIcon(this.tone, this.icon),
      heading: messageHeading(this.heading, this.level),
      prefix: this.i18n.t(TONE_KEYS[this.tone]),
      actions: "below",
      hasActions: this.slots.has("actions"),
      close: this.dismissible ? html`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : nothing,
    });
  }
}

define("bk-alert", BkAlert);

declare global {
  interface HTMLElementTagNameMap { "bk-alert": BkAlert; }
}
