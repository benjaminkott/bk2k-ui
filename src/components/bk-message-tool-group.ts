import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { base } from "../internal/styles.js";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";
import { mutationObserver } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/error.js";
import "../icons/set/group.js";
// end of icons

/**
 * A run of steps of an agent as one group: a quiet line saying what the run did, which opens to
 * its steps, each a task of its own.
 *
 * ```html
 * <bk-message-tool-group label="Ran 3 commands">
 *   <bk-message-tool name="git status" state="done"></bk-message-tool>
 *   <bk-message-reasoning>The tree is clean, so …</bk-message-reasoning>
 *   <bk-message-tool name="npm test" state="running"></bk-message-tool>
 * </bk-message-tool-group>
 * ```
 *
 * - Its children are the steps: `bk-message-tool` and `bk-message-reasoning`, each with its own
 *   state, line and content. Open, they are the rows of one surface.
 * - The line is a disclosure (WAI-ARIA APG) as wide as its text, the triangle after it: `label`, or
 *   rich text in the `summary` slot.
 * - It takes its state from its steps: while one of them runs, a pulse follows the text (labelled
 *   "Running", i18n `toolRunning`); when some failed, their count in the danger tone (i18n
 *   `toolGroupFailed`). The `end` slot adds a detail after it, for example the running step and its time
 *   while the group is closed.
 * - The open steps are a `group` named by the line.
 *
 * Content: the line has no surface; the open steps sit on a raised `bk-surface`.
 *
 * @slot - The steps (`bk-message-tool`, `bk-message-reasoning`).
 * @slot summary - Rich text of the line instead of `label`.
 * @slot end - A detail after the state, for example the running step and its time.
 * @csspart disclosure - The `bk-disclosure`.
 * @csspart steps - The surface of the open steps.
 * @csspart failed - The count of failed steps.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` when the user opens or closes it. Does not bubble.
 *
 * @tag bk-message-tool-group
 * @a11y A `<bk-disclosure>`: the summary is a button with `aria-expanded`. The steps are a `group` that `label` names. The spinner of a running step and the number of failed steps have names for screen readers.
 */
export class BkMessageToolGroup extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    label: {},
    open: { type: Boolean, reflect: true },
    running: { state: true },
    failed: { state: true },
  };

  /** What the run did ("Ran 3 commands"), the text of the line. */
  declare label: string;
  /** Shows the steps. */
  declare open: boolean;
  /** One of the steps runs. */
  declare running: boolean;
  /** How many steps failed. */
  declare failed: number;

  private i18n = new LocalizeController(this);
  private observer = mutationObserver(() => this.readSteps());

  constructor() {
    super();
    this.label = "";
    this.open = false;
    this.running = false;
    this.failed = 0;
  }

  static styles = [base, css`
    :host { display: block; min-width: 0; }
    bk-disclosure { --bk-disclosure-content-gap: var(--bk-space-2); }
    /* The pulse and the failed count stay whole: a long text in the end slot gives way instead. */
    bk-spinner, [part="failed"] { flex: none; white-space: nowrap; }
  `];

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["state"] });
    this.readSteps();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  /** The state of the group is the state of its steps. */
  private readSteps() {
    const steps = [...this.children];
    this.running = steps.some((s) => s.getAttribute("state") === "running");
    this.failed = steps.filter((s) => s.getAttribute("state") === "error").length;
  }

  private onToggle(e: ToggleEvent) {
    e.stopPropagation();
    this.open = e.newState === "open";
    emitToggle(this, this.open);
  }

  render() {
    const failed = this.i18n.t("toolGroupFailed", { count: this.failed });
    return html`<bk-disclosure part="disclosure" label=${this.label} ?open=${this.open} @toggle=${this.onToggle}>
      <slot name="summary" slot="summary">${this.label}</slot>
      ${this.running ? html`<bk-spinner slot="end" variant="pulse" size="sm" label=${this.i18n.t("toolRunning")}></bk-spinner>` : nothing}
      ${this.failed ? html`<bk-text slot="end" part="failed" variant="inherit" tone="danger" title=${failed}><bk-icon slot="start" name="error" label=${failed}></bk-icon><span aria-hidden="true">${this.failed}</span></bk-text>` : nothing}
      <slot name="end" slot="end"></slot>
      <bk-surface part="steps" layer="raised" padding="2" radius="md" role="group" aria-label=${this.label}>
        <bk-stack><slot></slot></bk-stack>
      </bk-surface>
    </bk-disclosure>`;
  }
}

define("bk-message-tool-group", BkMessageToolGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-message-tool-group": BkMessageToolGroup; }
}
