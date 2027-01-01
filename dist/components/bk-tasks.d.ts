import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * A list of tasks with their state: the history of the jobs of an app, the steps of one job, the background tasks of
 * an app. Each `<bk-tasks-item>` is a row that opens to show the output of the task. It is content and has no surface.
 *
 * ```html
 * <bk-tasks label="Jobs" divided>
 *   <bk-tasks-item state="running" heading="Deploy to staging" description="Started 2 minutes ago" open>
 *     <span slot="end">2:00</span>
 *     <bk-tasks label="Steps">
 *       <bk-tasks-item state="done" heading="Install packages"><span slot="end">0:42</span></bk-tasks-item>
 *       <bk-tasks-item state="running" heading="Run migrations" open>
 *         <span slot="end">0:08</span>
 *         <bk-code variant="plain" line-numbers ansi live>…</bk-code>
 *       </bk-tasks-item>
 *     </bk-tasks>
 *   </bk-tasks-item>
 * </bk-tasks>
 * ```
 *
 * `divided` draws a hairline between the rows (a history). Without it the rows have no line between them
 * (the steps of one job). A list in the content of a row starts under the title of the row. Its symbols, details
 * and chevrons are in line with those of the row.
 *
 * For running jobs, a row also has a thumbnail, a bar and its own buttons (see `<bk-tasks-item>`). The list works inline,
 * in a `<bk-popover>` and in a `<bk-toast>`. The rows keep a column for the chevrons, so their ends are on one edge. A list of
 * such jobs or of `clickable` rows in which no row has content does not have this column.
 *
 * The element is a list for assistive technology. Arrow Down and Arrow Up move between the rows that are a button or a link. Home and
 * End move to the first and the last row. The app decides which rows are open.
 *
 * @slot - `<bk-tasks-item>` elements.
 * @cssprop --bk-tasks-divider - Hairline between the rows with `divided` (default --bk-line).
 * @cssprop --bk-tasks-inset - Space between a hairline and the tint of a row with `divided` (default --bk-space-1).
 * @keyboard ArrowDown, ArrowUp - Move to the next or previous row that is a button or a link.
 * @keyboard Home, End - Move to the first or last row that is a button or a link.
 * @keyboard Enter, Space - Open or close a row with content. A `clickable` row fires `open`.
 * @a11y The list has the role `list` and each task has the role `listitem`. The title of a task with content is a button with
 * `aria-expanded`. A `clickable` task is a button. Screen readers read the state after the title.
 *
 * @tag bk-tasks
 */
export declare class BkTasks extends BkElement {
    static properties: {
        label: {};
        divided: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Accessible name of the list (alternative: `aria-label`). */
    label: string;
    /** A hairline between the rows. */
    divided: boolean;
    private internals;
    constructor();
    connectedCallback(): void;
    /** Removes the column of the chevrons from a list of jobs or of `clickable` rows in which no row has content. A nested list keeps the columns of its row. @internal */
    updateColumns(): void;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    private get rows();
    private onKeydown;
    /** The places of the rows at the last change of the list. */
    private places;
    private onSlot;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tasks": BkTasks;
    }
}
//# sourceMappingURL=bk-tasks.d.ts.map