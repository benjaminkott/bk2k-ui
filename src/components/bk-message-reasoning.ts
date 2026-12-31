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
import "./bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/label.js";
import "../icons/set/neurology.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-reasoning.js";
import "#bk/i18n/parts/de/components/bk-message-reasoning.js";
import "#bk/i18n/parts/load/components/bk-message-reasoning.js";
// end of texts

/**
 * The thoughts of a model before it answers: a quiet line that opens to show the thought text.
 *
 * ```html
 * <bk-message author="Assistant" status="streaming">
 *   <bk-message-reasoning busy>First I list the tables …
 *     <bk-button slot="actions" size="sm" variant="ghost">Answer now</bk-button>
 *   </bk-message-reasoning>
 * </bk-message>
 * ```
 *
 * - `busy`: the model thinks. The line reads "Thinking…" with a shimmer (the `shimmer` of `bk-text`;
 *   i18n `reasoningBusy`; it does not move with reduced motion). The element opens, so the thoughts show as they arrive.
 * - When `busy` ends, the line reads "Thought for 12 s" (`duration` in seconds, formatted with
 *   `Intl` in the page locale; i18n `reasoningDone`) or "Thoughts" without a duration (i18n
 *   `reasoningDoneNoTime`), and the element closes by itself. If the user opened or closed it, the
 *   choice of the user has priority. `label` replaces the text.
 * - It is a disclosure (WAI-ARIA APG) of `variant="thread"`: a line over the full width with a
 *   chevron at its end, as `bk-message-tool` has, so thoughts and steps align. When the element is open, the thoughts
 *   are on a guide line.
 * - Plain text keeps its line breaks. Elements (a `bk-prose` with the thought as markdown) lay out
 *   their own text. The white space around them adds no empty lines.
 * - The thought text is not live: screen readers do not read each chunk. The component announces the change of the line
 *   ("Thinking…", "Thought for 12 s") politely.
 * - The `actions` slot accepts buttons under the line ("Answer now" skips the rest of the thought).
 *
 * Content, no surface.
 *
 * @slot - The thought text.
 * @slot actions - Buttons under the line, for example "Answer now".
 * @csspart disclosure - The `bk-disclosure`.
 * @csspart label - The text of the line.
 * @csspart actions - The row of the actions.
 * @cssprop --bk-message-reasoning-fg - Colour of the line (default --bk-text-faint; the text of the thoughts: --bk-text-muted).
 * @cssprop --bk-message-reasoning-text-fg - Colour of the thought text (default --bk-text-muted).
 * @cssprop --bk-message-reasoning-font-size - Size of the thought text (default --bk-type-small).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` that fires when the user opens or closes the element. Does not bubble.
 *
 * @tag bk-message-reasoning
 * @a11y A `<bk-disclosure>`: the summary is a button with `aria-expanded`. When `busy` starts or ends, a screen reader announces the label ("Thinking…", "Thought for 5 s").
 */
export class BkMessageReasoning extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    busy: { type: Boolean, reflect: true },
    duration: { type: Number },
    open: { type: Boolean, reflect: true },
    label: {},
  };

  /** The model thinks now: "Thinking…", open. */
  declare busy: boolean;
  /** How long the model thought, in seconds ("Thought for 12 s"). */
  declare duration: number | undefined;
  /** Shows the thoughts. It follows `busy` until the user opens or closes the element. */
  declare open: boolean;
  /** Text of the line instead of the built-in one. */
  declare label: string | undefined;

  /** The choice of the user has priority over `busy`. */
  private chosen: boolean | null = null;
  /** The thought is elements (markdown), not plain text. */
  private rich = false;
  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

  constructor() {
    super();
    this.busy = false;
    this.open = false;
  }

  static styles = [base, css`
    :host { display: block; min-width: 0; }
    bk-disclosure { --bk-disclosure-fg: var(--bk-message-reasoning-fg, var(--bk-text-faint)); --bk-disclosure-hover-fg: var(--bk-text-muted); }
    .text { color: var(--bk-message-reasoning-text-fg, var(--bk-text-muted)); font-size: var(--bk-message-reasoning-font-size, var(--bk-type-small)); white-space: pre-line; }
    /* Elements lay out their own text; white space between them is no line break. */
    .text.rich { white-space: normal; }
    .label { display: inline; }
    .actions { display: flex; flex-wrap: wrap; gap: var(--bk-space-cluster); margin-block-start: var(--bk-space-1); }
  `];

  private get text() {
    if (this.label) return this.label;
    if (this.busy) return this.i18n.t("reasoningBusy");
    if (this.duration === undefined || !Number.isFinite(this.duration)) return this.i18n.t("reasoningDoneNoTime");
    const duration = new Intl.NumberFormat(this.i18n.locale, { style: "unit", unit: "second", unitDisplay: "short", maximumFractionDigits: 0 }).format(this.duration);
    return this.i18n.t("reasoningDone", { duration });
  }

  protected willUpdate(changed: PropertyValues<this>) {
    // Follows busy once it starts or changes; an `open` set from the start is kept.
    if (changed.has("busy") && (changed.get("busy") !== undefined || this.busy)) this.open = this.chosen ?? this.busy;
  }

  protected updated(changed: PropertyValues<this>) {
    const was = changed.get("busy");
    if (changed.has("busy") && (was !== undefined || this.busy)) announce(this.text);
  }

  private onToggle(e: ToggleEvent) {
    this.chosen = this.open = e.newState === "open";
    emitToggle(this, this.open);
  }

  private onSlot(e: Event) {
    const rich = (e.target as HTMLSlotElement).assignedElements().length > 0;
    if (rich !== this.rich) { this.rich = rich; this.requestUpdate(); }
  }

  render() {
    return html`<bk-disclosure part="disclosure" variant="thread" ?open=${this.open} @toggle=${this.onToggle}>
      <bk-icon slot="start" name="neurology"></bk-icon>
      <bk-text slot="summary" class="label" part="label" variant="inherit" ?shimmer=${this.busy}>${this.text}</bk-text>
      <div class="text ${this.rich ? "rich" : ""}"><slot @slotchange=${this.onSlot}></slot></div>
    </bk-disclosure>
    <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
  }
}

define("bk-message-reasoning", BkMessageReasoning);

declare global {
  interface HTMLElementTagNameMap { "bk-message-reasoning": BkMessageReasoning; }
}
