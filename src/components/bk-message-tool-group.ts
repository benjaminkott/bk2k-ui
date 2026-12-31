import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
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
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-tool-group.js";
import "#bk/i18n/parts/de/components/bk-message-tool-group.js";
import "#bk/i18n/parts/load/components/bk-message-tool-group.js";
// end of texts

/**
 * A run of steps of an agent as one group. A quiet line says what the run did. The line opens to show
 * the steps. Each step is a task of its own.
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
 *   state, line and content. When the group is open, the steps are the rows of one surface.
 * - The line is a disclosure (WAI-ARIA APG) as wide as its text, with the triangle after it. It shows `label`, or
 *   rich text from the `summary` slot.
 * - It gets its state from its steps. While one of the steps runs, a pulse follows the text (labelled
 *   "Running", i18n `toolRunning`). When some steps failed, their count shows in the danger tone (i18n
 *   `toolGroupFailed`). The `end` slot adds a detail after the state, for example the running step and its time
 *   while the group is closed.
 * - The open steps are a `group` that the line names.
 *
 * Content: the line has no surface. The open steps are on a raised `bk-surface`.
 *
 * @slot - The steps (`bk-message-tool`, `bk-message-reasoning`).
 * @slot summary - Rich text of the line instead of `label`.
 * @slot end - A detail after the state, for example the running step and its time.
 * @csspart disclosure - The `bk-disclosure`.
 * @csspart steps - The surface of the open steps.
 * @csspart failed - The count of failed steps.
 * @cssprop --bk-message-tool-group-padding - Inner padding of the surface of the open steps (default --bk-space-2).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` that fires when the user opens or closes the group. Does not bubble.
 *
 * @tag bk-message-tool-group
 * @a11y A `<bk-disclosure>`: the summary is a button with `aria-expanded`. The steps are a `group` that `label` names. The spinner of a running step and the number of failed steps have names for screen readers.
 */
export class BkMessageToolGroup extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    label: {},
    open: { type: Boolean, reflect: true },
    running: { state: true },
    failed: { state: true },
  };

  /** What the run did ("Ran 3 commands"). It is the text of the line. */
  declare label: string;
  /** Shows the steps. */
  declare open: boolean;
  /** One of the steps runs. */
  declare running: boolean;
  /** The number of steps that failed. */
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
    /* The steps are dense rows: the surface around them is tighter than a compact surface. */
    [part="steps"] { --bk-surface-padding-sm: var(--bk-message-tool-group-padding, var(--bk-space-2)); }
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
      <bk-surface part="steps" layer="raised" padding="sm" radius="md" role="group" aria-label=${this.label}>
        <bk-stack><slot></slot></bk-stack>
      </bk-surface>
    </bk-disclosure>`;
  }
}

define("bk-message-tool-group", BkMessageToolGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-message-tool-group": BkMessageToolGroup; }
}
