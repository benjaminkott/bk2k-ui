import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "./bk-bar.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-progress.js";
import "./bk-sortable.js";
import "./bk-spinner.js";
import "../icons/set/add.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/error.js";
import "../icons/set/image.js";
import "../icons/set/refresh.js";
import "../icons/set/remove.js";
import "../icons/set/upload.js";
import "#bk/i18n/parts/en/components/bk-input-file.js";
import "#bk/i18n/parts/de/components/bk-input-file.js";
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
export interface FileSelectDetail {
    file: File;
}
/** Where added files come from: a drop on the zone, a paste, the file dialog, or `addFiles()` of the app. */
export type FileAddSource = "drop" | "paste" | "browse" | "api";
/** Detail of the `add` event: the files that the field adds, and where they come from. */
export interface FileAddDetail {
    files: File[];
    source: FileAddSource;
}
/** How the field shows the chosen files: rows below the zone, or tiles in place of the zone. */
export type FileVariant = "list" | "tiles";
/** Where the field receives pasted files from: only while it has the focus, or from the whole page. */
export type FilePasteScope = "focus" | "page";
/**
 * A drop zone for files with a button that opens the file dialog. The chosen files show as a list
 * below the zone. Each row shows a thumbnail of an image or the icon of the file, the name, the size
 * and a remove button.
 *
 * ```html
 * <bk-input-file name="attachments" label="Attachments" accept="image/*,.pdf" multiple></bk-input-file>
 * ```
 *
 * Form-associated like a native `<input type="file">`: the files are the form value (each one
 * under `name` in the submitted `FormData`), `required` blocks the submit while no file is chosen,
 * form reset clears the list, a disabled `<fieldset>` disables it. The field ignores dropped
 * or pasted files that do not match `accept`. Without `multiple` a new file replaces the chosen one; with it,
 * the field adds new files to the list. Read the files from `files`.
 *
 * With `folders` the zone accepts folders too: a dropped folder adds all the files in it, and a
 * second button opens the folder dialog. Each file keeps its path below the folder
 * (`pathOf(file)`, "site/css/main.css"): the list shows it, and it is the file name in the
 * submitted `FormData`. `folders` allows many files, as `multiple` does.
 *
 * Show the upload of each file with `setFileState(file, { state, progress, error })`. The row keeps
 * its look: a bar along its bottom edge and the percentage show the progress. A failed file shows
 * its error and a retry button that fires `retry` (`event.detail.file`). The component does not
 * upload: the app uploads and reports.
 *
 * The thumbnail of an image is a button that fires `select` (`event.detail.file`): show the image,
 * for example in a `<bk-lightbox>`. The component makes the thumbnail from the file in the browser
 * and releases it when the file leaves the list. An image that the browser cannot show keeps the icon. `max-size` (bytes) marks a larger file as invalid,
 * with a message that shows the size limit.
 *
 * The browse button is the control: it receives focus, opens the file dialog with Enter or Space, and
 * has the label. A click anywhere on the zone opens the dialog too.
 *
 * Paste files into the focused field to add them. With `paste="page"` the field accepts the files of
 * a paste anywhere on the page. A paste into a text field stays there when the clipboard also contains
 * text. Set `paste="page"` on one field on a page only. A pasted picture without a file name gets
 * a name from its type ("pasted.png").
 *
 * `max-files` limits the number of files with `multiple`. The field accepts only as many files as it
 * has free places, and it announces the files that it ignores. With `multiple` a footer below the
 * list shows the number of files and a button that removes all of them.
 *
 * `variant="tiles"` shows the chosen files as square tiles in place of the zone, for a set of
 * images. An add tile after them opens the file dialog, and the tiles still accept dropped and pasted
 * files. When `max-files` is reached, the add tile and the actions disappear. With `sortable` the user
 * can put the tiles in a different order. The number on each tile shows its position and is the
 * handle of `<bk-sortable>`: drag it, use the arrow keys, or click it for a menu of moves.
 *
 * Put other sources of files in the `actions` slot as `<button type="button">` elements, for example
 * a button that opens a gallery of the app. The field styles them like its browse button. The
 * app passes the chosen files to `addFiles()`. `accept` and `max-files` apply to them too.
 *
 * Put a preview of the chosen file in the `preview` slot, for example a picture, a 3D viewer or a crop
 * tool. The zone then shows the preview in place of its icon, with the prompt, the browse button and
 * the actions in a row below it. The field shows no list and no tiles: the app shows the files and
 * uploads them. The zone still accepts dropped and pasted files, and fires `input` and `change`.
 * Without `multiple` a new file replaces the chosen one. A click on the preview does not open the
 * file dialog. To show the empty zone again, remove the preview and set `files = []`
 * (a form reset clears `files` too).
 *
 * ```html
 * <bk-input-file name="image" label="Image" accept="image/*">
 *   <img slot="preview" src="blob:…" alt="The chosen image">
 * </bk-input-file>
 * ```
 *
 * @slot - Prompt in the zone before the browse button (default: i18n `fileDropPrompt`).
 * @slot actions - Other sources of files after the browse button: `<button type="button">` elements, in the look of the browse button.
 * @slot preview - A preview of the chosen file in the zone, in place of the icon (a picture, a viewer, a crop tool). The field then shows no list and no tiles.
 * @csspart field - Wrapper of label, zone, hint and list.
 * @csspart label - The visible label.
 * @csspart zone - The dashed drop zone.
 * @csspart preview - The area of the `preview` slot in the zone.
 * @csspart browse - The button that opens the file dialog.
 * @csspart browse-folder - The button that opens the folder dialog (`folders`).
 * @csspart files - The list of chosen files.
 * @csspart tiles - The area of the tiles (`variant="tiles"`).
 * @csspart tile - One tile.
 * @csspart position - The number on a tile that moves it (`sortable`).
 * @csspart add - The add tile that opens the file dialog.
 * @csspart footer - The row below the list with the number of files and the remove-all button (`multiple`).
 * @csspart remove-all - The button that removes all files.
 * @csspart file - One row of the list.
 * @csspart thumb - The thumbnail button of an image in a row.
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
 * @cssprop --bk-input-file-preview-gap - Space between the preview and the row of the browse button (default --bk-space-2).
 * @cssprop --bk-input-file-font-size - Zone text size (default from `size`: --bk-type-small, --bk-type-small, --bk-type-body).
 * @cssprop --bk-input-file-icon-size - Zone icon size (default from `size`: --bk-icon-md, --bk-icon-lg, 1.5 × --bk-icon-lg).
 * @cssprop --bk-input-file-icon-color - Zone icon colour (default: the text colour).
 * @cssprop --bk-input-file-browse-fg - Browse button text colour (default --bk-accent-text).
 * @cssprop --bk-input-file-list-gap - Space between the field and the list of files (default --bk-space-2).
 * @cssprop --bk-input-file-file-gap - Space between the rows, and between thumbnail, text and buttons in a row (default --bk-space-2).
 * @cssprop --bk-input-file-file-bg - Background of a row (default --bk-layer-sunken-bg).
 * @cssprop --bk-input-file-file-border - Border colour of a row (default --bk-line).
 * @cssprop --bk-input-file-file-failed-border - Border colour of a failed row (default --bk-danger-solid).
 * @cssprop --bk-input-file-file-padding - Space between the edge of a row and its content (default --bk-space-1-5).
 * @cssprop --bk-input-file-file-meta - Colour of the size and the percentage in a row (default --bk-text-muted).
 * @cssprop --bk-input-file-thumb-size - Size of the thumbnail or icon box in a row (default --bk-control-md).
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {CustomEvent<FileAddDetail>} add - Before the field adds files. `event.detail.files` are the files of this action (after `accept` and `max-files`), and `event.detail.source` says where they come from: `drop`, `paste`, `browse` or `api` (`addFiles()`). Cancel it to add nothing. Then `input` and `change` follow.
 * @fires {Event} input - When the user adds or removes files.
 * @fires {Event} change - When the user adds or removes files.
 * @fires {CustomEvent<FileRetryDetail>} retry - The user activates the retry button of a failed file; `event.detail.file` is the file.
 * @fires {CustomEvent<FileSelectDetail>} select - The user activates the thumbnail of an image; `event.detail.file` is the file.
 * @cssprop --bk-input-file-tile-size - Width and height of a tile (default 2 × --bk-control-lg).
 * @cssprop --bk-input-file-tile-gap - Space between the tiles (default --bk-space-2).
 * @cssprop --bk-input-file-count-fg - Colour of the number of files in the footer (default --bk-text-muted).
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-file
 * @keyboard Enter, Space - On the browse button: open the file picker.
 * @keyboard Tab - Move through the browse button and the thumbnail, retry and remove buttons of each file.
 * @keyboard Space, Enter - On the number of a tile (`sortable`): pick the tile up; then drop it.
 * @keyboard ←, → - With a tile picked up: move it. The arrows follow the writing direction.
 * @a11y The browse button has the name of the field and its own text. The file list is a named list. The thumbnail button, the progress bar and the retry and remove buttons name the file. An error is visible text in the row. After a removal the focus moves to the next file, else to the browse button. A live region announces the number of files after each change. Drop is an extra: the file picker does the same.
 */
export declare class BkInputFile extends FormControl {
    static properties: {
        name: {
            reflect: boolean;
            useDefault: boolean;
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
        maxFiles: {
            type: NumberConstructor;
            attribute: string;
        };
        paste: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        sortable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        icon: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        browseLabel: {
            attribute: string;
        };
        folderLabel: {
            attribute: string;
        };
        files: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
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
    /** Marks the field as one that can stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** Allowed file types, as on the native input: extensions (`.pdf`), MIME types (`image/png`) or `type/*`. */
    accept: string;
    /** Allows more than one file. */
    multiple: boolean;
    /** Accepts folders too: a dropped or chosen folder adds all its files, each with its path (`pathOf`). */
    folders: boolean;
    /** Largest allowed file in bytes. A larger file stays in the list and makes the field invalid (`rangeOverflow`) until the user removes it. Unset: no limit. */
    maxSize: number | undefined;
    /** Most files with `multiple`. The field ignores the files that do not fit. Unset: no limit. */
    maxFiles: number | undefined;
    /** Where the field receives pasted files from: `focus` (default) while it has the focus, `page` from a paste anywhere on the page. */
    paste: FilePasteScope;
    /** `list` (default): rows below the zone. `tiles`: square tiles in place of the zone. */
    variant: FileVariant;
    /** With `variant="tiles"`: the user can put the tiles in a different order. Each tile shows its position. */
    sortable: boolean;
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
    private slots;
    /** The path of a file below the folder it came with. */
    private paths;
    private dragDepth;
    /** Object URLs of the thumbnails, one for each image in `files`. */
    private previews;
    /** Images that the browser cannot show (HEIC, for example): the row shows the icon. */
    private broken;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<this>): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Makes a thumbnail URL for each new image and releases the URLs of the files that left the list. */
    private syncPreviews;
    protected get control(): HTMLElement | null;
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
    /**
     * Adds files as if the user chose them; fires `add`, then `input` and `change`. The field ignores files that
     * do not match `accept` and, with `max-files`, the files that do not fit. `source` is the source in the `add`
     * event (default `api`). Returns the added files: none when the app cancels `add`.
     */
    addFiles(list: Iterable<File>, source?: FileAddSource): File[];
    /** Puts `next` in the place of `file`, for example an image that the user cropped; fires `input` and `change`. */
    replaceFile(file: File, next: File): void;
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
    /** A paste anywhere on the page (`paste="page"`). A field or a text box that received the paste first cancels it. */
    /** Listens on the page only with `paste="page"`. */
    private listen;
    private onPagePaste;
    /** A tile moved (`sortable`). The list announces the move itself. */
    private onReorder;
    private onRemoveAll;
    private onRemove;
    private renderFile;
    private renderTile;
    /** The tiles in place of the zone (`variant="tiles"` with files), with the add tile and the actions. */
    private renderTiles;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-file": BkInputFile;
    }
}
//# sourceMappingURL=bk-input-file.d.ts.map