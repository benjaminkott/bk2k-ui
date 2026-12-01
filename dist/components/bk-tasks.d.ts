import { LitElement, type PropertyValues } from "lit";
/**
 * A list of tasks with their state: the history of the jobs of an app, the steps of one job, the background tasks of
 * an app. Each `<bk-tasks-item>` is a row that opens to what the task wrote. Content without a surface.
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
 * `divided` draws a hairline between the rows (a history). Without it the rows follow each other without a line
 * (the steps of one job). A list in the content of a row starts under the title of the row. Its symbols, details
 * and chevrons line up with the row's.
 *
 * The list is a list for assistive technology. Arrow Down and Arrow Up move between the rows that open, Home and
 * End go to the first and the last one. The app decides which rows stand open.
 *
 * @slot - `<bk-tasks-item>` elements.
 * @cssprop --bk-tasks-divider - Hairline between the rows with `divided` (default --bk-line).
 * @cssprop --bk-tasks-inset - Space between a hairline and the tint of a row with `divided` (default --bk-space-1).
 * @keyboard ArrowDown, ArrowUp - Move to the next or previous row that opens.
 * @keyboard Home, End - Move to the first or last row that opens.
 * @keyboard Enter, Space - Open or close the row.
 * @a11y The list has the role `list` and each task `listitem`. The title of a task with content is a button with
 * `aria-expanded`; screen readers hear the state after the title.
 *
 * @tag bk-tasks
 */
export declare class BkTasks extends LitElement {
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
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    private get rows();
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tasks": BkTasks;
    }
}
//# sourceMappingURL=bk-tasks.d.ts.map