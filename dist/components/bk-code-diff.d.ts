import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/add.js";
import "../icons/set/chevron-down.js";
import "../icons/set/delete.js";
import "../icons/set/update.js";
import "#bk/i18n/parts/en/components/bk-code-diff.js";
import "#bk/i18n/parts/de/components/bk-code-diff.js";
/** One line of a diff: added, removed, unchanged context, or the gap between two hunks. */
export interface CodeDiffLine {
    type: "add" | "del" | "ctx" | "gap";
    text: string;
}
/** The change to one file. `added` and `removed` are counted from `lines` when left out. */
export interface CodeDiffFile {
    path: string;
    kind?: "add" | "delete" | "update" | "rename";
    /** Unset: the app has not loaded the lines. The file starts closed, and `loadfile` asks for them when it opens. */
    lines?: CodeDiffLine[];
    added?: number;
    removed?: number;
    /** A remark below the lines, for example that the change is longer than what shows. */
    note?: string;
    /** Why the lines could not be loaded. It shows instead of them, with a button that asks again. */
    error?: string;
}
/** `detail` of `loadfile`. */
export interface CodeDiffLoadDetail {
    file: CodeDiffFile;
    index: number;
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
 * `collapsed` closes them at the start. A file that the user opened or closed stays so when `files` changes. Screen readers announce "added" or "removed" before each changed line.
 *
 * **Lines on demand.** A change to many files does not load every file at once. Leave out `lines`: the file starts closed, and
 * `loadfile` fires when the user opens it. Set `files` again with the lines, or with an `error`. Without known
 * counts the heading shows none.
 *
 * ```js
 * diff.files = [{ path: "src/app.ts" }, { path: "src/main.ts" }];
 * diff.addEventListener("loadfile", async (e) => {
 *   const lines = await load(e.detail.file.path);
 *   diff.files = diff.files.map((f) => (f.path === e.detail.file.path ? { ...f, lines } : f));
 * });
 * ```
 *
 * **A file that has no lines** (an image, a binary file): put content with `slot="file-<index>"` in the element. It shows
 * in place of the lines, for example a `<bk-image-compare>`.
 *
 * i18n keys: `diffNew`, `diffDeleted`, `diffRenamed`, `diffAdded`, `diffRemoved`, `diffCounts`, `diffNoChanges`, `diffRetry`, `loading`.
 *
 * @tag bk-code-diff
 * @slot file-{index} - Content in place of the lines of the file with this index (from 0), for example the two versions of an image.
 * @csspart file - The box of one file.
 * @csspart heading - The heading button of a file.
 * @csspart lines - The lines of a file.
 * @csspart note - The remark below the lines.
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
 * @fires {CustomEvent<CodeDiffLoadDetail>} loadfile - The user opens a file without `lines`, or asks again after an `error`. `detail` is `{ file, index }`. Bubbles, composed.
 * @a11y The heading of each file is a native button with `aria-expanded` that controls its lines. A screen reader announces "added" or "removed" before each changed line. The plus and minus signs and the counts are hidden from screen readers.
 */
export declare class BkCodeDiff extends BkElement {
    static properties: {
        files: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        collapsed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        chosen: {
            state: boolean;
        };
    };
    /** The files and their lines. */
    files: CodeDiffFile[];
    /** The files are closed at the start: only their headings show. */
    collapsed: boolean;
    /** What the user chose, by path: open or closed. A file that is not in it has its start state. */
    private chosen;
    private slots;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** Returns whether file `index` shows its lines. */
    isOpen(index: number): boolean;
    /** The app has neither the lines nor other content for the file. */
    private isPending;
    private toggle;
    private load;
    private counts;
    render(): import("lit-html").TemplateResult<1>[];
    private renderPending;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-code-diff": BkCodeDiff;
    }
}
//# sourceMappingURL=bk-code-diff.d.ts.map