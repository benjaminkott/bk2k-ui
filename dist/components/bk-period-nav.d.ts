import { LitElement } from "lit";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "#bk/i18n/parts/en/components/bk-period-nav.js";
import "#bk/i18n/parts/de/components/bk-period-nav.js";
import "#bk/i18n/parts/load/components/bk-period-nav.js";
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
export declare class BkPeriodNav extends LitElement {
    static properties: {
        previousHref: {
            attribute: string;
        };
        nextHref: {
            attribute: string;
        };
        currentHref: {
            attribute: string;
        };
        label: {};
        previousLabel: {
            attribute: string;
        };
        nextLabel: {
            attribute: string;
        };
        currentLabel: {
            attribute: string;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Address of the previous period. Unset: the previous button is disabled. */
    previousHref: string | undefined;
    /** Address of the next period. Unset: the next button is disabled. */
    nextHref: string | undefined;
    /** Address of the current period. Unset: no button for the current period. */
    currentHref: string | undefined;
    /** Name of the landmark (default "Period navigation"). */
    label: string | undefined;
    /** Name of the previous button (default "Previous period"). */
    previousLabel: string | undefined;
    /** Name of the next button (default "Next period"). */
    nextLabel: string | undefined;
    /** Text of the current button (default "Current period"). */
    currentLabel: string | undefined;
    /** Size of the buttons: `sm`, `md` (default) or `lg`. */
    size: PeriodNavSize;
    private i18n;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    private arrow;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-period-nav": BkPeriodNav;
    }
}
//# sourceMappingURL=bk-period-nav.d.ts.map