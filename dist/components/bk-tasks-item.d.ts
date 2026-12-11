import { LitElement, type PropertyValues } from "lit";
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
export type TasksItemState = "pending" | "running" | "waiting" | "done" | "error" | "skipped" | "cancelled";
/**
 * One task of a `<bk-tasks>` list: a job in a history, a step of a job, a background task of an app. A row shows the
 * state, the title, a description and a detail at its end (the duration). The row opens to show the output of the task.
 *
 * ```html
 * <bk-tasks-item state="done" heading="Install packages">
 *   <span slot="end">0:42</span>
 *   <bk-code variant="plain" line-numbers ansi>added 812 packages in 41s</bk-code>
 * </bk-tasks-item>
 * ```
 *
 * - `state`: `pending` (queued), `running` (a spinner), `waiting` (for the user, for example a review), `done`, `error`,
 *   `skipped` or `cancelled`. Each state has its own symbol. Screen readers read the state after the title (i18n
 *   `taskPending` … `taskCancelled`); `state-text` replaces it.
 * - The content (the default slot) is what the row opens to: the output as a `<bk-code variant="plain">`, or a
 *   `<bk-tasks>` with the steps of a job. A row without content does not open. It keeps the space of the chevron, so
 *   the details at the end are in one column.
 * - It is a disclosure (WAI-ARIA APG): the title is a button with `aria-expanded`. Click, Enter or Space toggles it.
 *   The app sets `open`, for example on the running step. The open row has a tint.
 * - `level` makes the title a heading of that level.
 *
 * It is content and has no surface: a row of a list.
 *
 * @slot - The output of the task, or its steps. The row opens to show it.
 * @slot description - Rich second line instead of `description`.
 * @slot end - A detail at the end of the row: a duration, a time, a chip.
 * @csspart row - The row: the symbol, the text, the end and the chevron.
 * @csspart symbol - The state symbol.
 * @csspart title - The title.
 * @csspart description - The second line.
 * @csspart end - The wrapper of the end slot.
 * @csspart content - The wrapper of the content.
 * @cssprop --bk-tasks-item-padding-block - Block padding of the row (default --bk-row-pad).
 * @cssprop --bk-tasks-item-padding-inline - Inline padding of the row and the content (default --bk-space-2).
 * @cssprop --bk-tasks-item-gap - Space between the symbol, the text, the end and the chevron (default --bk-space-2-5).
 * @cssprop --bk-tasks-item-radius - Corner radius of the row's tint (default --bk-radius-md).
 * @cssprop --bk-tasks-item-symbol-size - Size of the state symbol (default --bk-icon-md).
 * @cssprop --bk-tasks-item-fg - Title colour (default --bk-text).
 * @cssprop --bk-tasks-item-title-weight - Title weight (default --bk-weight-regular).
 * @cssprop --bk-tasks-item-description-fg - Colour of the second line (default --bk-text-muted).
 * @cssprop --bk-tasks-item-end-fg - Colour of the end (default --bk-text-muted).
 * @cssprop --bk-tasks-item-hover-bg - Background of the row under the pointer (default --bk-hover).
 * @cssprop --bk-tasks-item-pressed-bg - Background of the row while pressed (default --bk-pressed).
 * @cssprop --bk-tasks-item-open-bg - Background of the row of an open task (default --bk-selected).
 * @cssprop --bk-tasks-item-content-gap - Space between the row and its content (default --bk-space-2).
 * @cssprop --bk-tasks-item-done-fg - Symbol colour of `done` (default --bk-success-text).
 * @cssprop --bk-tasks-item-running-fg - Spinner colour of `running` (default --bk-accent-text).
 * @cssprop --bk-tasks-item-waiting-fg - Symbol colour of `waiting` (default --bk-attention-text).
 * @cssprop --bk-tasks-item-error-fg - Symbol colour of `error` (default --bk-danger-text).
 * @cssprop --bk-tasks-item-muted-fg - Symbol colour of `pending`, `skipped` and `cancelled` (default --bk-text-muted).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` when the user opens or closes the task. Does not bubble.
 *
 * @tag bk-tasks-item
 */
export declare class BkTasksItem extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        state: {
            reflect: boolean;
            useDefault: boolean;
        };
        heading: {};
        description: {};
        level: {
            type: NumberConstructor;
        };
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        stateText: {
            attribute: string;
        };
    };
    /** `pending` (default), `running`, `waiting`, `done`, `error`, `skipped` or `cancelled`. */
    state: TasksItemState;
    /** The title of the task. */
    heading: string;
    /** Second line under the title: a time, a result. */
    description: string;
    /** Makes the title a heading of this level. Unset: plain text. */
    level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
    /** Shows the content. */
    open: boolean;
    /** Replaces the state word that screen readers read after the title. */
    stateText: string;
    private i18n;
    private slots;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** Opens or closes the task (default: toggles it) as the user does. Fires `toggle`. */
    toggle(open?: boolean): void;
    private symbol;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tasks-item": BkTasksItem;
    }
}
//# sourceMappingURL=bk-tasks-item.d.ts.map