import { FormControl } from "../internal/form-control.js";
import "./bk-attachment.js";
import "./bk-icon.js";
import "./bk-button.js";
/** True if `file` matches an `accept` list like the native file input's (".pdf,image/*,text/plain"). */
export declare function acceptsFile(file: File, accept: string): boolean;
/** The upload state of one file, set with `setFileState()`. */
export interface FileUploadState {
    state: "uploading" | "done" | "failed";
    /** 0 to 1, for `uploading`. Unset: a spinner. */
    progress?: number;
    /** Why it failed (`failed`). */
    error?: string;
}
export interface FileRetryDetail {
    file: File;
}
/**
 * A drop zone for files with a button that opens the file dialog. The chosen files show as a list
 * below the zone, each with a remove button.
 *
 * ```html
 * <bk-input-file name="attachments" label="Attachments" accept="image/*,.pdf" multiple></bk-input-file>
 * ```
 *
 * Form-associated like a native `<input type="file">`: the files are the form value (each one
 * under `name` in the submitted `FormData`), `required` blocks the submit while no file is chosen,
 * form reset clears the list, a disabled `<fieldset>` disables it. The field leaves out files, dropped
 * or pasted, that do not match `accept`. Without `multiple` a new file replaces the chosen one; with it,
 * new files are added to the list. Read the files from `files`.
 *
 * With `folders` the zone takes folders too: a dropped folder gives all the files in it, and a
 * second button opens the folder dialog. Each file keeps its path below the folder
 * (`pathOf(file)`, "site/css/main.css"): the list shows it, and it is the file name in the
 * submitted `FormData`. `folders` takes many files, as `multiple` does.
 *
 * Show the upload of each file with `setFileState(file, { state, progress, error })`: the row then
 * takes the look of `<bk-attachment>` with a progress bar and the percentage; a failed file shows
 * its error and a retry button that fires `retry` (`event.detail.file`). The component does not
 * upload: the app does, and reports. `max-size` (bytes) marks a file that is larger as invalid,
 * with a message that names the size limit.
 *
 * The browse button is the control: it takes focus, opens the file dialog with Enter or Space and
 * carries the label. A click anywhere on the zone opens the dialog too. Paste files into the
 * focused control to add them.
 *
 * @slot - Prompt in the zone before the browse button (default: i18n `fileDropPrompt`).
 * @csspart field - Wrapper of label, zone, hint and list.
 * @csspart label - The visible label.
 * @csspart zone - The dashed drop zone.
 * @csspart browse - The button that opens the file dialog.
 * @csspart browse-folder - The button that opens the folder dialog (`folders`).
 * @csspart files - The list of chosen files.
 * @csspart file - One row of the list.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-file-bg - Zone background (default --bk-layer-sunken-bg).
 * @cssprop --bk-input-file-fg - Zone text colour (default --bk-text-muted).
 * @cssprop --bk-input-file-border - Zone border colour, dashed (default --bk-line-mid).
 * @cssprop --bk-input-file-hover-border - Zone border colour on hover (default --bk-line-hover).
 * @cssprop --bk-input-file-active-bg - Zone background while files are dragged over it (default --bk-accent-soft).
 * @cssprop --bk-input-file-active-border - Zone border colour while files are dragged over it, and on focus (default --bk-accent-solid).
 * @cssprop --bk-input-file-radius - Zone corner radius (default --bk-radius-control, else --bk-radius-md).
 * @cssprop --bk-input-file-padding-block - Space above and below the zone content (default from `size`: --bk-space-3, --bk-space-5, --bk-space-8).
 * @cssprop --bk-input-file-padding-inline - Space before and after the zone content (default from `size`: --bk-space-3, --bk-space-4, --bk-space-6).
 * @cssprop --bk-input-file-gap - Space between icon and prompt (default --bk-space-1).
 * @cssprop --bk-input-file-font-size - Zone text size (default from `size`: --bk-type-small, --bk-type-small, --bk-type-body).
 * @cssprop --bk-input-file-icon-size - Zone icon size (default from `size`: --bk-icon-md, --bk-icon-lg, 1.5 × --bk-icon-lg).
 * @cssprop --bk-input-file-icon-color - Zone icon colour (default: the text colour).
 * @cssprop --bk-input-file-browse-fg - Browse button text colour (default --bk-accent-text).
 * @cssprop --bk-input-file-list-gap - Space between the field and the list of files (default --bk-space-2).
 * @cssprop --bk-input-file-file-gap - Space between icon, name, size and button in a row (default --bk-space-2).
 * @cssprop --bk-input-file-file-meta - Size text colour in a row (default --bk-text-muted).
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires input - When the user adds or removes files.
 * @fires change - When the user adds or removes files.
 * @fires retry - The user activated the retry button of a failed file; `event.detail.file` is the file.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @tag bk-input-file
 * @keyboard Enter, Space - On the browse button: open the file picker.
 * @keyboard Tab - Move through the browse button and the remove button of each file.
 * @a11y The browse button has the name of the field and its own text. The file list is a named list. After a removal the focus moves to the next file, else to the browse button. A live region says the number of files after each change. Drop is an extra: the file picker does the same.
 */
export declare class BkInputFile extends FormControl {
    static properties: {
        name: {
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        required: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        invalid: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        validationText: {
            state: boolean;
        };
        externalLabel: {
            state: boolean;
        };
        optional: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        hint: {};
        accept: {};
        multiple: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        folders: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        maxSize: {
            type: NumberConstructor;
            attribute: string;
        };
        icon: {};
        size: {
            reflect: boolean;
        };
        browseLabel: {
            attribute: string;
        };
        folderLabel: {
            attribute: string;
        };
        files: {
            attribute: boolean;
        };
        dragging: {
            state: boolean;
        };
        announcement: {
            state: boolean;
        };
        uploads: {
            state: boolean;
        };
    };
    /** Visible label above the zone. */
    label: string;
    /** Help text below the zone, for example the allowed types and sizes. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** Allowed file types, as on the native input: extensions (`.pdf`), MIME types (`image/png`) or `type/*`. */
    accept: string;
    /** Allows more than one file. */
    multiple: boolean;
    /** Takes folders too: a dropped or chosen folder gives all its files, each with its path (`pathOf`). */
    folders: boolean;
    /** Largest allowed file in bytes. A larger file stays in the list and makes the field invalid (`rangeOverflow`) until the user removes it. Unset: no limit. */
    maxSize: number | undefined;
    /** Icon in the zone (default `upload`). */
    icon: string;
    /** Size of the zone (padding, text and icon): `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Text of the browse button (default: i18n `fileBrowse`). */
    browseLabel: string;
    /** Text of the button that opens the folder dialog (default: i18n `fileBrowseFolder`). */
    folderLabel: string;
    /** The chosen files, in the order they were added. */
    files: File[];
    private dragging;
    private announcement;
    private uploads;
    private i18n;
    /** The path of a file below the folder it came with. */
    private paths;
    private dragDepth;
    constructor();
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLButtonElement | null;
    protected formValue(): FormData | null;
    protected resetValue(): void;
    protected restoreValue(): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** Focuses the browse button. */
    focus(options?: FocusOptions): void;
    /** Opens the file dialog, like `showPicker()` of a native file input. */
    showPicker(): void;
    /** Opens the folder dialog (`folders`). */
    showFolderPicker(): void;
    /** The path of a file below the folder it came with ("site/css/main.css"); the name of a file that came alone. */
    pathOf(file: File): string;
    /** Adds files as if the user chose them (filtered by `accept`); fires `input` and `change`. */
    addFiles(list: Iterable<File>): void;
    /** The files of dropped entries, folders walked to the end. Each file gets its path below the dropped folder. */
    private walk;
    /**
     * Shows the upload of a file in its row (look of `<bk-attachment>`): `uploading` with `progress`
     * (0 to 1), `done`, or `failed` with `error` and a retry button. The file must be in `files`.
     * Does not fire `input` or `change`.
     */
    setFileState(file: File, state: FileUploadState | null): void;
    /** Removes one file; fires `input` and `change`. */
    removeFile(file: File): void;
    private commit;
    private onPick;
    private onZoneClick;
    private hasFiles;
    private onDragEnter;
    private onDragOver;
    private onDragLeave;
    private onDrop;
    private onPaste;
    private onRemove;
    private renderUpload;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-file": BkInputFile;
    }
}
//# sourceMappingURL=bk-input-file.d.ts.map