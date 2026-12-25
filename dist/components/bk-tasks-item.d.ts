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
export type { NavigateDetail } from "../internal/link.js";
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
 *   the details at the end are in one column. A list of jobs in which no row opens has no such space (see `<bk-tasks>`).
 * - It is a disclosure (WAI-ARIA APG): the title is a button with `aria-expanded`. Click, Enter or Space toggles it.
 *   The app sets `open`, for example on the running step. The open row has a tint.
 * - `level` makes the title a heading of that level.
 *
 * **Running jobs.** A row can show a thumbnail (`start`), a bar (`progress`) and its own buttons (`actions`). The bar is under
 * the title and the description. The buttons are at the end of the row, after the detail. When the row is too narrow for the text
 * and the buttons, the buttons move below the text. The ends of the rows stay on one edge. The control of the row is a layer
 * under its content, so the buttons are not inside it.
 *
 * ```html
 * <bk-tasks-item state="running" heading="Render plate A">
 *   <img slot="start" src="/plate.jpg" alt="">
 *   <span slot="end">40 %</span>
 *   <bk-progress slot="progress" size="sm" label="Render plate A" hide-label value="40"></bk-progress>
 *   <bk-button slot="actions" size="sm" variant="soft" label="Cancel render of plate A" icon="close"></bk-button>
 * </bk-tasks-item>
 * ```
 *
 * - A `<bk-progress>` without `value` is for a task of unknown length.
 * - A queued job is `pending`. The app writes its place in the queue in `description` ("2nd in the queue").
 * - A failed job is `error`. The app writes the reason in `description` and puts "Retry" in `actions`.
 * - A row that has had a `progress` or `actions` content announces each change of `state` to screen readers: the title and the
 *   state word. It does not announce the values of the bar. Rows without them announce nothing.
 * - Give each button a name with the name of the job, because the buttons of all rows look the same.
 *
 * **Open a row.** With `href` the row is a link. When such a row has content, the chevron is a button of its own that
 * opens it. With `clickable` the row is a button that fires `open`, for example to show the job in a `<bk-dialog>`. The buttons in
 * `actions` do not fire it. `href` has priority: the link wins. A row with content stays a disclosure, and `clickable` has no
 * effect on it. A `clickable` row has no chevron.
 *
 * **One line.** `overflow="ellipsis"` keeps the title and the description on one line each, and they end in an ellipsis. So a
 * job row stays low in a narrow panel. Screen readers read the full text. The pointer on a row with a cut text shows it as a
 * tooltip. A touch screen has no hover: give an error reason also in a place that the user can open, for example the content
 * of the row or the dialog of a `clickable` row.
 *
 * It is content and has no surface: a row of a list.
 *
 * @slot - The output of the task, or its steps. The row opens to show it.
 * @slot description - Rich second line instead of `description`.
 * @slot end - A detail at the end of the row: a duration, a time, a chip. Put no controls here: it is inside the control of the row.
 * @slot start - A thumbnail between the symbol and the title: an `<img>` or a `<bk-picture>` in a fixed box, or a `<bk-logo>` or `<bk-avatar>`.
 * @slot progress - A `<bk-progress>` under the title and the description. It needs a `label`; `hide-label` hides it.
 * @slot actions - Buttons of the task (cancel, retry, open) at the end of the row, after the detail.
 * @csspart row - The row: the symbol, the text, the end and the chevron.
 * @csspart symbol - The state symbol.
 * @csspart title - The title.
 * @csspart description - The second line.
 * @csspart end - The wrapper of the end slot.
 * @csspart content - The wrapper of the content.
 * @csspart start - The wrapper of the thumbnail.
 * @csspart progress - The wrapper of the `progress` slot.
 * @csspart actions - The wrapper of the `actions` slot.
 * @csspart toggle - The chevron button of a row with `href` and content.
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
 * @cssprop --bk-tasks-item-media-size - Height of an `<img>` or `<bk-picture>` in `start` (default --bk-control-md).
 * @cssprop --bk-tasks-item-media-ratio - Aspect ratio of the box of the image, width / height (default 1). The image fills the box.
 * @cssprop --bk-tasks-item-media-radius - Corner radius of the image (default --bk-radius-md).
 * @cssprop --bk-tasks-item-media-bg - Background of the box while the image loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-tasks-item-progress-min - Width of the text and the bar before the buttons move below them (default 0.8 of --bk-measure-min, 0.4 of it with `overflow="ellipsis"`).
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link of a row with `href`; `detail.href` is the resolved address. It bubbles, is composed and is cancelable.
 * @fires {Event} open - The user activates a `clickable` row (click, Enter, Space). Does not bubble.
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
        href: {};
        clickable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        overflow: {
            reflect: boolean;
        };
        target: {};
        rel: {};
        download: {};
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
    /** Makes the row a link. */
    href: string | undefined;
    /** Makes the row a button that fires `open`. `href` has priority, and a row with content stays a disclosure. */
    clickable: boolean;
    /** `ellipsis`: the title and the description each stay on one line and end in an ellipsis. It has the same name and value as `bk-text`. Unset: they wrap. */
    overflow: "ellipsis" | undefined;
    /** Link target. The item passes it to the inner `<a>` when `href` is set. */
    target: string | undefined;
    /** Link `rel`. The item passes it to the inner `<a>` when `href` is set. */
    rel: string | undefined;
    /** File name for a download. The item passes it to the inner `<a>` when `href` is set. */
    download: string | undefined;
    private i18n;
    private slots;
    private internals;
    private links;
    /** The row has had a bar or buttons: it is a job, and it announces its changes of state. */
    private job;
    /** The row has had a thumbnail, a bar or buttons. The app can remove them when the job ends: the columns stay. */
    private media;
    /** The control is a layer under the content of the row. It stays so, because a change of the structure moves the slots. */
    private layered;
    /** The focus was on the control when the structure of the row changed. */
    private refocus;
    constructor();
    /** The row is a button that fires `open`: `clickable`, and neither a link nor a disclosure. */
    private get opens();
    /** A cut title or description is in the `title` of the part under the pointer, as in `bk-text`. The row measures on hover only. */
    private offerFullText;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** What the row needs from the columns of its list. @internal */
    get columns(): {
        chevron: boolean;
        job: boolean;
        button: boolean;
    };
    private word;
    /** Opens or closes the task (default: toggles it) as the user does. Fires `toggle`. */
    toggle(open?: boolean): void;
    private activate;
    private symbol;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tasks-item": BkTasksItem;
    }
}
//# sourceMappingURL=bk-tasks-item.d.ts.map