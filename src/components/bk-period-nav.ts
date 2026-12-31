import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-period-nav.js";
import "#bk/i18n/parts/de/components/bk-period-nav.js";
import "#bk/i18n/parts/load/components/bk-period-nav.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";
export type PeriodNavSize = "sm" | "md" | "lg";

/**
 * Navigation between periods of a dashboard: a link to the previous period, the range as text, a link to the
 * next period, a link to the current period and a note about the state of the period.
 * For views by day, week or month. The pages of a document use `bk-page-pager`.
 *
 * ```html
 * <bk-period-nav previous-href="?week=2026-W23" next-href="?week=2026-W25" current-href="?week=2026-W26">
 *   Mon, Jun 8 – Sun, Jun 14
 *   <span slot="note">Week still running, 3 of 7 days.</span>
 * </bk-period-nav>
 * ```
 *
 * The app formats the range and the note. The element places them and names the links. Each link is a real `<a>`,
 * so it works without JavaScript and follows the link resolver of the app.
 *
 * Without `next-href` the period is the newest one. The next button then stays in its place as a disabled
 * native button, so the row does not move. Without `current-href` the current button does not show. Set it only
 * when the user is not on the current period. The arrows follow the writing direction.
 *
 * @slot - The range of the period as text.
 * @slot note - A note about the state of the period. It wraps under the row in a narrow place.
 * @csspart nav - The `<nav>`.
 * @csspart previous - The previous button.
 * @csspart next - The next button.
 * @csspart current - The button for the current period.
 * @csspart range - The range text.
 * @csspart note - The note.
 * @cssprop --bk-period-nav-gap - Space between the parts of the row (default --bk-space-cluster).
 * @cssprop --bk-period-nav-range-fg - Colour of the range (default --bk-text).
 * @cssprop --bk-period-nav-range-size - Size of the range (default --bk-type-body).
 * @cssprop --bk-period-nav-range-weight - Weight of the range (default --bk-weight-medium).
 * @cssprop --bk-period-nav-note-fg - Colour of the note (default --bk-text-muted).
 * @cssprop --bk-period-nav-note-size - Size of the note (default --bk-type-small).
 *
 * @keyboard Tab - Move focus to the next enabled button.
 * @keyboard Enter - Follow the link of the focused button.
 * @a11y A `navigation` landmark named "Period navigation" (`label`). The buttons are links with an icon and the names "Previous period" and "Next period"; the arrows are hidden. At the newest period the next button is a native disabled button. The current button shows its name as text.
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on a link (primary button, no modifier key). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-period-nav
 */
export class BkPeriodNav extends BkElement {
  static properties = {
    previousHref: { attribute: "previous-href" },
    nextHref: { attribute: "next-href" },
    currentHref: { attribute: "current-href" },
    label: {},
    previousLabel: { attribute: "previous-label" },
    nextLabel: { attribute: "next-label" },
    currentLabel: { attribute: "current-label" },
    size: { reflect: true, useDefault: true },
  };

  /** Address of the previous period. Unset: the previous button is disabled. */
  declare previousHref: string | undefined;
  /** Address of the next period. Unset: the next button is disabled. */
  declare nextHref: string | undefined;
  /** Address of the current period. Unset: no button for the current period. */
  declare currentHref: string | undefined;
  /** Name of the landmark (default "Period navigation"). */
  declare label: string | undefined;
  /** Name of the previous button (default "Previous period"). */
  declare previousLabel: string | undefined;
  /** Name of the next button (default "Next period"). */
  declare nextLabel: string | undefined;
  /** Text of the current button (default "Current period"). */
  declare currentLabel: string | undefined;
  /** Size of the buttons: `sm`, `md` (default) or `lg`. */
  declare size: PeriodNavSize;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

  constructor() {
    super();
    this.size = "md";
  }

  static styles = [base, css`
    :host { display: block; }
    nav {
      display: flex; flex-wrap: wrap; align-items: center;
      gap: var(--bk-period-nav-gap, var(--bk-space-cluster));
    }
    .step { display: inline-flex; max-inline-size: 100%; align-items: center; gap: var(--bk-period-nav-gap, var(--bk-space-cluster)); }
    .range {
      color: var(--bk-period-nav-range-fg, var(--bk-text)); font-size: var(--bk-period-nav-range-size, var(--bk-type-body));
      font-weight: var(--bk-period-nav-range-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-body);
      font-variant-numeric: tabular-nums; text-wrap: balance;
    }
    .note {
      color: var(--bk-period-nav-note-fg, var(--bk-text-muted)); font-size: var(--bk-period-nav-note-size, var(--bk-type-small));
      line-height: var(--bk-line-height-body); flex: 1 1 auto;
    }
    .note[hidden] { display: none; }
    bk-icon:dir(rtl) { scale: -1 1; }
  `];

  private arrow(kind: "previous" | "next", href: string | undefined, label: string) {
    return html`<bk-button part=${kind} size=${this.size} variant="outline" label=${label} href=${ifDefined(href || undefined)} ?disabled=${!href}
      rel=${ifDefined(href ? (kind === "previous" ? "prev" : "next") : undefined)}>
      <bk-icon name=${kind === "previous" ? "chevron-left" : "chevron-right"} aria-hidden="true"></bk-icon>
    </bk-button>`;
  }

  render() {
    return html`<nav part="nav" aria-label=${this.label || this.i18n.t("periodNavLabel")}>
      <span class="step">
        ${this.arrow("previous", this.previousHref, this.previousLabel || this.i18n.t("periodPrevious"))}
        <span class="range" part="range"><slot></slot></span>
        ${this.arrow("next", this.nextHref, this.nextLabel || this.i18n.t("periodNext"))}
      </span>
      ${this.currentHref
        ? html`<bk-button part="current" size=${this.size} variant="outline" href=${this.currentHref}>${this.currentLabel || this.i18n.t("periodCurrent")}</bk-button>`
        : nothing}
      <span class="note" part="note" ?hidden=${!this.slots.has("note")}><slot name="note"></slot></span>
    </nav>`;
  }
}

define("bk-period-nav", BkPeriodNav);

declare global {
  interface HTMLElementTagNameMap { "bk-period-nav": BkPeriodNav; }
}
