import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-message-branches.js";
import "#bk/i18n/parts/de/components/bk-message-branches.js";
import "#bk/i18n/parts/load/components/bk-message-branches.js";
// end of texts

/**
 * The versions of an answer. After "Regenerate", the old answer stays, and the user moves between
 * the versions ("‹ 2 / 3 ›").
 *
 * ```html
 * <bk-message author="Assistant">
 *   How about "Northwind"?
 *   <bk-message-branches slot="actions" index="2" count="3"></bk-message-branches>
 * </bk-message>
 * ```
 *
 * - `index` (from 1) is the version that shows. `count` is the number of versions. The buttons
 *   "Previous version" and "Next version" (i18n `branchPrevious`, `branchNext`) move by one version and
 *   fire `change`. At the first and the last version, the buttons are off but stay focusable, and they say
 *   why ("This is the first version", i18n `branchFirst`, `branchLast`). The app shows the version
 *   of `index`.
 * - The position ("2 / 3", i18n `branchPosition`) is a polite status. A screen reader announces the new
 *   position after a step. The group has the name "Versions" (i18n `branchesLabel`, `label`).
 * - With one version or none, the element is hidden.
 *
 * Content, no surface. In the `actions` slot of a `bk-message`, it shows with the other actions
 * on hover or focus. It stays visible while the message has more than one version.
 *
 * @csspart previous - The previous button.
 * @csspart next - The next button.
 * @csspart position - The position text.
 * @cssprop --bk-message-branches-fg - Colour of the position (default --bk-text-muted).
 * @cssprop --bk-message-branches-font-size - Size of the position (default --bk-text-xs).
 * @fires {Event} change - The user moves to another version. Read `index`. The event bubbles.
 *
 * @tag bk-message-branches
 * @a11y The control is a `group` (`label`, i18n `branchesLabel`). The position ("2 of 3") is a `status`, so a screen reader announces a change. At the first or the last version, the button stays focusable and gives the reason (`disabled-reason`).
 */
export class BkMessageBranches extends BkElement {
  static properties = {
    index: { type: Number, reflect: true, useDefault: true },
    count: { type: Number, reflect: true, useDefault: true },
    label: {},
  };

  /** The version that shows, from 1. */
  declare index: number;
  /** The number of versions. */
  declare count: number;
  /** Accessible name of the group (default: i18n `branchesLabel`). */
  declare label: string | undefined;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.index = 1;
    this.count = 1;
    this.internals.role = "group";
  }

  static styles = [base, css`
    :host { display: inline-flex; align-items: center; gap: var(--bk-space-0); }
    :host(:state(single)) { display: none; }
    .position {
      min-inline-size: 3ch; text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap;
      font-size: var(--bk-message-branches-font-size, var(--bk-text-xs)); color: var(--bk-message-branches-fg, var(--bk-text-muted));
    }
  `];

  private get clamped() {
    const count = Math.max(0, Math.floor(this.count || 0));
    return { count, index: Math.min(Math.max(1, Math.floor(this.index || 1)), Math.max(1, count)) };
  }

  /** Moves by `delta` versions like the user. It fires `change`. */
  step(delta: number) {
    const { count, index } = this.clamped;
    const next = Math.min(Math.max(1, index + delta), Math.max(1, count));
    if (next === index) return;
    this.index = next;
    emit(this, "change");
  }

  protected willUpdate() {
    this.internals.ariaLabel = this.label || this.i18n.t("branchesLabel");
    // A state, not the attribute `hidden`: the host keeps only the attributes of the app.
    if (this.clamped.count < 2) this.internals.states.add("single");
    else this.internals.states.delete("single");
  }

  render() {
    const { count, index } = this.clamped;
    return html`<bk-button part="previous" variant="ghost" size="sm" icon="chevron-left" label=${this.i18n.t("branchPrevious")}
        disabled-reason=${index <= 1 ? this.i18n.t("branchFirst") : nothing} @click=${() => this.step(-1)}></bk-button>
      <span class="position" part="position" role="status">${this.i18n.t("branchPosition", { index, count })}</span>
      <bk-button part="next" variant="ghost" size="sm" icon="chevron-right" label=${this.i18n.t("branchNext")}
        disabled-reason=${index >= count ? this.i18n.t("branchLast") : nothing} @click=${() => this.step(1)}></bk-button>`;
  }
}

define("bk-message-branches", BkMessageBranches);

declare global {
  interface HTMLElementTagNameMap { "bk-message-branches": BkMessageBranches; }
}
