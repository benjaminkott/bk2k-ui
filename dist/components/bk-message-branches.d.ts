import { LitElement } from "lit";
import "./bk-button.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "#bk/i18n/parts/en/components/bk-message-branches.js";
import "#bk/i18n/parts/de/components/bk-message-branches.js";
import "#bk/i18n/parts/load/components/bk-message-branches.js";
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
export declare class BkMessageBranches extends LitElement {
    static properties: {
        index: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        count: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
    };
    /** The version that shows, from 1. */
    index: number;
    /** The number of versions. */
    count: number;
    /** Accessible name of the group (default: i18n `branchesLabel`). */
    label: string | undefined;
    private i18n;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    private get clamped();
    /** Moves by `delta` versions like the user. It fires `change`. */
    step(delta: number): void;
    protected willUpdate(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-branches": BkMessageBranches;
    }
}
//# sourceMappingURL=bk-message-branches.d.ts.map