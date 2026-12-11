import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "../icons/set/add.js";
import "../icons/set/chevron-down.js";
import "../icons/set/delete.js";
import "#bk/i18n/parts/en/components/bk-code-diff.js";
import "#bk/i18n/parts/de/components/bk-code-diff.js";
import "#bk/i18n/parts/load/components/bk-code-diff.js";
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
 * unchanged lines around each change. Unchanged lines further away fold into a `gap`.
 */
export declare function lineDiff(before: string, after: string, context?: number): CodeDiffLine[];
/**
 * Changes to files as a diff. Each file has a heading (the path, cut at its start so the file name stays visible;
 * "new" or "deleted"; lines added and removed) and the changed lines with a few lines around them. Added
 * lines use the success tone, and removed lines use the danger tone.
 *
 * It is content for a message, a card or a dialog. Build `files` with `lineDiff(before, after)`.
 *
 * ```js
 * diff.files = [{ path: "src/app.ts", lines: lineDiff(oldText, newText) }];
 * ```
 *
 * The heading of each file is a disclosure button (`aria-expanded`) that shows and hides the lines of the file.
 * `collapsed` closes them at the start. Screen readers announce "added" or "removed" before each changed line.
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
 * @cssprop --bk-code-diff-line-padding-end - Space between line text and the end edge, also when a line wraps (default --bk-space-3).
 * @cssprop --bk-code-diff-max-height - Maximum height of the lines of a file before they scroll (default --bk-popup-height-md).
 * @cssprop --bk-code-diff-add-bg - Background of an added line (default --bk-success-soft).
 * @cssprop --bk-code-diff-add-fg - Sign and count colour of additions (default --bk-success-text).
 * @cssprop --bk-code-diff-del-bg - Background of a removed line (default --bk-danger-soft).
 * @cssprop --bk-code-diff-del-fg - Sign and count colour of removals (default --bk-danger-text).
 * @fires {ToggleEvent} toggle - The element fires a `ToggleEvent` when the user opens or closes a file. Read which file with `isOpen(index)`. The event does not bubble.
 * @a11y The heading of each file is a native button with `aria-expanded` that controls its lines. A screen reader announces "added" or "removed" before each changed line. The plus and minus signs and the counts are hidden from screen readers.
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
    /** The files are closed at the start: only their headings show. */
    collapsed: boolean;
    /** Indexes of the closed files. */
    private closed;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** Returns whether file `index` shows its lines. */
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