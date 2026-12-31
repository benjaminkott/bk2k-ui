import { css, html, isServer, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { repeat } from "lit/directives/repeat.js";
import { LocalizeController } from "../i18n.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { formatBytes } from "../format.js";
import { formatPercent } from "../internal/intl.js";
import { describedBy, fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { SlotController } from "../internal/slots.js";
import { base, fieldStyles, fieldWidth } from "../internal/styles.js";
import "./bk-bar.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-progress.js";
import "./bk-sortable.js";
import "./bk-spinner.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/error.js";
import "../icons/set/image.js";
import "../icons/set/refresh.js";
import "../icons/set/remove.js";
import "../icons/set/upload.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-file.js";
import "#bk/i18n/parts/de/components/bk-input-file.js";
// end of texts

/** True if `file` matches an `accept` list like the native file input's (".pdf,image/*,text/plain"). */
export function acceptsFile(file: File, accept: string) {
  const rules = accept.split(",").map((r) => r.trim().toLowerCase()).filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return rules.some((r) => r.startsWith(".") ? name.endsWith(r) : r.endsWith("/*") ? type.startsWith(r.slice(0, -1)) : type === r);
}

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

/** True if the paste goes to a text field: it has the focus and the clipboard contains text too. */
function pasteIsText(e: ClipboardEvent) {
  const target = e.composedPath()[0] as HTMLElement | undefined;
  const tag = target?.tagName?.toLowerCase();
  const field = tag === "textarea" || tag === "input" || !!target?.isContentEditable;
  return field && !!e.clipboardData?.types.includes("text/plain");
}

/**
 * The files of a paste. A file copied in a file manager is in `files`; a copied picture (a
 * screenshot, "Copy image") can be only an item. The function gives a file without a name a name from its type.
 */
function pastedFiles(data: DataTransfer | null): File[] {
  if (!data) return [];
  const found = [...data.files];
  if (!found.length) {
    for (const item of [...data.items]) {
      const f = item.kind === "file" ? item.getAsFile() : null;
      if (f) found.push(f);
    }
  }
  return found.map((f) => f.name ? f : new File([f], `pasted.${f.type.split("/")[1]?.split("+")[0] || "bin"}`, { type: f.type, lastModified: f.lastModified }));
}

const sameFile = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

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
export class BkInputFile extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    label: {},
    hint: {},
    accept: {},
    multiple: { type: Boolean, reflect: true },
    folders: { type: Boolean, reflect: true },
    maxSize: { type: Number, attribute: "max-size" },
    maxFiles: { type: Number, attribute: "max-files" },
    paste: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    sortable: { type: Boolean, reflect: true },
    icon: {},
    size: { reflect: true, useDefault: true },
    browseLabel: { attribute: "browse-label" },
    folderLabel: { attribute: "folder-label" },
    files: { attribute: false, hasChanged: dataChanged },
    dragging: { state: true },
    announcement: { state: true },
    uploads: { state: true },
  };

  /** Visible label above the zone. */
  declare label: string;
  /** Help text below the zone, for example the allowed types and sizes. */
  declare hint: string;
  /** Marks the field as one that can stay empty: "(optional)" after the label. A `required` field does not show it. */
  declare optional: boolean;
  /** Allowed file types, as on the native input: extensions (`.pdf`), MIME types (`image/png`) or `type/*`. */
  declare accept: string;
  /** Allows more than one file. */
  declare multiple: boolean;
  /** Accepts folders too: a dropped or chosen folder adds all its files, each with its path (`pathOf`). */
  declare folders: boolean;
  /** Largest allowed file in bytes. A larger file stays in the list and makes the field invalid (`rangeOverflow`) until the user removes it. Unset: no limit. */
  declare maxSize: number | undefined;
  /** Most files with `multiple`. The field ignores the files that do not fit. Unset: no limit. */
  declare maxFiles: number | undefined;
  /** Where the field receives pasted files from: `focus` (default) while it has the focus, `page` from a paste anywhere on the page. */
  declare paste: FilePasteScope;
  /** `list` (default): rows below the zone. `tiles`: square tiles in place of the zone. */
  declare variant: FileVariant;
  /** With `variant="tiles"`: the user can put the tiles in a different order. Each tile shows its position. */
  declare sortable: boolean;
  /** Icon in the zone (default `upload`). */
  declare icon: string;
  /** Size of the zone (padding, text and icon): `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Text of the browse button (default: i18n `fileBrowse`). */
  declare browseLabel: string;
  /** Text of the button that opens the folder dialog (default: i18n `fileBrowseFolder`). */
  declare folderLabel: string;
  /** The chosen files, in the order they were added. */
  declare files: File[];
  private declare dragging: boolean;
  private declare announcement: string;
  private declare uploads: Map<File, FileUploadState>;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  /** The path of a file below the folder it came with. */
  private paths = new WeakMap<File, string>();
  private dragDepth = 0;
  /** Object URLs of the thumbnails, one for each image in `files`. */
  private previews = new Map<File, string>();
  /** Images that the browser cannot show (HEIC, for example): the row shows the icon. */
  private broken = new WeakSet<File>();

  constructor() {
    super();
    this.optional = false;
    this.label = "";
    this.hint = "";
    this.accept = "";
    this.multiple = false;
    this.folders = false;
    this.folderLabel = "";
    this.icon = "upload";
    this.size = "md";
    this.browseLabel = "";
    this.files = [];
    this.dragging = false;
    this.announcement = "";
    this.maxSize = undefined;
    this.maxFiles = undefined;
    this.paste = "focus";
    this.variant = "list";
    this.sortable = false;
    this.uploads = new Map();
    this.addEventListener("paste", this.onPaste);
  }

  static styles = [base, fieldStyles, fieldWidth, css`
    :host {
      display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-input-file-list-gap, var(--bk-space-2));
      --_bk-input-file-pad-block: var(--bk-input-file-padding-block, var(--bk-space-5));
      --_bk-input-file-pad-inline: var(--bk-input-file-padding-inline, var(--bk-space-4));
      --_bk-input-file-font: var(--bk-input-file-font-size, var(--bk-type-small));
      --_bk-input-file-icon-size: var(--bk-input-file-icon-size, var(--bk-icon-lg));
    }
    :host([size="sm"]) {
      --_bk-input-file-pad-block: var(--bk-input-file-padding-block, var(--bk-space-3));
      --_bk-input-file-pad-inline: var(--bk-input-file-padding-inline, var(--bk-space-3));
      --_bk-input-file-icon-size: var(--bk-input-file-icon-size, var(--bk-icon-md));
    }
    :host([size="lg"]) {
      --_bk-input-file-pad-block: var(--bk-input-file-padding-block, var(--bk-space-8));
      --_bk-input-file-pad-inline: var(--bk-input-file-padding-inline, var(--bk-space-6));
      --_bk-input-file-font: var(--bk-input-file-font-size, var(--bk-type-body));
      --_bk-input-file-icon-size: var(--bk-input-file-icon-size, calc(1.5 * var(--bk-icon-lg)));
    }
    .zone {
      position: relative; display: grid; place-items: center; gap: var(--bk-input-file-gap, var(--bk-space-1));
      padding: var(--_bk-input-file-pad-block) var(--_bk-input-file-pad-inline);
      background: var(--bk-input-file-bg, var(--bk-layer-sunken-bg)); color: var(--bk-input-file-fg, var(--bk-text-muted));
      border: var(--bk-border-width) dashed var(--bk-input-file-border, var(--bk-line-mid));
      border-radius: var(--bk-input-file-radius, var(--bk-radius-control, var(--bk-radius-md)));
      font-size: var(--_bk-input-file-font); line-height: var(--bk-line-height-tight); text-align: center;
      cursor: pointer; transition: border-color var(--bk-duration-fast), background-color var(--bk-duration-fast), box-shadow var(--bk-duration-fast);
    }
    .zone.has-preview { gap: var(--bk-input-file-preview-gap, var(--bk-space-2)); }
    .preview { justify-self: stretch; display: grid; place-items: center; min-inline-size: 0; cursor: auto; }
    .preview[hidden] { display: none; }
    .preview ::slotted(*) { max-inline-size: 100%; }
    .zone bk-icon { --bk-icon-size: var(--_bk-input-file-icon-size); color: var(--bk-input-file-icon-color, currentColor); }
    @media (hover: hover) { :host(:not([disabled])) .zone:hover:not(:focus-within) { border-color: var(--bk-input-file-hover-border, var(--bk-line-hover)); } }
    /* The zone is the field: it shows focus on any focus, like the box of an input. A preview with focus shows its own focus. */
    .zone:not(.has-preview):focus-within, .zone.has-preview:has(> .line:focus-within) {
      border-style: solid; border-color: var(--bk-input-file-active-border, var(--bk-accent-solid));
      box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus));
    }
    .zone.dragging {
      border-style: solid; border-color: var(--bk-input-file-active-border, var(--bk-accent-solid));
      background: var(--bk-input-file-active-bg, var(--bk-accent-soft));
    }
    .zone.has-error { border-color: var(--bk-danger-solid); }
    :host([disabled]) .zone { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .prompt { display: inline; }
    .browse, ::slotted(button[slot="actions"]) {
      position: relative; display: inline-flex; align-items: center; min-block-size: var(--bk-space-6); padding: 0; margin: 0; border: 0; background: none;
      font: inherit; font-weight: var(--bk-weight-medium); color: var(--bk-input-file-browse-fg, var(--bk-accent-text));
      text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; outline: none;
    }
    .browse::before, ::slotted(button[slot="actions"])::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, max(calc(-1 * var(--bk-space-1)), calc((100% - var(--bk-target-min)) / 2))); }
    .browse:disabled, ::slotted(button[slot="actions"]:disabled) { cursor: not-allowed; }
    ::slotted(button[slot="actions"]) { gap: var(--bk-space-1); }
    /* With two buttons in the zone, the thick line shows which one has the keyboard focus. */
    .browse:focus-visible, ::slotted(button[slot="actions"]:focus-visible) { text-decoration-thickness: calc(2 * var(--bk-border-width)); }
    input[type="file"] { display: none; }
    .files { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--bk-input-file-file-gap, var(--bk-space-2)); }
    /* One look for every row, at rest, uploading or failed: the row is a tile in the radius of the zone. */
    .file {
      --_bk-input-file-row-pad: var(--bk-input-file-file-padding, var(--bk-space-1-5));
      --_bk-input-file-row-radius: var(--bk-input-file-radius, var(--bk-radius-control, var(--bk-radius-md)));
      position: relative; display: flex; align-items: center; gap: var(--bk-input-file-file-gap, var(--bk-space-2));
      padding: var(--_bk-input-file-row-pad); overflow: hidden;
      background: var(--bk-input-file-file-bg, var(--bk-layer-sunken-bg)); color: var(--bk-text);
      border: var(--bk-border-width) solid var(--bk-input-file-file-border, var(--bk-line));
      border-radius: var(--_bk-input-file-row-radius);
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight);
    }
    .file.failed { border-color: var(--bk-input-file-file-failed-border, var(--bk-danger-solid)); }
    /* The box of the thumbnail or icon: concentric with the corner of the row. */
    .media {
      flex: none; position: relative; display: grid; place-items: center; overflow: hidden;
      inline-size: var(--bk-input-file-thumb-size, var(--bk-control-md)); block-size: var(--bk-input-file-thumb-size, var(--bk-control-md));
      border-radius: max(0px, calc(var(--_bk-input-file-row-radius) - var(--_bk-input-file-row-pad) - var(--bk-border-width)));
      background: var(--bk-layer-raised-bg); color: var(--bk-text-muted);
    }
    .media bk-icon { --bk-icon-size: var(--bk-icon-md); }
    .failed .media { color: var(--bk-danger-text); }
    .thumb { padding: 0; margin: 0; border: 0; cursor: zoom-in; }
    .thumb img { display: block; inline-size: 100%; block-size: 100%; object-fit: cover; }
    /* While an image uploads, a veil keeps the spinner readable over the picture. */
    .thumb.busy::before { content: ""; position: absolute; inset: 0; background: color-mix(in oklab, var(--bk-layer-base-bg) 60%, transparent); }
    .media bk-spinner { position: absolute; --bk-spinner-size: var(--bk-icon-md); }
    .thumb:active::after { content: ""; position: absolute; inset: 0; background: var(--bk-pressed); }
    .thumb:focus { outline: none; }
    .thumb:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .text { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-0); }
    .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .meta { color: var(--bk-input-file-file-meta, var(--bk-text-muted)); font-size: var(--bk-text-xs); font-variant-numeric: tabular-nums; }
    .failed .meta { color: var(--bk-danger-text); }
    .file bk-button { flex: none; }
    .footer { color: var(--bk-input-file-count-fg, var(--bk-text-muted)); font-size: var(--bk-type-small); font-variant-numeric: tabular-nums; }
    .progress {
      position: absolute; inset-inline: 0; inset-block-end: 0;
      --bk-progress-height: var(--bk-space-1); --bk-progress-radius: 0;
    }
    .tiles {
      --_bk-input-file-tile: var(--bk-input-file-tile-size, calc(2 * var(--bk-control-lg)));
      --_bk-input-file-tile-gap: var(--bk-input-file-tile-gap, var(--bk-space-2));
      --_bk-input-file-tile-radius: var(--bk-input-file-radius, var(--bk-radius-control, var(--bk-radius-md)));
      display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--_bk-input-file-tile-gap);
      border-radius: var(--_bk-input-file-tile-radius);
    }
    .tiles.dragging { outline: var(--bk-border-width) solid var(--bk-input-file-active-border, var(--bk-accent-solid)); outline-offset: var(--bk-space-1);
      background: var(--bk-input-file-active-bg, var(--bk-accent-soft)); }
    .tile-list { display: flex; flex-wrap: wrap; gap: var(--_bk-input-file-tile-gap); margin: 0; padding: 0; list-style: none; --bk-sortable-gap: var(--_bk-input-file-tile-gap); }
    .tile, .add, .tiles ::slotted(button[slot="actions"]) {
      position: relative; box-sizing: border-box; inline-size: var(--_bk-input-file-tile); block-size: var(--_bk-input-file-tile);
      border-radius: var(--_bk-input-file-tile-radius);
    }
    .tile {
      display: grid; place-items: center; overflow: hidden;
      background: var(--bk-input-file-file-bg, var(--bk-layer-sunken-bg)); color: var(--bk-text-muted);
      border: var(--bk-border-width) solid var(--bk-input-file-file-border, var(--bk-line));
    }
    .tile.failed { border-color: var(--bk-input-file-file-failed-border, var(--bk-danger-solid)); color: var(--bk-danger-text); }
    .tile .thumb { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; background: none; }
    .tile .thumb:focus-visible { outline-offset: var(--bk-focus-offset-inset); }
    .tile-file { display: grid; justify-items: center; gap: var(--bk-space-1); max-inline-size: 100%; padding: var(--bk-space-1-5); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); }
    .tile-file bk-icon { --bk-icon-size: var(--bk-icon-lg); }
    .tile-file .name { max-inline-size: 100%; color: var(--bk-text); }
    .tile > bk-spinner { position: absolute; --bk-spinner-size: var(--bk-icon-md); }
    .tile-remove { position: absolute; inset-block-start: var(--bk-space-1); inset-inline-end: var(--bk-space-1); }
    .tile-retry { position: absolute; inset-block-end: var(--bk-space-1-5); inset-inline-end: var(--bk-space-1); }
    .position {
      position: absolute; inset-block-start: var(--bk-space-1); inset-inline-start: var(--bk-space-1);
      display: inline-grid; place-items: center; min-inline-size: var(--bk-space-6); block-size: var(--bk-space-6); padding: 0 var(--bk-space-1); margin: 0;
      background: var(--bk-layer-overlay-bg); color: var(--bk-text); border: var(--bk-border-width) solid var(--bk-layer-overlay-border, var(--bk-line));
      border-radius: var(--bk-radius-full); font: inherit; font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums;
      line-height: 1; cursor: grab; outline: none;
    }
    .position::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .position:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .add, .tiles ::slotted(button[slot="actions"]) {
      display: grid; place-content: center; justify-items: center; gap: var(--bk-space-1); padding: var(--bk-space-1); margin: 0;
      background: var(--bk-input-file-bg, var(--bk-layer-sunken-bg)); color: var(--bk-input-file-fg, var(--bk-text-muted));
      border: var(--bk-border-width) dashed var(--bk-input-file-border, var(--bk-line-mid));
      font: inherit; font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular); line-height: var(--bk-line-height-tight); text-align: center; text-decoration: none;
      cursor: pointer; outline: none; transition: border-color var(--bk-duration-fast), background-color var(--bk-duration-fast), box-shadow var(--bk-duration-fast);
    }
    .tiles ::slotted(button[slot="actions"])::before { content: none; }
    .add[hidden], .tiles slot[hidden] { display: none; }
    .add bk-icon { --bk-icon-size: var(--bk-icon-md); }
    @media (hover: hover) {
      :host(:not([disabled])) .add:hover, :host(:not([disabled])) .tiles ::slotted(button[slot="actions"]:hover) {
        border-color: var(--bk-input-file-hover-border, var(--bk-line-hover)); background: var(--bk-hover);
      }
    }
    .add:active, .tiles ::slotted(button[slot="actions"]:active) { background: var(--bk-pressed); }
    /* The add tile is the control of the field: it shows focus on any focus, like the zone. */
    .add:focus, .tiles ::slotted(button[slot="actions"]:focus-visible) {
      border-style: solid; border-color: var(--bk-input-file-active-border, var(--bk-accent-solid)); box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus));
    }
    .add:disabled { cursor: not-allowed; opacity: var(--bk-disabled-opacity); }
    @media (forced-colors: active) {
      .tile, .add { border-color: CanvasText; }
      .zone { border-color: CanvasText; }
      .zone:focus-within, .zone.dragging { border-color: Highlight; outline: 2px solid Highlight; }
      .browse, ::slotted(button[slot="actions"]) { color: LinkText; }
      .file { border-color: CanvasText; }
    }
  `];

  protected willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    if (changed.has("paste") || !this.hasUpdated) this.listen();
    if (changed.has("files")) this.syncPreviews();
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.files?.length) this.syncPreviews();
    if (this.hasUpdated) this.listen();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("paste", this.onPagePaste);
    for (const url of this.previews.values()) URL.revokeObjectURL(url);
    this.previews.clear();
  }

  /** Makes a thumbnail URL for each new image and releases the URLs of the files that left the list. */
  private syncPreviews() {
    if (isServer || !this.isConnected) return;
    for (const [file, url] of this.previews) {
      if (!this.files.includes(file)) { URL.revokeObjectURL(url); this.previews.delete(file); }
    }
    for (const f of this.files) {
      if (f.type.startsWith("image/") && !this.previews.has(f)) this.previews.set(f, URL.createObjectURL(f));
    }
  }

  protected get control() {
    // A full set of tiles has no add tile: the first remove button takes the focus then.
    return this.renderRoot?.querySelector<HTMLElement>("#control:not([hidden])")
      ?? this.renderRoot?.querySelector<HTMLElement>(".tile-remove") ?? null;
  }

  protected formValue() {
    if (!this.files.length || !this.name) return null;
    const data = new FormData();
    // A file of a folder goes with its path as the file name, as a native folder input sends it.
    for (const f of this.files) data.append(this.name, f, this.pathOf(f));
    return data;
  }

  protected resetValue() {
    this.files = [];
    this.announcement = "";
    this.uploads = new Map();
  }

  protected restoreValue() {
    // Files can't be restored from a saved string state, as with the native file input.
  }

  protected computeValidity() {
    const big = this.maxSize === undefined ? undefined : this.files.find((f) => f.size > this.maxSize!);
    if (big) {
      const locale = this.i18n.locale;
      return { flags: { rangeOverflow: true } as ValidityStateFlags, message: this.i18n.t("fileTooLarge", { name: this.pathOf(big), max: formatBytes(this.maxSize!, { locale }) }) };
    }
    return this.required && !this.files.length
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: this.i18n.t("fileRequired") }
      : { flags: {}, message: "" };
  }

  /** Focuses the browse button. */
  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  /** Opens the file dialog, like `showPicker()` of a native file input. */
  showPicker() {
    if (this.isDisabled) return;
    this.renderRoot.querySelector<HTMLInputElement>("input[type=file]:not([webkitdirectory])")?.click();
  }

  /** Opens the folder dialog (`folders`). */
  showFolderPicker() {
    if (this.isDisabled || !this.folders) return;
    this.renderRoot.querySelector<HTMLInputElement>("input[webkitdirectory]")?.click();
  }

  /** The path of a file below the folder it came with ("site/css/main.css"); the name of a file that came alone. */
  pathOf(file: File) {
    return this.paths.get(file) || file.webkitRelativePath || file.name;
  }

  /**
   * Adds files as if the user chose them; fires `add`, then `input` and `change`. The field ignores files that
   * do not match `accept` and, with `max-files`, the files that do not fit. `source` is the source in the `add`
   * event (default `api`). Returns the added files: none when the app cancels `add`.
   */
  addFiles(list: Iterable<File>, source: FileAddSource = "api"): File[] {
    const incoming = [...list].filter((f) => acceptsFile(f, this.accept));
    if (!incoming.length || this.isDisabled) return [];
    if (!(this.multiple || this.folders)) {
      if (!emitDetail<FileAddDetail>(this, "add", { files: [incoming[0]], source }, true)) return [];
      this.commit([incoming[0]]);
      return [incoming[0]];
    }
    const same = (a: File, b: File) => sameFile(a, b) && this.pathOf(a) === this.pathOf(b);
    const fresh = incoming.filter((f) => !this.files.some((g) => same(f, g)));
    const free = this.maxFiles === undefined ? fresh.length : Math.max(0, this.maxFiles - this.files.length);
    const added = fresh.slice(0, free);
    const left = fresh.length - added.length;
    if (added.length && !emitDetail<FileAddDetail>(this, "add", { files: added, source }, true)) return [];
    if (added.length) this.commit([...this.files, ...added]);
    if (left) this.announcement = this.i18n.t("filesLeftOut", { count: left, max: this.maxFiles! });
    return added;
  }

  /** Puts `next` in the place of `file`, for example an image that the user cropped; fires `input` and `change`. */
  replaceFile(file: File, next: File) {
    const i = this.files.indexOf(file);
    if (i < 0 || this.isDisabled) return;
    const files = [...this.files];
    files[i] = next;
    const path = this.paths.get(file);
    if (path) this.paths.set(next, path);
    this.uploads.delete(file);
    this.commit(files);
  }

  /** The files of dropped entries, folders walked to the end. Each file gets its path below the dropped folder. */
  private async walk(entries: FileSystemEntry[]): Promise<File[]> {
    const out: File[] = [];
    for (const entry of entries) {
      if (entry.isFile) {
        const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));
        this.paths.set(file, entry.fullPath.replace(/^\//, ""));
        out.push(file);
      } else if (entry.isDirectory) {
        const reader = (entry as FileSystemDirectoryEntry).createReader();
        // A reader gives its entries in parts: read until a part is empty.
        for (;;) {
          const part = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject));
          if (!part.length) break;
          out.push(...await this.walk(part));
        }
      }
    }
    return out;
  }

  /**
   * Shows the upload of a file in its row (look of `<bk-attachment>`): `uploading` with `progress`
   * (0 to 1), `done`, or `failed` with `error` and a retry button. The file must be in `files`.
   * Does not fire `input` or `change`.
   */
  setFileState(file: File, state: FileUploadState | null) {
    const next = new Map(this.uploads);
    if (state) next.set(file, state);
    else next.delete(file);
    this.uploads = next;
  }

  /** Removes one file; fires `input` and `change`. */
  removeFile(file: File) {
    if (!this.files.includes(file)) return;
    this.commit(this.files.filter((f) => f !== file));
  }

  private commit(files: File[], announce = true) {
    this.files = files;
    if (this.maxSize !== undefined && files.some((f) => f.size > this.maxSize!)) this.invalid = true;
    if (announce) this.announcement = this.i18n.t("filesSelected", { count: files.length });
    emit(this, "input");
    emit(this, "change");
  }

  private onPick(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files) this.addFiles(input.files, "browse");
    input.value = "";
  }

  private onZoneClick(e: MouseEvent) {
    if ((e.target as Element).closest?.(".browse, [slot='actions']")) return;
    // The preview can be a tool of its own (a viewer, a crop tool): a click on it stays there.
    const preview = this.renderRoot.querySelector(".preview");
    if (preview && e.composedPath().includes(preview)) return;
    this.showPicker();
  }

  private hasFiles(e: DragEvent) {
    return !!e.dataTransfer && [...e.dataTransfer.types].includes("Files");
  }

  private onDragEnter(e: DragEvent) {
    if (!this.hasFiles(e)) return;
    e.preventDefault();
    this.dragDepth++;
    if (!this.isDisabled) this.dragging = true;
  }

  private onDragOver(e: DragEvent) {
    if (!this.hasFiles(e)) return;
    // Always cancelled, so a drop on a disabled zone does not open the file in the browser.
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = this.isDisabled ? "none" : "copy";
  }

  private onDragLeave() {
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (!this.dragDepth) this.dragging = false;
  }

  private onDrop(e: DragEvent) {
    if (!this.hasFiles(e)) return;
    e.preventDefault();
    this.dragDepth = 0;
    this.dragging = false;
    const data = e.dataTransfer;
    if (!data) return;
    // The entries are only there during the event: take them now, read them after.
    const entries = this.folders ? [...data.items].map((i) => i.webkitGetAsEntry?.()).filter((x): x is FileSystemEntry => !!x) : [];
    if (!entries.some((x) => x.isDirectory)) this.addFiles(data.files, "drop");
    else void this.walk(entries).then((files) => this.addFiles(files, "drop"));
  }

  private onPaste = (e: ClipboardEvent) => {
    if (this.isDisabled || e.defaultPrevented || pasteIsText(e)) return;
    const files = pastedFiles(e.clipboardData);
    if (!files.length) return;
    e.preventDefault();
    this.addFiles(files, "paste");
  };

  /** A paste anywhere on the page (`paste="page"`). A field or a text box that received the paste first cancels it. */
  /** Listens on the page only with `paste="page"`. */
  private listen() {
    if (isServer) return;
    document.removeEventListener("paste", this.onPagePaste);
    if (this.paste === "page" && this.isConnected) document.addEventListener("paste", this.onPagePaste);
  }

  private onPagePaste = (e: ClipboardEvent) => {
    if (this.paste !== "page") return;
    this.onPaste(e);
  };

  /** A tile moved (`sortable`). The list announces the move itself. */
  private onReorder(e: CustomEvent<{ from: number; to: number }>) {
    e.stopPropagation();
    const files = [...this.files];
    const [moved] = files.splice(e.detail.from, 1);
    files.splice(e.detail.to, 0, moved);
    this.commit(files, false);
  }

  private onRemoveAll() {
    this.commit([]);
    this.updateComplete.then(() => this.control?.focus());
  }

  private onRemove(file: File, index: number) {
    this.removeFile(file);
    // Focus moves to the row that takes the removed one's place, else to the browse button.
    this.updateComplete.then(() => {
      const rows = this.renderRoot.querySelectorAll<HTMLElement>(".files > li, .tile");
      const row = rows[Math.min(index, rows.length - 1)];
      (row?.querySelector<HTMLElement>("bk-button.remove") ?? this.control)?.focus();
    });
  }

  private renderFile(f: File, i: number) {
    const item = this.pathOf(f);
    const locale = this.i18n.locale;
    const u = this.uploads.get(f);
    const failed = u?.state === "failed";
    const busy = u?.state === "uploading";
    const p = busy && u.progress !== undefined && !Number.isNaN(u.progress) ? Math.min(1, Math.max(0, u.progress)) : undefined;
    const src = this.broken.has(f) || failed ? undefined : this.previews.get(f);
    const spinner = html`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>`;
    const media = src
      ? html`<button type="button" class="media thumb ${busy ? "busy" : ""}" part="thumb" aria-label=${this.i18n.t("viewItem", { item })}
          @click=${() => emitDetail<FileSelectDetail>(this, "select", { file: f })}><img src=${src} alt="" decoding="async"
          @error=${() => { this.broken.add(f); this.requestUpdate(); }}>${busy && p === undefined ? spinner : nothing}</button>`
      : html`<span class="media">${busy && p === undefined ? spinner
        : html`<bk-icon name=${failed ? "error" : f.type.startsWith("image/") ? "image" : "description"}></bk-icon>`}</span>`;
    const meta = failed
      ? u.error || this.i18n.t("attachmentFailed")
      : p !== undefined
        ? `${formatPercent(locale, p)} · ${formatBytes(f.size, { locale })}`
        : formatBytes(f.size, { locale });
    return html`<li class="file ${failed ? "failed" : ""}" part="file">
      ${media}
      <span class="text"><span class="name" title=${item}>${item}</span><span class="meta">${meta}</span></span>
      ${failed && !this.isDisabled ? html`<bk-button variant="ghost" class="retry" size="sm" icon="refresh"
        label=${this.i18n.t("fileRetryItem", { item })} @click=${() => emitDetail<FileRetryDetail>(this, "retry", { file: f })}></bk-button>` : nothing}
      <bk-button variant="ghost" class="remove" icon="close" size="sm" label=${this.i18n.t("removeItem", { item })} ?disabled=${this.isDisabled}
        @click=${() => this.onRemove(f, i)}></bk-button>
      ${p !== undefined ? html`<bk-progress class="progress" size="sm" hide-label running value=${p * 100}
        label=${`${this.i18n.t("attachmentUploading")}: ${item}`}></bk-progress>` : nothing}
    </li>`;
  }

  private renderTile(f: File, i: number) {
    const item = this.pathOf(f);
    const u = this.uploads.get(f);
    const failed = u?.state === "failed";
    const busy = u?.state === "uploading";
    const p = busy && u.progress !== undefined && !Number.isNaN(u.progress) ? Math.min(1, Math.max(0, u.progress)) : undefined;
    const src = this.broken.has(f) || failed ? undefined : this.previews.get(f);
    const content = html`${src
        ? html`<button type="button" class="thumb ${busy ? "busy" : ""}" part="thumb" aria-label=${this.i18n.t("viewItem", { item })}
            @click=${() => emitDetail<FileSelectDetail>(this, "select", { file: f })}><img src=${src} alt="" decoding="async"
            @error=${() => { this.broken.add(f); this.requestUpdate(); }}></button>`
        : html`<span class="tile-file" title=${item}><bk-icon name=${failed ? "error" : f.type.startsWith("image/") ? "image" : "description"}></bk-icon><span
            class="name">${item}</span></span>`}
      ${busy && p === undefined ? html`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>` : nothing}
      ${failed ? html`<span class="sr-only">${u.error || this.i18n.t("attachmentFailed")}</span>` : nothing}
      ${this.sortable ? html`<button type="button" class="position" part="position" data-sortable-handle ?disabled=${this.isDisabled}
        aria-label=${this.i18n.t("fileMoveItem", { item, position: i + 1 })}>${i + 1}</button>` : nothing}
      ${failed && !this.isDisabled ? html`<bk-button variant="ghost" floating class="tile-retry" size="sm" icon="refresh"
        label=${this.i18n.t("fileRetryItem", { item })} @click=${() => emitDetail<FileRetryDetail>(this, "retry", { file: f })}></bk-button>` : nothing}
      <bk-button variant="ghost" floating class="tile-remove remove" icon="close" size="sm" label=${this.i18n.t("removeItem", { item })} ?disabled=${this.isDisabled}
        @click=${() => this.onRemove(f, i)}></bk-button>
      ${p !== undefined ? html`<bk-progress class="progress" size="sm" hide-label running value=${p * 100}
        label=${`${this.i18n.t("attachmentUploading")}: ${item}`}></bk-progress>` : nothing}`;
    return this.sortable
      ? html`<div class="tile ${failed ? "failed" : ""}" part="tile" data-sortable-label=${item}>${content}</div>`
      : html`<li class="tile ${failed ? "failed" : ""}" part="tile">${content}</li>`;
  }

  /** The tiles in place of the zone (`variant="tiles"` with files), with the add tile and the actions. */
  private renderTiles(inputs: unknown, desc: string | undefined, external: string | undefined) {
    const many = this.multiple || this.folders;
    const full = many && this.maxFiles !== undefined && this.files.length >= this.maxFiles;
    const add = this.browseLabel || this.i18n.t(many ? "fileAdd" : "fileReplace");
    const tiles = repeat(this.files, (f) => f, (f, i) => this.renderTile(f, i));
    return html`<div class="tiles ${this.dragging ? "dragging" : ""}" part="tiles"
        @dragenter=${this.onDragEnter} @dragover=${this.onDragOver} @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      ${this.sortable
        ? html`<bk-sortable class="tile-list" part="files" role="group" orientation="horizontal" label=${this.i18n.t("fileList")}
            aria-label=${this.i18n.t("fileList")} @reorder=${this.onReorder}>${tiles}</bk-sortable>`
        : html`<ul class="tile-list" part="files" aria-label=${this.i18n.t("fileList")}>${tiles}</ul>`}
      <button type="button" class="add" part="add" id="control" ?hidden=${full} ?disabled=${this.isDisabled}
        aria-labelledby=${ifDefined(this.label ? "label control" : undefined)}
        aria-label=${ifDefined(external ? `${external}, ${add}` : undefined)}
        aria-describedby=${ifDefined(desc)} aria-invalid=${this.invalid ? "true" : "false"}
        @click=${() => this.showPicker()}><bk-icon name="add"></bk-icon><span>${add}</span></button>
      <slot name="actions" ?hidden=${full}></slot>
      ${inputs}
    </div>`;
  }

  render() {
    const error = this.validationText;
    const desc = describedBy(this.fieldHint(this.hint), error);
    const many = this.multiple || this.folders;
    const browse = this.browseLabel || this.i18n.t(many ? "fileBrowseMany" : "fileBrowse");
    const folder = this.folderLabel || this.i18n.t("fileBrowseFolder");
    const external = this.label ? undefined : this.forwardedName;
    const inputs = html`<input type="file" tabindex="-1" aria-hidden="true" accept=${ifDefined(this.accept || undefined)} ?multiple=${many}
        ?disabled=${this.isDisabled} @change=${this.onPick} @click=${(e: Event) => e.stopPropagation()} />
      ${this.folders ? html`<input type="file" webkitdirectory tabindex="-1" aria-hidden="true" ?disabled=${this.isDisabled}
        @change=${this.onPick} @click=${(e: Event) => e.stopPropagation()} />` : nothing}`;
    const preview = this.slots.has("preview");
    const zone = html`<div class="zone ${this.dragging ? "dragging" : ""} ${this.invalid ? "has-error" : ""} ${preview ? "has-preview" : ""}" part="zone"
        aria-disabled=${ifDefined(this.isDisabled ? "true" : undefined)}
        @click=${this.onZoneClick} @dragenter=${this.onDragEnter} @dragover=${this.onDragOver}
        @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      ${preview ? nothing : html`<bk-icon name=${this.icon}></bk-icon>`}
      <div class="preview" part="preview" ?hidden=${!preview}><slot name="preview"></slot></div>
      <span class="line"><span class="prompt" id="prompt"><slot></slot>${this.slots.has("") ? nothing
        : this.i18n.t(this.folders ? "fileDropPromptFolders" : this.multiple ? "fileDropPromptMany" : "fileDropPrompt")}</span>
        <button type="button" class="browse" part="browse" id="control" ?disabled=${this.isDisabled}
          aria-labelledby=${ifDefined(this.label ? "label control" : undefined)}
          aria-label=${ifDefined(external ? `${external}, ${browse}` : undefined)}
          aria-describedby=${ifDefined(desc)} aria-invalid=${this.invalid ? "true" : "false"}
          @click=${() => this.showPicker()}>${browse}</button>${this.folders ? html`<span aria-hidden="true"> · </span><button type="button"
          class="browse" part="browse-folder" id="folder" ?disabled=${this.isDisabled}
          aria-labelledby=${ifDefined(this.label ? "label folder" : undefined)}
          aria-label=${ifDefined(external ? `${external}, ${folder}` : undefined)}
          @click=${() => this.showFolderPicker()}>${folder}</button>` : nothing}${this.slots.has("actions")
          ? html`<span aria-hidden="true"> · </span>` : nothing}<slot name="actions"></slot></span>
      ${inputs}
    </div>`;
    const tiles = this.variant === "tiles" && this.files.length > 0 && !preview;
    const list = this.files.length > 0 && !tiles && !preview;
    return html`${fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error, required: this.required, requiredText: this.requiredText, optional: this.optional, optionalText: this.optionalText, labelFor: "control",
      control: tiles ? this.renderTiles(inputs, desc, external) : zone,
    })}
    ${list ? html`<ul class="files" part="files" aria-label=${this.i18n.t("fileList")}>
      ${repeat(this.files, (f) => f, (f, i) => this.renderFile(f, i))}
    </ul>` : nothing}
    ${many && this.files.length && !preview ? html`<bk-bar class="footer" part="footer">
      <span>${this.maxFiles === undefined
        ? this.i18n.t("fileCount", { count: this.files.length })
        : this.i18n.t("fileCountOf", { count: this.files.length, max: this.maxFiles })}</span>
      <bk-button slot="end" class="remove-all" part="remove-all" variant="ghost" size="sm" ?disabled=${this.isDisabled}
        @click=${this.onRemoveAll}>${this.i18n.t("fileRemoveAll")}</bk-button>
    </bk-bar>` : nothing}
    <span class="sr-only" aria-live="polite">${this.announcement}</span>`;
  }
}

define("bk-input-file", BkInputFile);

declare global {
  interface HTMLElementTagNameMap { "bk-input-file": BkInputFile; }
}
