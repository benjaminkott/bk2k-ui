import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/block.js";
import "../icons/set/check-circle.js";
import "../icons/set/chevron-down.js";
import "../icons/set/description.js";
import "../icons/set/do-not-disturb-on.js";
import "../icons/set/error.js";
import "../icons/set/front-hand.js";
import "../icons/set/radio-button-unchecked.js";
import "#bk/i18n/parts/en/components/bk-tasks-item.js";
import "#bk/i18n/parts/de/components/bk-tasks-item.js";
import "#bk/i18n/parts/load/components/bk-tasks-item.js";
const ICONS = {
  pending: "radio-button-unchecked",
  running: "",
  waiting: "front-hand",
  done: "check-circle",
  error: "error",
  skipped: "do-not-disturb-on",
  cancelled: "block"
};
const KEYS = {
  pending: "taskPending",
  running: "taskRunning",
  waiting: "taskWaiting",
  done: "taskDone",
  error: "taskError",
  skipped: "taskSkipped",
  cancelled: "taskCancelled"
};
class BkTasksItem extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    state: { reflect: true, useDefault: true },
    heading: {},
    description: {},
    level: { type: Number },
    open: { type: Boolean, reflect: true },
    stateText: { attribute: "state-text" }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  internals = this.attachInternals();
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
  willUpdate(changed) {
    super.willUpdate(changed);
    this.internals.role = this.parentElement?.localName === "bk-tasks" ? "listitem" : null;
    if (this.slots.has())
      this.internals.states.add("expandable");
    else
      this.internals.states.delete("expandable");
  }
  /** Opens or closes the task (default: toggles it) as the user does. Fires `toggle`. */
  toggle(open = !this.open) {
    if (open === this.open)
      return;
    this.open = open;
    emitToggle(this, open);
  }
  symbol() {
    if (this.state === "running")
      return html`<bk-spinner></bk-spinner>`;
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
    const row = expandable ? html`<button class="row interactive" part="row" type="button" aria-expanded=${String(this.open)} aria-controls="content"
          @click=${() => this.toggle()}>${inner}</button>` : html`<div class="row" part="row">${inner}</div>`;
    return html`${this.level ? html`<div class="heading" role="heading" aria-level=${this.level}>${row}</div>` : row}
      <div class="content" part="content" id="content" role=${expandable ? "region" : nothing} aria-label=${expandable ? this.heading : nothing}
        ?hidden=${!expandable || !this.open}><slot></slot></div>`;
  }
}
define("bk-tasks-item", BkTasksItem);
export {
  BkTasksItem
};
//# sourceMappingURL=bk-tasks-item.js.map
