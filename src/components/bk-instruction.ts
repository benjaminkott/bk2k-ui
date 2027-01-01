import { css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
// end of icons

/**
 * One instruction that the user follows now, large enough to read from a distance: an icon, a few words and how far to go
 * ("Lower 6 cm"). Use it in a guided task where the user looks at something else than the screen: an alignment, a
 * repair, a workout. For a message about the state of a page use `<bk-alert>`. For the list of the steps use `<bk-steps>`.
 *
 * ```html
 * <bk-instruction icon="arrow-down" value="6 cm">Lower</bk-instruction>
 * <bk-instruction done>Height set</bk-instruction>
 * ```
 *
 * The text gets smaller in a narrow container, so a short instruction stays on one line. Write two or three words, and in `value` only the amount ("7 stops"), not the instruction again. A value without room goes below the text. Put a
 * `<bk-scale>` in the `detail` slot to show the way to the goal. The instruction keeps its height when it changes.
 *
 * @slot - The instruction in two or three words.
 * @slot detail - Content below the line, for example a `<bk-scale>` or the next action.
 * @csspart line - The line with icon, text and value.
 * @csspart icon - The icon.
 * @csspart value - The value.
 * @cssprop --bk-instruction-size - Largest text size (default from `size`: --bk-type-h3, --bk-type-h1, --bk-type-display).
 * @cssprop --bk-instruction-weight - Weight of the text (default --bk-weight-heading).
 * @cssprop --bk-instruction-color - Colour of the text (default --bk-text).
 * @cssprop --bk-instruction-value-color - Colour of the icon and the value (default --bk-accent-text).
 * @cssprop --bk-instruction-done-color - Colour of all parts while `done` (default --bk-success-text).
 * @cssprop --bk-instruction-gap - Space between icon, text and value (default --bk-space-inline).
 * @a11y The line is a polite live region (`role="status"`): a screen reader announces a new instruction. A change of `value` alone is silent, so the value can move all the time; the screen reader says it with the next new instruction. The `done` state shows a check mark too, not only a colour.
 * @tag bk-instruction
 */
export class BkInstruction extends BkElement {
  static properties = {
    icon: {},
    value: {},
    done: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
  };

  /** Registry name of the icon: the direction or the action. */
  declare icon: string | undefined;
  /** How far or how much ("6 cm"). */
  declare value: string | undefined;
  /** The step is complete: a check mark instead of the icon, in the colour of success. */
  declare done: boolean;
  /** `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";

  private slots = new SlotController(this);

  constructor() {
    super();
    this.done = false;
    this.size = "md";
  }

  static styles = [base, css`
    :host { display: block; container-type: inline-size; --_bk-instruction-size: var(--bk-instruction-size, var(--bk-type-h1)); --_bk-instruction-value: var(--bk-instruction-value-color, var(--bk-accent-text)); }
    :host([size="sm"]) { --_bk-instruction-size: var(--bk-instruction-size, var(--bk-type-h3)); }
    :host([size="lg"]) { --_bk-instruction-size: var(--bk-instruction-size, var(--bk-type-display)); }
    :host([done]) { --_bk-instruction-value: var(--bk-instruction-done-color, var(--bk-success-text)); }
    .line {
      display: flex; align-items: center; column-gap: var(--bk-instruction-gap, var(--bk-space-inline)); text-wrap: balance;
      font-size: max(var(--bk-type-body), min(var(--_bk-instruction-size), 9.5cqi)); line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading);
      font-family: var(--bk-font-heading, inherit); font-weight: var(--bk-instruction-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); color: var(--bk-instruction-color, var(--bk-text));
    }
    :host([done]) .line { color: var(--bk-instruction-done-color, var(--bk-success-text)); }
    bk-icon { --bk-icon-size: 1.1em; flex: none; color: var(--_bk-instruction-value); }
    /* A value that has no room beside the text goes below it as a whole. It breaks only when it is wider than the line. */
    .words { flex: 0 1 auto; min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: var(--bk-instruction-gap, var(--bk-space-inline)); }
    .words > * { min-width: 0; overflow-wrap: break-word; }
    .value { color: var(--_bk-instruction-value); font-variant-numeric: tabular-nums; }
    .detail { display: block; margin-block-start: var(--bk-space-components); }
    .detail[hidden] { display: none; }
  `];

  render() {
    const icon = this.done ? "check" : this.icon;
    return html`<div class="line" part="line" role="status">${icon ? html`<bk-icon part="icon" name=${icon}></bk-icon>` : nothing}<span class="words"><span><slot></slot></span>${this.value
      ? html`<span class="value" part="value" aria-live="off">${this.value}</span>` : nothing}</span></div><slot name="detail" class="detail" ?hidden=${!this.slots.has("detail")}></slot>`;
  }
}

define("bk-instruction", BkInstruction);

declare global {
  interface HTMLElementTagNameMap { "bk-instruction": BkInstruction; }
}
