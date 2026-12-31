import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-tooltip.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/group.js";
import "../icons/set/thumb-down.js";
import "../icons/set/thumb-down-fill.js";
import "../icons/set/thumb-up.js";
import "../icons/set/thumb-up-fill.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-feedback.js";
import "#bk/i18n/parts/de/components/bk-message-feedback.js";
import "#bk/i18n/parts/load/components/bk-message-feedback.js";
// end of texts

export type MessageFeedbackValue = "up" | "down" | "";

/**
 * A rating of an answer: "Good answer" and "Bad answer", in the actions of a message.
 *
 * ```html
 * <bk-message author="Assistant">
 *   How about "Northwind"?
 *   <bk-message-feedback slot="actions"></bk-message-feedback>
 * </bk-message>
 * ```
 *
 * - `value` is `up`, `down` or "" (not rated). A choice fires `change`. A click on the chosen
 *   button removes the rating ("").
 * - It is a radio group of two buttons (one Tab stop; ← and → move and choose), named "Rate
 *   this answer" (i18n `feedbackLabel`, `label`). The buttons are "Good answer" and "Bad answer"
 *   (i18n `feedbackGood`, `feedbackBad`; `good-label`, `bad-label`) with a tooltip.
 * - The `comment` slot shows after a rating, for example a field or a button that asks for more.
 *
 * Content, no surface. In the `actions` of a `bk-message`, it shows with the other actions on
 * hover or focus. With a rating, it stays visible (the component has the state `:state(rated)` while it has a value).
 *
 * @slot comment - Shows after a rating, for example a button "Tell us more".
 * @csspart group - The radio group.
 * @csspart good - The "Good answer" button.
 * @csspart bad - The "Bad answer" button.
 * @cssprop --bk-message-feedback-size - Size of the buttons (default --bk-control-sm).
 * @cssprop --bk-message-feedback-fg - Icon colour (default --bk-text-muted).
 * @cssprop --bk-message-feedback-radius - Corner radius of the buttons (default --bk-radius-control, else --bk-radius-sm).
 * @cssprop --bk-message-feedback-selected-bg - Background of the chosen button (default --bk-selected).
 * @cssprop --bk-message-feedback-selected-fg - Icon colour of the chosen button (default --bk-text).
 * @fires {Event} change - The user rates the answer or removes the rating. Read `value`. The event bubbles.
 *
 * @tag bk-message-feedback
 * @keyboard ←, →, ↑, ↓ - Move to the other rating and choose it.
 * @a11y The two buttons are a `radiogroup` (`label`, i18n `feedbackLabel`) of `radio` buttons with one Tab stop. Each button has a name (i18n `feedbackGood`, `feedbackBad`) and a tooltip with the same text.
 */
export class BkMessageFeedback extends BkElement {
  static properties = {
    value: { reflect: true, useDefault: true },
    label: {},
    goodLabel: { attribute: "good-label" },
    badLabel: { attribute: "bad-label" },
    disabled: { type: Boolean, reflect: true },
  };

  /** `up`, `down` or "" (not rated, default). */
  declare value: MessageFeedbackValue;
  /** Accessible name of the group (default: i18n `feedbackLabel`). */
  declare label: string | undefined;
  /** Name of the good button (default: i18n `feedbackGood`). */
  declare goodLabel: string | undefined;
  /** Name of the bad button (default: i18n `feedbackBad`). */
  declare badLabel: string | undefined;
  /** The user cannot use the buttons. */
  declare disabled: boolean;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.value = "";
    this.disabled = false;
  }

  static styles = [base, interactive, css`
    :host { display: inline-flex; align-items: center; gap: var(--bk-space-1); min-width: 0; }
    /* A rating stays in view in the actions row of a bk-message, which hides its actions until hover. The important
       declaration of the own shadow root wins over the ::slotted rule of the message. */
    :host(:state(rated)) { opacity: 1 !important; }
    .group { display: inline-flex; gap: var(--bk-space-0); }
    button {
      display: inline-grid; place-items: center; margin: 0; padding: 0; border: 0; background: transparent; font: inherit;
      inline-size: var(--bk-message-feedback-size, var(--bk-control-sm)); block-size: var(--bk-message-feedback-size, var(--bk-control-sm));
      border-radius: var(--bk-message-feedback-radius, var(--bk-radius-control, var(--bk-radius-sm)));
      color: var(--bk-message-feedback-fg, var(--bk-text-muted)); --bk-icon-size: var(--bk-control-icon-sm, var(--bk-icon-sm));
    }
    button[aria-checked="true"] {
      background: var(--bk-message-feedback-selected-bg, var(--bk-selected)); color: var(--bk-message-feedback-selected-fg, var(--bk-text));
      --_bk-interactive-hover: var(--bk-message-feedback-selected-bg, var(--bk-selected));
    }
    .comment[hidden] { display: none; }
    @media (forced-colors: active) { button[aria-checked="true"] { outline: var(--bk-border-width) solid Highlight; } }
  `];

  private choose(value: "up" | "down", toggle: boolean) {
    if (this.disabled) return;
    const next = toggle && this.value === value ? "" : value;
    if (next === this.value) return;
    this.value = next;
    emit(this, "change");
  }

  private onKeydown(e: KeyboardEvent) {
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const current = (e.target as HTMLElement).dataset.value;
    const next = current === "up" ? "down" : "up";
    this.choose(next, false);
    this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(`[data-value="${next}"]`)?.focus());
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // A rating stays in view in the actions row of a message (see the styles).
    this.value ? this.internals.states.add("rated") : this.internals.states.delete("rated");
  }

  private renderButton(value: "up" | "down") {
    const checked = this.value === value;
    // One Tab stop: the chosen button, else the first.
    const tabbable = this.value ? checked : value === "up";
    const name = value === "up" ? this.goodLabel || this.i18n.t("feedbackGood") : this.badLabel || this.i18n.t("feedbackBad");
    // The names written out, so that the module imports these icons (scripts/icon-imports.mjs).
    const icon = value === "up" ? (checked ? "thumb-up-fill" : "thumb-up") : checked ? "thumb-down-fill" : "thumb-down";
    return html`<bk-tooltip content=${name}><button class="interactive" part=${value === "up" ? "good" : "bad"} role="radio" type="button" data-value=${value}
      aria-checked=${String(checked)} aria-label=${name} tabindex=${tabbable ? "0" : "-1"} ?disabled=${this.disabled}
      @click=${() => this.choose(value, true)}><bk-icon name=${icon}></bk-icon></button></bk-tooltip>`;
  }

  render() {
    return html`<div class="group" part="group" role="radiogroup" aria-label=${this.label || this.i18n.t("feedbackLabel")} @keydown=${this.onKeydown}>
      ${this.renderButton("up")}${this.renderButton("down")}
    </div>
    <span class="comment" ?hidden=${!this.value || !this.slots.has("comment")}><slot name="comment"></slot></span>${nothing}`;
  }
}

define("bk-message-feedback", BkMessageFeedback);

declare global {
  interface HTMLElementTagNameMap { "bk-message-feedback": BkMessageFeedback; }
}
