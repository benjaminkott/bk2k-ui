import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-spinner.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/block.js";
import "../icons/set/check-circle.js";
import "../icons/set/chevron-down.js";
import "../icons/set/description.js";
import "../icons/set/do-not-disturb-on.js";
import "../icons/set/error.js";
import "../icons/set/front-hand.js";
import "../icons/set/radio-button-unchecked.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-tasks-item.js";
import "#bk/i18n/parts/de/components/bk-tasks-item.js";
import "#bk/i18n/parts/load/components/bk-tasks-item.js";
// end of texts

export type TasksItemState = "pending" | "running" | "waiting" | "done" | "error" | "skipped" | "cancelled";

const ICONS: Record<TasksItemState, string> = {
  pending: "radio-button-unchecked", running: "", waiting: "front-hand", done: "check-circle", error: "error",
  skipped: "do-not-disturb-on", cancelled: "block",
};
const KEYS: Record<TasksItemState, MessageKey> = {
  pending: "taskPending", running: "taskRunning", waiting: "taskWaiting", done: "taskDone", error: "taskError",
  skipped: "taskSkipped", cancelled: "taskCancelled",
};

/**
 * One task of a `<bk-tasks>` list: a job in a history, a step of a job, a background task of an app. A row shows the
 * state, the title, a description and a detail at its end (the duration). The row opens to show the output of the task.
 *
 * ```html
 * <bk-tasks-item state="done" heading="Install packages">
 *   <span slot="end">0:42</span>
 *   <bk-code variant="plain" line-numbers ansi>added 812 packages in 41s</bk-code>
 * </bk-tasks-item>
 * ```
 *
 * - `state`: `pending` (queued), `running` (a spinner), `waiting` (for the user, for example a review), `done`, `error`,
 *   `skipped` or `cancelled`. Each state has its own symbol. Screen readers read the state after the title (i18n
 *   `taskPending` … `taskCancelled`); `state-text` replaces it.
 * - The content (the default slot) is what the row opens to: the output as a `<bk-code variant="plain">`, or a
 *   `<bk-tasks>` with the steps of a job. A row without content does not open. It keeps the space of the chevron, so
 *   the details at the end are in one column.
 * - It is a disclosure (WAI-ARIA APG): the title is a button with `aria-expanded`. Click, Enter or Space toggles it.
 *   The app sets `open`, for example on the running step. The open row has a tint.
 * - `level` makes the title a heading of that level.
 *
 * It is content and has no surface: a row of a list.
 *
 * @slot - The output of the task, or its steps. The row opens to show it.
 * @slot description - Rich second line instead of `description`.
 * @slot end - A detail at the end of the row: a duration, a time, a chip.
 * @csspart row - The row: the symbol, the text, the end and the chevron.
 * @csspart symbol - The state symbol.
 * @csspart title - The title.
 * @csspart description - The second line.
 * @csspart end - The wrapper of the end slot.
 * @csspart content - The wrapper of the content.
 * @cssprop --bk-tasks-item-padding-block - Block padding of the row (default --bk-row-pad).
 * @cssprop --bk-tasks-item-padding-inline - Inline padding of the row and the content (default --bk-space-2).
 * @cssprop --bk-tasks-item-gap - Space between the symbol, the text, the end and the chevron (default --bk-space-2-5).
 * @cssprop --bk-tasks-item-radius - Corner radius of the row's tint (default --bk-radius-md).
 * @cssprop --bk-tasks-item-symbol-size - Size of the state symbol (default --bk-icon-md).
 * @cssprop --bk-tasks-item-fg - Title colour (default --bk-text).
 * @cssprop --bk-tasks-item-title-weight - Title weight (default --bk-weight-regular).
 * @cssprop --bk-tasks-item-description-fg - Colour of the second line (default --bk-text-muted).
 * @cssprop --bk-tasks-item-end-fg - Colour of the end (default --bk-text-muted).
 * @cssprop --bk-tasks-item-hover-bg - Background of the row under the pointer (default --bk-hover).
 * @cssprop --bk-tasks-item-pressed-bg - Background of the row while pressed (default --bk-pressed).
 * @cssprop --bk-tasks-item-open-bg - Background of the row of an open task (default --bk-selected).
 * @cssprop --bk-tasks-item-content-gap - Space between the row and its content (default --bk-space-2).
 * @cssprop --bk-tasks-item-done-fg - Symbol colour of `done` (default --bk-success-text).
 * @cssprop --bk-tasks-item-running-fg - Spinner colour of `running` (default --bk-accent-text).
 * @cssprop --bk-tasks-item-waiting-fg - Symbol colour of `waiting` (default --bk-attention-text).
 * @cssprop --bk-tasks-item-error-fg - Symbol colour of `error` (default --bk-danger-text).
 * @cssprop --bk-tasks-item-muted-fg - Symbol colour of `pending`, `skipped` and `cancelled` (default --bk-text-muted).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` when the user opens or closes the task. Does not bubble.
 *
 * @tag bk-tasks-item
 */
export class BkTasksItem extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    state: { reflect: true, useDefault: true },
    heading: {},
    description: {},
    level: { type: Number },
    open: { type: Boolean, reflect: true },
    stateText: { attribute: "state-text" },
  };

  /** `pending` (default), `running`, `waiting`, `done`, `error`, `skipped` or `cancelled`. */
  declare state: TasksItemState;
  /** The title of the task. */
  declare heading: string;
  /** Second line under the title: a time, a result. */
  declare description: string;
  /** Makes the title a heading of this level. Unset: plain text. */
  declare level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** Shows the content. */
  declare open: boolean;
  /** Replaces the state word that screen readers read after the title. */
  declare stateText: string;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.state = "pending";
    this.heading = "";
    this.description = "";
    this.open = false;
    this.stateText = "";
  }

  static styles = [base, srOnly, interactive, css`
    :host {
      display: block;
      --_bk-tasks-item-pad-i: var(--bk-tasks-item-padding-inline, var(--bk-space-2));
      --_bk-tasks-item-gap: var(--bk-tasks-item-gap, var(--bk-space-2-5));
      --_bk-tasks-item-sym: var(--bk-tasks-item-symbol-size, var(--bk-icon-md));
      --_bk-tasks-nest: 0px;
      /* In a divided list the tint of the row keeps off the hairlines: the item has an inset (bk-tasks sets it). */
      padding-block: var(--_bk-tasks-inset, 0px);
    }
    .row {
      display: flex; align-items: flex-start; gap: var(--_bk-tasks-item-gap); inline-size: 100%; margin: 0; border: 0; background: none;
      padding: var(--bk-tasks-item-padding-block, var(--bk-row-pad)) var(--_bk-tasks-item-pad-i);
      border-radius: var(--bk-tasks-item-radius, var(--bk-radius-md));
      font: inherit; text-align: start; color: var(--bk-tasks-item-fg, var(--bk-text));
      --_bk-interactive-hover: var(--bk-tasks-item-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-tasks-item-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    :host([open]:state(expandable)) .row { background: var(--bk-tasks-item-open-bg, var(--bk-selected)); }
    .heading { margin: 0; font: inherit; }
    /* The symbol and the chevron stand on the first line of the title. */
    .symbol, .chevron { flex: none; display: grid; place-items: center; block-size: 1lh; line-height: var(--bk-line-height-heading); }
    .symbol { inline-size: var(--_bk-tasks-item-sym); --bk-icon-size: var(--_bk-tasks-item-sym); --bk-spinner-size: var(--_bk-tasks-item-sym); color: var(--bk-tasks-item-muted-fg, var(--bk-text-muted)); }
    :host([state="done"]) .symbol { color: var(--bk-tasks-item-done-fg, var(--bk-success-text)); }
    :host([state="running"]) .symbol { color: var(--bk-tasks-item-running-fg, var(--bk-accent-text)); }
    :host([state="waiting"]) .symbol { color: var(--bk-tasks-item-waiting-fg, var(--bk-attention-text)); }
    :host([state="error"]) .symbol { color: var(--bk-tasks-item-error-fg, var(--bk-danger-text)); }
    .text { flex: 1 1 auto; min-inline-size: 0; display: flex; flex-direction: column; }
    .title {
      overflow-wrap: anywhere; font-size: var(--bk-type-body); line-height: var(--bk-line-height-heading);
      font-weight: var(--bk-tasks-item-title-weight, var(--bk-weight-regular));
    }
    .description {
      color: var(--bk-tasks-item-description-fg, var(--bk-text-muted)); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body);
    }
    .end {
      flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-cluster); block-size: 1lh;
      line-height: var(--bk-line-height-heading); color: var(--bk-tasks-item-end-fg, var(--bk-text-muted));
      font-size: var(--bk-type-small); font-variant-numeric: tabular-nums;
    }
    .chevron { inline-size: var(--bk-icon-md); color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-md); }
    .chevron bk-icon { transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host([open]) .chevron bk-icon { rotate: 180deg; }
    .content {
      display: block; min-inline-size: 0;
      padding-block: var(--bk-tasks-item-content-gap, var(--bk-space-2));
      padding-inline: calc(var(--_bk-tasks-item-pad-i) + var(--_bk-tasks-item-sym) + var(--_bk-tasks-item-gap)) var(--_bk-tasks-item-pad-i);
    }
    /* A list of steps in the content, also inside a wrapper: its symbols stand under the title, its ends and chevrons
       under the row's. The list reads this inset (bk-tasks); the rest of the item has none. */
    .content { --_bk-tasks-nest: var(--_bk-tasks-item-pad-i); }
    @media (prefers-reduced-motion: reduce) { .chevron bk-icon { transition: none; } }
    @media (forced-colors: active) {
      .row:focus-visible { outline-color: Highlight; }
      :host([open]:state(expandable)) .row { border: var(--bk-border-width) solid CanvasText; }
    }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.internals.role = this.parentElement?.localName === "bk-tasks" ? "listitem" : null;
    if (this.slots.has()) this.internals.states.add("expandable");
    else this.internals.states.delete("expandable");
  }

  /** Opens or closes the task (default: toggles it) as the user does. Fires `toggle`. */
  toggle(open = !this.open) {
    if (open === this.open) return;
    this.open = open;
    emitToggle(this, open);
  }

  private symbol() {
    if (this.state === "running") return html`<bk-spinner></bk-spinner>`;
    return html`<bk-icon name=${ICONS[this.state] ?? ICONS.pending}></bk-icon>`;
  }

  render() {
    const expandable = this.slots.has();
    const word = this.stateText || this.i18n.t(KEYS[this.state] ?? KEYS.pending);
    const hasDescription = !!this.description || this.slots.has("description");
    const inner = html`<span class="symbol" part="symbol" aria-hidden="true">${this.symbol()}</span>
      <span class="text">
        <span class="title" part="title">${this.heading}<span class="sr-only">, ${word}</span></span>
        <span class="description" part="description" ?hidden=${!hasDescription}><slot name="description">${this.description}</slot></span>
      </span>
      <span class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
      <span class="chevron" aria-hidden="true">${expandable ? html`<bk-icon name="chevron-down"></bk-icon>` : nothing}</span>`;
    const row = expandable
      ? html`<button class="row interactive" part="row" type="button" aria-expanded=${String(this.open)} aria-controls="content"
          @click=${() => this.toggle()}>${inner}</button>`
      : html`<div class="row" part="row">${inner}</div>`;
    return html`${this.level ? html`<div class="heading" role="heading" aria-level=${this.level}>${row}</div>` : row}
      <div class="content" part="content" id="content" role=${expandable ? "region" : nothing} aria-label=${expandable ? this.heading : nothing}
        ?hidden=${!expandable || !this.open}><slot></slot></div>`;
  }
}

define("bk-tasks-item", BkTasksItem);

declare global {
  interface HTMLElementTagNameMap { "bk-tasks-item": BkTasksItem; }
}
