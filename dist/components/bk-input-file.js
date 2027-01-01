import { css, html, isServer, nothing } from "lit";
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
function acceptsFile(file, accept) {
  const rules = accept.split(",").map((r) => r.trim().toLowerCase()).filter(Boolean);
  if (!rules.length)
    return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return rules.some((r) => r.startsWith(".") ? name.endsWith(r) : r.endsWith("/*") ? type.startsWith(r.slice(0, -1)) : type === r);
}
function pasteIsText(e) {
  const target = e.composedPath()[0];
  const tag = target?.tagName?.toLowerCase();
  const field = tag === "textarea" || tag === "input" || !!target?.isContentEditable;
  return field && !!e.clipboardData?.types.includes("text/plain");
}
function pastedFiles(data) {
  if (!data)
    return [];
  const found = [...data.files];
  if (!found.length) {
    for (const item of [...data.items]) {
      const f = item.kind === "file" ? item.getAsFile() : null;
      if (f)
        found.push(f);
    }
  }
  return found.map((f) => f.name ? f : new File([f], `pasted.${f.type.split("/")[1]?.split("+")[0] || "bin"}`, { type: f.type, lastModified: f.lastModified }));
}
const sameFile = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
class BkInputFile extends FormControl {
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
    uploads: { state: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  /** The path of a file below the folder it came with. */
  paths = /* @__PURE__ */ new WeakMap();
  dragDepth = 0;
  /** Object URLs of the thumbnails, one for each image in `files`. */
  previews = /* @__PURE__ */ new Map();
  /** Images that the browser cannot show (HEIC, for example): the row shows the icon. */
  broken = /* @__PURE__ */ new WeakSet();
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
    this.maxSize = void 0;
    this.maxFiles = void 0;
    this.paste = "focus";
    this.variant = "list";
    this.sortable = false;
    this.uploads = /* @__PURE__ */ new Map();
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
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("paste") || !this.hasUpdated)
      this.listen();
    if (changed.has("files"))
      this.syncPreviews();
  }
  connectedCallback() {
    super.connectedCallback();
    if (this.files?.length)
      this.syncPreviews();
    if (this.hasUpdated)
      this.listen();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("paste", this.onPagePaste);
    for (const url of this.previews.values())
      URL.revokeObjectURL(url);
    this.previews.clear();
  }
  /** Makes a thumbnail URL for each new image and releases the URLs of the files that left the list. */
  syncPreviews() {
    if (isServer || !this.isConnected)
      return;
    for (const [file, url] of this.previews) {
      if (!this.files.includes(file)) {
        URL.revokeObjectURL(url);
        this.previews.delete(file);
      }
    }
    for (const f of this.files) {
      if (f.type.startsWith("image/") && !this.previews.has(f))
        this.previews.set(f, URL.createObjectURL(f));
    }
  }
  get control() {
    return this.renderRoot?.querySelector("#control:not([hidden])") ?? this.renderRoot?.querySelector(".tile-remove") ?? null;
  }
  formValue() {
    if (!this.files.length || !this.name)
      return null;
    const data = new FormData();
    for (const f of this.files)
      data.append(this.name, f, this.pathOf(f));
    return data;
  }
  resetValue() {
    this.files = [];
    this.announcement = "";
    this.uploads = /* @__PURE__ */ new Map();
  }
  restoreValue() {
  }
  computeValidity() {
    const big = this.maxSize === void 0 ? void 0 : this.files.find((f) => f.size > this.maxSize);
    if (big) {
      const locale = this.i18n.locale;
      return { flags: { rangeOverflow: true }, message: this.i18n.t("fileTooLarge", { name: this.pathOf(big), max: formatBytes(this.maxSize, { locale }) }) };
    }
    return this.required && !this.files.length ? { flags: { valueMissing: true }, message: this.i18n.t("fileRequired") } : { flags: {}, message: "" };
  }
  /** Focuses the browse button. */
  focus(options) {
    this.control?.focus(options);
  }
  /** Opens the file dialog, like `showPicker()` of a native file input. */
  showPicker() {
    if (this.isDisabled)
      return;
    this.renderRoot.querySelector("input[type=file]:not([webkitdirectory])")?.click();
  }
  /** Opens the folder dialog (`folders`). */
  showFolderPicker() {
    if (this.isDisabled || !this.folders)
      return;
    this.renderRoot.querySelector("input[webkitdirectory]")?.click();
  }
  /** The path of a file below the folder it came with ("site/css/main.css"); the name of a file that came alone. */
  pathOf(file) {
    return this.paths.get(file) || file.webkitRelativePath || file.name;
  }
  /**
   * Adds files as if the user chose them; fires `add`, then `input` and `change`. The field ignores files that
   * do not match `accept` and, with `max-files`, the files that do not fit. `source` is the source in the `add`
   * event (default `api`). Returns the added files: none when the app cancels `add`.
   */
  addFiles(list, source = "api") {
    const incoming = [...list].filter((f) => acceptsFile(f, this.accept));
    if (!incoming.length || this.isDisabled)
      return [];
    if (!(this.multiple || this.folders)) {
      if (!emitDetail(this, "add", { files: [incoming[0]], source }, true))
        return [];
      this.commit([incoming[0]]);
      return [incoming[0]];
    }
    const same = (a, b) => sameFile(a, b) && this.pathOf(a) === this.pathOf(b);
    const fresh = incoming.filter((f) => !this.files.some((g) => same(f, g)));
    const free = this.maxFiles === void 0 ? fresh.length : Math.max(0, this.maxFiles - this.files.length);
    const added = fresh.slice(0, free);
    const left = fresh.length - added.length;
    if (added.length && !emitDetail(this, "add", { files: added, source }, true))
      return [];
    if (added.length)
      this.commit([...this.files, ...added]);
    if (left)
      this.announcement = this.i18n.t("filesLeftOut", { count: left, max: this.maxFiles });
    return added;
  }
  /** Puts `next` in the place of `file`, for example an image that the user cropped; fires `input` and `change`. */
  replaceFile(file, next) {
    const i = this.files.indexOf(file);
    if (i < 0 || this.isDisabled)
      return;
    const files = [...this.files];
    files[i] = next;
    const path = this.paths.get(file);
    if (path)
      this.paths.set(next, path);
    this.uploads.delete(file);
    this.commit(files);
  }
  /** The files of dropped entries, folders walked to the end. Each file gets its path below the dropped folder. */
  async walk(entries) {
    const out = [];
    for (const entry of entries) {
      if (entry.isFile) {
        const file = await new Promise((resolve, reject) => entry.file(resolve, reject));
        this.paths.set(file, entry.fullPath.replace(/^\//, ""));
        out.push(file);
      } else if (entry.isDirectory) {
        const reader = entry.createReader();
        for (; ; ) {
          const part = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
          if (!part.length)
            break;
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
  setFileState(file, state) {
    const next = new Map(this.uploads);
    if (state)
      next.set(file, state);
    else
      next.delete(file);
    this.uploads = next;
  }
  /** Removes one file; fires `input` and `change`. */
  removeFile(file) {
    if (!this.files.includes(file))
      return;
    this.commit(this.files.filter((f) => f !== file));
  }
  commit(files, announce = true) {
    this.files = files;
    if (this.maxSize !== void 0 && files.some((f) => f.size > this.maxSize))
      this.invalid = true;
    if (announce)
      this.announcement = this.i18n.t("filesSelected", { count: files.length });
    emit(this, "input");
    emit(this, "change");
  }
  onPick(e) {
    const input = e.target;
    if (input.files)
      this.addFiles(input.files, "browse");
    input.value = "";
  }
  onZoneClick(e) {
    if (e.target.closest?.(".browse, [slot='actions']"))
      return;
    const preview = this.renderRoot.querySelector(".preview");
    if (preview && e.composedPath().includes(preview))
      return;
    this.showPicker();
  }
  hasFiles(e) {
    return !!e.dataTransfer && [...e.dataTransfer.types].includes("Files");
  }
  onDragEnter(e) {
    if (!this.hasFiles(e))
      return;
    e.preventDefault();
    this.dragDepth++;
    if (!this.isDisabled)
      this.dragging = true;
  }
  onDragOver(e) {
    if (!this.hasFiles(e))
      return;
    e.preventDefault();
    if (e.dataTransfer)
      e.dataTransfer.dropEffect = this.isDisabled ? "none" : "copy";
  }
  onDragLeave() {
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (!this.dragDepth)
      this.dragging = false;
  }
  onDrop(e) {
    if (!this.hasFiles(e))
      return;
    e.preventDefault();
    this.dragDepth = 0;
    this.dragging = false;
    const data = e.dataTransfer;
    if (!data)
      return;
    const entries = this.folders ? [...data.items].map((i) => i.webkitGetAsEntry?.()).filter((x) => !!x) : [];
    if (!entries.some((x) => x.isDirectory))
      this.addFiles(data.files, "drop");
    else
      void this.walk(entries).then((files) => this.addFiles(files, "drop"));
  }
  onPaste = (e) => {
    if (this.isDisabled || e.defaultPrevented || pasteIsText(e))
      return;
    const files = pastedFiles(e.clipboardData);
    if (!files.length)
      return;
    e.preventDefault();
    this.addFiles(files, "paste");
  };
  /** A paste anywhere on the page (`paste="page"`). A field or a text box that received the paste first cancels it. */
  /** Listens on the page only with `paste="page"`. */
  listen() {
    if (isServer)
      return;
    document.removeEventListener("paste", this.onPagePaste);
    if (this.paste === "page" && this.isConnected)
      document.addEventListener("paste", this.onPagePaste);
  }
  onPagePaste = (e) => {
    if (this.paste !== "page")
      return;
    this.onPaste(e);
  };
  /** A tile moved (`sortable`). The list announces the move itself. */
  onReorder(e) {
    e.stopPropagation();
    const files = [...this.files];
    const [moved] = files.splice(e.detail.from, 1);
    files.splice(e.detail.to, 0, moved);
    this.commit(files, false);
  }
  onRemoveAll() {
    this.commit([]);
    this.updateComplete.then(() => this.control?.focus());
  }
  onRemove(file, index) {
    this.removeFile(file);
    this.updateComplete.then(() => {
      const rows = this.renderRoot.querySelectorAll(".files > li, .tile");
      const row = rows[Math.min(index, rows.length - 1)];
      (row?.querySelector("bk-button.remove") ?? this.control)?.focus();
    });
  }
  renderFile(f, i) {
    const item = this.pathOf(f);
    const locale = this.i18n.locale;
    const u = this.uploads.get(f);
    const failed = u?.state === "failed";
    const busy = u?.state === "uploading";
    const p = busy && u.progress !== void 0 && !Number.isNaN(u.progress) ? Math.min(1, Math.max(0, u.progress)) : void 0;
    const src = this.broken.has(f) || failed ? void 0 : this.previews.get(f);
    const spinner = html`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>`;
    const media = src ? html`<button type="button" class="media thumb ${busy ? "busy" : ""}" part="thumb" aria-label=${this.i18n.t("viewItem", { item })}
          @click=${() => emitDetail(this, "select", { file: f })}><img src=${src} alt="" decoding="async"
          @error=${() => {
      this.broken.add(f);
      this.requestUpdate();
    }}>${busy && p === void 0 ? spinner : nothing}</button>` : html`<span class="media">${busy && p === void 0 ? spinner : html`<bk-icon name=${failed ? "error" : f.type.startsWith("image/") ? "image" : "description"}></bk-icon>`}</span>`;
    const meta = failed ? u.error || this.i18n.t("attachmentFailed") : p !== void 0 ? `${formatPercent(locale, p)} \xB7 ${formatBytes(f.size, { locale })}` : formatBytes(f.size, { locale });
    return html`<li class="file ${failed ? "failed" : ""}" part="file">
      ${media}
      <span class="text"><span class="name" title=${item}>${item}</span><span class="meta">${meta}</span></span>
      ${failed && !this.isDisabled ? html`<bk-button variant="ghost" class="retry" size="sm" icon="refresh"
        label=${this.i18n.t("fileRetryItem", { item })} @click=${() => emitDetail(this, "retry", { file: f })}></bk-button>` : nothing}
      <bk-button variant="ghost" class="remove" icon="close" size="sm" label=${this.i18n.t("removeItem", { item })} ?disabled=${this.isDisabled}
        @click=${() => this.onRemove(f, i)}></bk-button>
      ${p !== void 0 ? html`<bk-progress class="progress" size="sm" hide-label running value=${p * 100}
        label=${`${this.i18n.t("attachmentUploading")}: ${item}`}></bk-progress>` : nothing}
    </li>`;
  }
  renderTile(f, i) {
    const item = this.pathOf(f);
    const u = this.uploads.get(f);
    const failed = u?.state === "failed";
    const busy = u?.state === "uploading";
    const p = busy && u.progress !== void 0 && !Number.isNaN(u.progress) ? Math.min(1, Math.max(0, u.progress)) : void 0;
    const src = this.broken.has(f) || failed ? void 0 : this.previews.get(f);
    const content = html`${src ? html`<button type="button" class="thumb ${busy ? "busy" : ""}" part="thumb" aria-label=${this.i18n.t("viewItem", { item })}
            @click=${() => emitDetail(this, "select", { file: f })}><img src=${src} alt="" decoding="async"
            @error=${() => {
      this.broken.add(f);
      this.requestUpdate();
    }}></button>` : html`<span class="tile-file" title=${item}><bk-icon name=${failed ? "error" : f.type.startsWith("image/") ? "image" : "description"}></bk-icon><span
            class="name">${item}</span></span>`}
      ${busy && p === void 0 ? html`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>` : nothing}
      ${failed ? html`<span class="sr-only">${u.error || this.i18n.t("attachmentFailed")}</span>` : nothing}
      ${this.sortable ? html`<button type="button" class="position" part="position" data-sortable-handle ?disabled=${this.isDisabled}
        aria-label=${this.i18n.t("fileMoveItem", { item, position: i + 1 })}>${i + 1}</button>` : nothing}
      ${failed && !this.isDisabled ? html`<bk-button variant="ghost" floating class="tile-retry" size="sm" icon="refresh"
        label=${this.i18n.t("fileRetryItem", { item })} @click=${() => emitDetail(this, "retry", { file: f })}></bk-button>` : nothing}
      <bk-button variant="ghost" floating class="tile-remove remove" icon="close" size="sm" label=${this.i18n.t("removeItem", { item })} ?disabled=${this.isDisabled}
        @click=${() => this.onRemove(f, i)}></bk-button>
      ${p !== void 0 ? html`<bk-progress class="progress" size="sm" hide-label running value=${p * 100}
        label=${`${this.i18n.t("attachmentUploading")}: ${item}`}></bk-progress>` : nothing}`;
    return this.sortable ? html`<div class="tile ${failed ? "failed" : ""}" part="tile" data-sortable-label=${item}>${content}</div>` : html`<li class="tile ${failed ? "failed" : ""}" part="tile">${content}</li>`;
  }
  /** The tiles in place of the zone (`variant="tiles"` with files), with the add tile and the actions. */
  renderTiles(inputs, desc, external) {
    const many = this.multiple || this.folders;
    const full = many && this.maxFiles !== void 0 && this.files.length >= this.maxFiles;
    const add = this.browseLabel || this.i18n.t(many ? "fileAdd" : "fileReplace");
    const tiles = repeat(this.files, (f) => f, (f, i) => this.renderTile(f, i));
    return html`<div class="tiles ${this.dragging ? "dragging" : ""}" part="tiles"
        @dragenter=${this.onDragEnter} @dragover=${this.onDragOver} @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      ${this.sortable ? html`<bk-sortable class="tile-list" part="files" role="group" orientation="horizontal" label=${this.i18n.t("fileList")}
            aria-label=${this.i18n.t("fileList")} @reorder=${this.onReorder}>${tiles}</bk-sortable>` : html`<ul class="tile-list" part="files" aria-label=${this.i18n.t("fileList")}>${tiles}</ul>`}
      <button type="button" class="add" part="add" id="control" ?hidden=${full} ?disabled=${this.isDisabled}
        aria-labelledby=${ifDefined(this.label ? "label control" : void 0)}
        aria-label=${ifDefined(external ? `${external}, ${add}` : void 0)}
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
    const external = this.label ? void 0 : this.forwardedName;
    const inputs = html`<input type="file" tabindex="-1" aria-hidden="true" accept=${ifDefined(this.accept || void 0)} ?multiple=${many}
        ?disabled=${this.isDisabled} @change=${this.onPick} @click=${(e) => e.stopPropagation()} />
      ${this.folders ? html`<input type="file" webkitdirectory tabindex="-1" aria-hidden="true" ?disabled=${this.isDisabled}
        @change=${this.onPick} @click=${(e) => e.stopPropagation()} />` : nothing}`;
    const preview = this.slots.has("preview");
    const zone = html`<div class="zone ${this.dragging ? "dragging" : ""} ${this.invalid ? "has-error" : ""} ${preview ? "has-preview" : ""}" part="zone"
        aria-disabled=${ifDefined(this.isDisabled ? "true" : void 0)}
        @click=${this.onZoneClick} @dragenter=${this.onDragEnter} @dragover=${this.onDragOver}
        @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      ${preview ? nothing : html`<bk-icon name=${this.icon}></bk-icon>`}
      <div class="preview" part="preview" ?hidden=${!preview}><slot name="preview"></slot></div>
      <span class="line"><span class="prompt" id="prompt"><slot></slot>${this.slots.has("") ? nothing : this.i18n.t(this.folders ? "fileDropPromptFolders" : this.multiple ? "fileDropPromptMany" : "fileDropPrompt")}</span>
        <button type="button" class="browse" part="browse" id="control" ?disabled=${this.isDisabled}
          aria-labelledby=${ifDefined(this.label ? "label control" : void 0)}
          aria-label=${ifDefined(external ? `${external}, ${browse}` : void 0)}
          aria-describedby=${ifDefined(desc)} aria-invalid=${this.invalid ? "true" : "false"}
          @click=${() => this.showPicker()}>${browse}</button>${this.folders ? html`<span aria-hidden="true"> · </span><button type="button"
          class="browse" part="browse-folder" id="folder" ?disabled=${this.isDisabled}
          aria-labelledby=${ifDefined(this.label ? "label folder" : void 0)}
          aria-label=${ifDefined(external ? `${external}, ${folder}` : void 0)}
          @click=${() => this.showFolderPicker()}>${folder}</button>` : nothing}${this.slots.has("actions") ? html`<span aria-hidden="true"> · </span>` : nothing}<slot name="actions"></slot></span>
      ${inputs}
    </div>`;
    const tiles = this.variant === "tiles" && this.files.length > 0 && !preview;
    const list = this.files.length > 0 && !tiles && !preview;
    return html`${fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error,
      required: this.required,
      requiredText: this.requiredText,
      optional: this.optional,
      optionalText: this.optionalText,
      labelFor: "control",
      control: tiles ? this.renderTiles(inputs, desc, external) : zone
    })}
    ${list ? html`<ul class="files" part="files" aria-label=${this.i18n.t("fileList")}>
      ${repeat(this.files, (f) => f, (f, i) => this.renderFile(f, i))}
    </ul>` : nothing}
    ${many && this.files.length && !preview ? html`<bk-bar class="footer" part="footer">
      <span>${this.maxFiles === void 0 ? this.i18n.t("fileCount", { count: this.files.length }) : this.i18n.t("fileCountOf", { count: this.files.length, max: this.maxFiles })}</span>
      <bk-button slot="end" class="remove-all" part="remove-all" variant="ghost" size="sm" ?disabled=${this.isDisabled}
        @click=${this.onRemoveAll}>${this.i18n.t("fileRemoveAll")}</bk-button>
    </bk-bar>` : nothing}
    <span class="sr-only" aria-live="polite">${this.announcement}</span>`;
  }
}
define("bk-input-file", BkInputFile);
export {
  BkInputFile,
  acceptsFile
};
//# sourceMappingURL=bk-input-file.js.map
