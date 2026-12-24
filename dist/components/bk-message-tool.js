import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/block.js";
import "../icons/set/check-circle.js";
import "../icons/set/error.js";
import "../icons/set/front-hand.js";
import "../icons/set/label.js";
import "../icons/set/schedule.js";
import "#bk/i18n/parts/en/components/bk-message-tool.js";
import "#bk/i18n/parts/de/components/bk-message-tool.js";
import "#bk/i18n/parts/load/components/bk-message-tool.js";
const ICONS = {
  pending: "schedule",
  running: "",
  waiting: "front-hand",
  done: "check-circle",
  error: "error",
  denied: "block"
};
const KEYS = {
  pending: "toolPending",
  running: "toolRunning",
  waiting: "toolWaiting",
  done: "toolDone",
  error: "toolError",
  denied: "toolDenied"
};
class BkMessageTool extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    name: {},
    state: { reflect: true, useDefault: true },
    open: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
    stateText: { attribute: "state-text" },
    inputLabel: { attribute: "input-label" },
    outputLabel: { attribute: "output-label" },
    framed: { type: Boolean, reflect: true },
    focusRing: { state: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  constructor() {
    super();
    this.name = "";
    this.state = "done";
    this.open = false;
    this.size = "md";
    this.framed = false;
    this.focusRing = false;
  }
  static styles = [base, css`
    :host {
      display: block; min-width: 0;
      --_bk-tool-icon: var(--bk-text-muted);
    }
    bk-disclosure {
      --bk-disclosure-fg: var(--bk-message-tool-fg, var(--bk-disclosure-fg, var(--bk-text-muted)));
      --bk-disclosure-padding-inline: var(--bk-message-tool-padding-inline, var(--bk-space-1));
      --bk-disclosure-padding-block: var(--bk-message-tool-padding-block, var(--bk-space-1));
      --bk-disclosure-radius: var(--bk-message-tool-radius, var(--bk-radius-sm));
      /* The icon and the content line up with the text around it; the hover reaches past it by the padding. */
      margin-inline: calc(-1 * var(--bk-message-tool-padding-inline, var(--bk-space-1)));
    }
    :host([state="running"]) { --_bk-tool-icon: var(--bk-accent-text); }
    :host(:is([state="done"], :not([state]))) { --_bk-tool-icon: var(--bk-message-tool-done-fg, var(--bk-success-text)); }
    :host([state="error"]) { --_bk-tool-icon: var(--bk-message-tool-error-fg, var(--bk-danger-text)); }
    :host([state="waiting"]) { --_bk-tool-icon: var(--bk-message-tool-waiting-fg, var(--bk-attention-text)); }
    :host([state="pending"]), :host([state="denied"]) { --_bk-tool-icon: var(--bk-message-tool-muted-fg, var(--bk-text-muted)); }
    .icon { color: var(--_bk-tool-icon); }
    /* The state and a detail after it (a duration) are set alike. */
    .status, slot[name="end"] { white-space: nowrap; font-size: var(--bk-text-xs); }
    :host([state="error"]) .status { color: var(--bk-message-tool-error-fg, var(--bk-danger-text)); }
    .body { display: grid; gap: var(--bk-message-tool-gap, var(--bk-space-2)); }
    /* A long line in the input or the result (a command, a list of steps) is cut or wraps there; it never widens the row. */
    .part { display: grid; gap: var(--bk-space-1); min-width: 0; grid-template-columns: minmax(0, 1fr); }
    .label {
      font-size: var(--bk-message-tool-label-size, var(--bk-text-xs)); color: var(--bk-message-tool-label-fg, var(--bk-text-muted));
      font-weight: var(--bk-weight-medium);
    }
    /* framed: one raised card; the line spans it, its hover and focus show on the card. */
    .frame { display: block; min-width: 0; }
    :host([framed]) .frame {
      background: var(--bk-layer-raised-bg); border: var(--bk-border-width) solid var(--bk-layer-raised-border);
      border-radius: var(--bk-radius-md); box-shadow: var(--bk-layer-raised-shadow);
      transition: border-color var(--bk-duration-fast);
    }
    :host([framed]) bk-disclosure {
      margin-inline: 0;
      --bk-disclosure-padding-inline: var(--bk-message-tool-padding-inline, var(--bk-space-3));
      --bk-disclosure-padding-block: var(--bk-message-tool-padding-block, var(--bk-space-2));
      --bk-disclosure-hover-bg: transparent; --bk-disclosure-focus-ring: none;
      --bk-disclosure-gap: var(--bk-space-2);
    }
    /* Inside the card the content starts on the line of the title, after the icon's column, and keeps
       --bk-space-3 from the line above, the border below and between input and result. */
    :host([framed]) .body {
      gap: var(--bk-message-tool-gap, var(--bk-space-3));
      padding-block: var(--bk-space-1);
      padding-inline-start: calc(var(--bk-disclosure-icon-size, var(--bk-icon-sm)) + var(--bk-space-2));
    }
    @media (hover: hover) { :host([framed]) .frame:hover { border-color: var(--bk-line-hover); } }
    :host([framed]) .frame.focus { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host([framed]) .part[part="output"] { padding-block-start: var(--bk-space-3); border-block-start: var(--bk-border-width) solid var(--bk-line); }
    /* An own icon dances while it runs, as the pulse would: lean, hop, land. */
    :host([state="running"]) slot[name="icon"]::slotted(*) {
      animation: bk-message-tool-dance 0.9s ease-in-out infinite; transform-origin: 50% 100%;
    }
    @keyframes bk-message-tool-dance {
      0%, 50%, 100% { transform: none; }
      12%, 62% { transform: scale(1.12, 0.86); }
      25% { transform: translateY(-4px) rotate(-22deg) scale(0.94, 1.08); }
      38% { transform: rotate(-8deg) scale(1.08, 0.9); }
      75% { transform: translateY(-4px) rotate(22deg) scale(0.94, 1.08); }
      88% { transform: rotate(8deg) scale(1.08, 0.9); }
    }
    @media (prefers-reduced-motion: reduce) { :host([state="running"]) slot[name="icon"]::slotted(*) { animation: none; } }
    @media (forced-colors: active) { .icon { color: CanvasText; } :host([framed]) .frame { border-color: CanvasText; } }
  `];
  willUpdate(changed) {
    if (changed.has("state") && this.state === "error")
      this.open = true;
    if (changed.has("state") && this.hasUpdated) {
      announce(`${this.name}: ${this.statusText}`, { assertive: this.state === "error" });
    }
  }
  get statusText() {
    return this.stateText || this.i18n.t(KEYS[this.state] ?? "toolDone");
  }
  // The ring around the frame follows the line's own :focus-visible, so a click shows none.
  onFocusIn(e) {
    const target = e.composedPath()[0];
    this.focusRing = target instanceof HTMLElement && target.matches('[part="button"]:focus-visible');
  }
  onFocusOut() {
    this.focusRing = false;
  }
  onToggle(e) {
    e.stopPropagation();
    this.open = e.newState === "open";
    emitToggle(this, this.open);
  }
  render() {
    const icon = ICONS[this.state] ?? ICONS.done;
    return html`<div class="frame ${this.framed && this.focusRing ? "focus" : ""}" @focusin=${this.onFocusIn} @focusout=${this.onFocusOut}><bk-disclosure part="disclosure" variant="row" size=${this.size} label=${this.name} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="icon" slot="start" class="icon">${this.state === "running" ? html`<bk-spinner class="icon" variant="pulse" size="sm"></bk-spinner>` : html`<bk-icon class="icon" name=${icon}></bk-icon>`}</slot>
      <slot name="summary" slot="summary">${this.name}</slot>
      <span slot="end" class="status" part="status" ?hidden=${this.state === "running" && this.slots.has("end")}>${this.statusText}</span>
      <slot name="end" slot="end"></slot>
      <div class="body">
        <div class="part" part="input" ?hidden=${!this.slots.has("input")}>
          <span class="label">${this.inputLabel || this.i18n.t("toolInput")}</span><slot name="input"></slot>
        </div>
        <div class="part" part="output" ?hidden=${!this.slots.has("output")}>
          <span class="label">${this.outputLabel || this.i18n.t("toolOutput")}</span><slot name="output"></slot>
        </div>
        <slot></slot>
      </div>
    </bk-disclosure></div>`;
  }
}
define("bk-message-tool", BkMessageTool);
export {
  BkMessageTool
};
//# sourceMappingURL=bk-message-tool.js.map
