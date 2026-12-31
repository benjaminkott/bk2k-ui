import { LitElement, css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-spinner.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/block.js";
import "../icons/set/check-circle.js";
import "../icons/set/error.js";
import "../icons/set/front-hand.js";
import "../icons/set/label.js";
import "../icons/set/schedule.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-tool.js";
import "#bk/i18n/parts/de/components/bk-message-tool.js";
import "#bk/i18n/parts/load/components/bk-message-tool.js";
// end of texts

export type MessageToolState = "pending" | "running" | "waiting" | "done" | "error" | "denied";

const ICONS: Record<MessageToolState, string> = {
  pending: "schedule", running: "", waiting: "front-hand", done: "check-circle", error: "error", denied: "block",
};
const KEYS = {
  pending: "toolPending", running: "toolRunning", waiting: "toolWaiting", done: "toolDone", error: "toolError", denied: "toolDenied",
} as const;

/**
 * One tool call of an agent in a message. It shows the name and the state, and on demand the input and the result.
 *
 * ```html
 * <bk-message author="Assistant">
 *   <bk-message-tool name="search_docs" state="done">
 *     <bk-code slot="input" language="json">{ "query": "release" }</bk-code>
 *     <bk-code slot="output">3 results</bk-code>
 *   </bk-message-tool>
 *   <p>The latest release is 2.4.</p>
 * </bk-message>
 * ```
 *
 * - `state`: `pending` (queued), `running` (a pulse line; it does not move with reduced motion), `waiting` (for the user, for example an approval),
 *   `done`, `error` or `denied` (the user said no). Each state shows an icon and a text ("Done",
 *   "Failed"), not a colour alone (i18n `toolPending` … `toolDenied`; `state-text` replaces it).
 * - The line runs over the full width. It shows the state icon and the text, then the state and a chevron
 *   at its end (a `bk-disclosure` of `variant="row"`), so the steps of a job align.
 * - It is a disclosure (WAI-ARIA APG). The line opens to show the `input` and `output` slots, each under
 *   a small label ("Input", "Result"; i18n `toolInput`, `toolOutput`). Click, Enter or Space
 *   toggles it. `state="error"` opens it, so the reason for the failure is visible.
 * - `name` is the text of the line. The `summary` slot replaces it with rich text ("Searched the
 *   docs for **release**"). The `end` slot adds a quiet detail after the state, in the text size of the state. While `running`, a
 *   detail there (the time that the tool has run, "12 s") replaces the state text, because the pulse already says that the tool runs.
 * - The component announces a change of `state` once, politely ("search_docs: Done"). An `error` is assertive.
 *   It does not announce the first state, because the message around it does.
 *
 * Content, no surface: a line between the paragraphs of a message. `framed` makes it a card of its own, for a
 * long job such as a subagent: one raised surface with its line, its input and its result. The whole card is
 * the control. On hover, its border gets stronger (no fill), the focus ring runs around the card, and the
 * result is under a hairline.
 *
 * @slot input - The input of the tool (a `bk-code`).
 * @slot output - The result of the tool (a `bk-code`, a `bk-code-stack`, a list).
 * @slot summary - Rich text of the line instead of `name`.
 * @slot end - A detail after the state, for example the duration.
 * @slot icon - An icon of its own instead of the icon of the state (the robot of a subagent). It uses the colour of the state. While `running`, it
 *   dances in place of the pulse: it leans left and right, hops on each beat and ends each hop with a squash (it does not move with reduced motion).
 *   The state text still says the state.
 * @slot - More content under the input and the result.
 * @csspart disclosure - The `bk-disclosure`.
 * @csspart status - The state text.
 * @csspart input - The wrapper element of the input.
 * @csspart output - The wrapper element of the result.
 * @cssprop --bk-message-tool-padding-inline - Inline padding of the line and the open content (default --bk-space-1).
 * @cssprop --bk-message-tool-padding-block - Block padding of the line (default --bk-space-1).
 * @cssprop --bk-message-tool-radius - Corner radius of the hover area of the line (default --bk-radius-sm).
 * @cssprop --bk-message-tool-fg - Text colour of the line (default --bk-disclosure-fg, else --bk-text-muted).
 * @cssprop --bk-message-tool-gap - Space between input, result and more content (default --bk-space-2).
 * @cssprop --bk-message-tool-label-fg - Colour of the labels "Input" and "Result" (default --bk-text-muted).
 * @cssprop --bk-message-tool-label-size - Size of the labels (default --bk-text-xs).
 * @cssprop --bk-message-tool-done-fg - Icon colour of `done` (default --bk-success-text).
 * @cssprop --bk-message-tool-error-fg - Icon and state colour of `error` (default --bk-danger-text).
 * @cssprop --bk-message-tool-waiting-fg - Icon colour of `waiting` (default --bk-attention-text).
 * @cssprop --bk-message-tool-muted-fg - Icon colour of `pending` and `denied` (default --bk-text-muted).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` that fires when the user opens or closes the element. Does not bubble.
 *
 * @tag bk-message-tool
 * @a11y A `<bk-disclosure>` that the tool name names: the line is a button with `aria-expanded`. A screen reader announces each later change of `state`, and an error at once (assertive). The first state is part of the message. An error opens the details.
 */
export class BkMessageTool extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    name: {},
    state: { reflect: true, useDefault: true },
    open: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
    stateText: { attribute: "state-text" },
    inputLabel: { attribute: "input-label" },
    outputLabel: { attribute: "output-label" },
    framed: { type: Boolean, reflect: true },
    focusRing: { state: true },
  };

  /** Name of the tool. It is the text of the line. */
  declare name: string;
  /** `pending`, `running`, `waiting`, `done` (default), `error` or `denied`. */
  declare state: MessageToolState;
  /** Shows the input and the result. */
  declare open: boolean;
  /** Text size of the line, as on `bk-disclosure`: `sm`, `md` (default, the size of the text around it) or `lg`. The line stays muted. */
  declare size: "sm" | "md" | "lg";
  /** Text of the state instead of the built-in one. */
  declare stateText: string | undefined;
  /** Label of the input (default: i18n `toolInput`). */
  declare inputLabel: string | undefined;
  /** Label of the result (default: i18n `toolOutput`). */
  declare outputLabel: string | undefined;
  /** A card of its own: a raised surface with a border. Hover and focus show on the card. */
  declare framed: boolean;
  /** The line has keyboard focus (`:focus-visible`). The focus ring shows around the frame. */
  declare private focusRing: boolean;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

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

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("state") && this.state === "error") this.open = true;
    // The first state is part of the message; later changes are news.
    if (changed.has("state") && this.hasUpdated) {
      announce(`${this.name}: ${this.statusText}`, { assertive: this.state === "error" });
    }
  }

  private get statusText() {
    return this.stateText || this.i18n.t(KEYS[this.state] ?? "toolDone");
  }

  // The ring around the frame follows the line's own :focus-visible, so a click shows none.
  private onFocusIn(e: FocusEvent) {
    const target = e.composedPath()[0];
    this.focusRing = target instanceof HTMLElement && target.matches('[part="button"]:focus-visible');
  }

  private onFocusOut() {
    this.focusRing = false;
  }

  private onToggle(e: ToggleEvent) {
    e.stopPropagation();
    this.open = e.newState === "open";
    emitToggle(this, this.open);
  }

  render() {
    const icon = ICONS[this.state] ?? ICONS.done;
    return html`<div class="frame ${this.framed && this.focusRing ? "focus" : ""}" @focusin=${this.onFocusIn} @focusout=${this.onFocusOut}><bk-disclosure part="disclosure" variant="row" size=${this.size} label=${this.name} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="icon" slot="start" class="icon">${this.state === "running"
        ? html`<bk-spinner class="icon" variant="pulse" size="sm"></bk-spinner>`
        : html`<bk-icon class="icon" name=${icon}></bk-icon>`}</slot>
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

declare global {
  interface HTMLElementTagNameMap { "bk-message-tool": BkMessageTool; }
}
