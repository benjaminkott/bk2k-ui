import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "../icons/set/add.js";
import "../icons/set/chevron-down.js";
import "../icons/set/delete.js";
/** One line of a diff: added, removed, unchanged context, or the gap between two hunks. */
export interface CodeDiffLine {
    type: "add" | "del" | "ctx" | "gap";
    text: string;
}
/** The change to one file. `added` and `removed` are counted from `lines` when left out. */
export interface CodeDiffFile {
    path: string;
    kind?: "add" | "delete" | "update";
    lines: CodeDiffLine[];
    added?: number;
    removed?: number;
}
/**
 * The lines that changed from `before` to `after` (longest common subsequence), with `context`
 * unchanged lines around each change; unchanged lines further away fold into a `gap`.
 */
export declare function lineDiff(before: string, after: string, context?: number): CodeDiffLine[];
/**
 * Changes to files as a diff: per file a heading (the path, cut at its start so the file name stays;
 * "new" or "deleted"; lines added and removed) and the changed lines with a few around them, added
 * lines tinted in the success tone, removed ones in the danger tone.
 *
 * Content: it sits in a message, a card or a dialog. Build `files` with `lineDiff(before, after)`.
 *
 * ```js
 * diff.files = [{ path: "src/app.ts", lines: lineDiff(oldText, newText) }];
 * ```
 *
 * Each file's heading is a disclosure button (`aria-expanded`) that shows and hides its lines;
 * `collapsed` starts them closed. Screen readers hear "added" / "removed" before each changed line.
 *
 * i18n keys: `diffNew`, `diffDeleted`, `diffAdded`, `diffRemoved`, `diffCounts`, `diffNoChanges`.
 *
 * @tag bk-code-diff
 * @csspart file - The box of one file.
 * @csspart heading - The heading button of a file.
 * @csspart lines - The lines of a file.
 * @cssprop --bk-code-diff-bg - Background of a file (default --bk-layer-sunken-bg).
 * @cssprop --bk-code-diff-border - Border of a file (default --bk-line).
 * @cssprop --bk-code-diff-radius - Corner radius of a file (default --bk-radius-md).
 * @cssprop --bk-code-diff-font-size - Size of the lines (default --bk-text-sm).
 * @cssprop --bk-code-diff-max-height - Highest a file's lines grow before they scroll (default --bk-popup-height-md).
 * @cssprop --bk-code-diff-add-bg - Background of an added line (default --bk-success-soft).
 * @cssprop --bk-code-diff-add-fg - Sign and count colour of additions (default --bk-success-text).
 * @cssprop --bk-code-diff-del-bg - Background of a removed line (default --bk-danger-soft).
 * @cssprop --bk-code-diff-del-fg - Sign and count colour of removals (default --bk-danger-text).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` when the user opens or closes a file (read which with `isOpen(index)`). Does not bubble.
 * @a11y The heading of each file is a native button with `aria-expanded` that controls its lines. A screen reader hears "added" or "removed" before each changed line; the plus and minus signs and the counts are hidden from it.
 */
export declare class BkCodeDiff extends LitElement {
    static properties: {
        files: {
            attribute: boolean;
        };
        collapsed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        closed: {
            state: boolean;
        };
    };
    /** The files and their lines. */
    files: CodeDiffFile[];
    /** Files start closed: only their headings show. */
    collapsed: boolean;
    /** Indexes of the closed files. */
    private closed;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** Whether file `index` shows its lines. */
    isOpen(index: number): boolean;
    private toggle;
    private counts;
    render(): import("lit-html").TemplateResult<1>[];
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-code-diff": BkCodeDiff;
    }
}
//# sourceMappingURL=bk-code-diff.d.ts.map