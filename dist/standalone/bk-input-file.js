import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/focus-clear-refvjOt8.js";
import "./chunks/viewport-Bv__tJQx.js";
import "./chunks/bar-IRoiMxjF.js";
import "./chunks/drag-DfZO4OpH.js";
import "./chunks/handle-menu-DLwX5xQZ.js";
import "./chunks/light-styles-mJ1Tgbv6.js";
import { K as e, T as t, W as n, _ as r, c as i, ct as u, it as o, t as s, tt as c, w as l } from "./chunks/base-BmP-RTiA.js";
import { a, st as d } from "./chunks/common-CB91Ehn2.js";
import { t as f } from "./chunks/repeat-YNNYmT_0.js";
import { _, g } from "./chunks/state-C5jUTwtS.js";
import { t as h } from "./chunks/format-Bv4ecaql.js";
import { S as m, a as p, n as v, r as y } from "./chunks/parts-Ck7O1K0a.js";
import "./bk-bar.js";
import "./bk-progress.js";
import "./bk-sortable.js";
import "./chunks/icons-shared-CPoecUeC.js";
import "./chunks/upload-C5Ctepqd.js";
// dist/i18n/parts/en/components/bk-input-file.js
i("en", "components/bk-input-file", {
	attachmentFailed: "Cannot attach the file.",
	attachmentUploading: "Uploading…",
	close: "Close",
	copy: "Copy",
	fileAdd: "Add",
	fileBrowse: "select a file",
	fileBrowseFolder: "select a folder",
	fileBrowseMany: "select files",
	fileCount: {
		one: "{count} file",
		other: "{count} files"
	},
	fileCountOf: {
		by: "max",
		one: "{count} of {max} file",
		other: "{count} of {max} files"
	},
	fileDropPrompt: "Drop a file here or",
	fileDropPromptFolders: "Drop files or folders here or",
	fileDropPromptMany: "Drop files here or",
	fileList: "Selected files",
	fileMoveItem: "{position}: Move {item}",
	fileRemoveAll: "Remove all",
	fileReplace: "Replace",
	fileRequired: "Select a file.",
	fileRetryItem: "Retry {item}",
	fileTooLarge: "{name} is larger than {max}.",
	filesLeftOut: {
		one: "Cannot add {count} file. Remove a file to add this one.",
		other: "Cannot add {count} files. Remove files to add them."
	},
	filesSelected: {
		"=0": "No file selected",
		one: "{count} file selected",
		other: "{count} files selected"
	},
	progress: "Progress",
	remove: "Remove",
	removeItem: "Remove {item}",
	viewItem: "View {item}"
});
// dist/components/bk-input-file.js
function b(e, t) {
	let n = t.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
	if (!n.length) return !0;
	let r = e.name.toLowerCase(), i = (e.type || "").toLowerCase();
	return n.some((e) => e.startsWith(".") ? r.endsWith(e) : e.endsWith("/*") ? i.startsWith(e.slice(0, -1)) : i === e);
}
var x = class extends p {
	static properties = {
		...p.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		hint: {},
		accept: {},
		multiple: {
			type: Boolean,
			reflect: !0
		},
		folders: {
			type: Boolean,
			reflect: !0
		},
		maxSize: {
			type: Number,
			attribute: "max-size"
		},
		maxFiles: {
			type: Number,
			attribute: "max-files"
		},
		paste: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		sortable: {
			type: Boolean,
			reflect: !0
		},
		icon: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		browseLabel: { attribute: "browse-label" },
		folderLabel: { attribute: "folder-label" },
		files: {
			attribute: !1,
			hasChanged: a
		},
		dragging: { state: !0 },
		announcement: { state: !0 },
		uploads: { state: !0 }
	};
	i18n = new s(this);
	slots = new n(this);
	paths = /* @__PURE__ */ new WeakMap();
	dragDepth = 0;
	previews = /* @__PURE__ */ new Map();
	broken = /* @__PURE__ */ new WeakSet();
	constructor() {
		super(), this.optional = !1, this.label = "", this.hint = "", this.accept = "", this.multiple = !1, this.folders = !1, this.folderLabel = "", this.icon = "upload", this.size = "md", this.browseLabel = "", this.files = [], this.dragging = !1, this.announcement = "", this.maxSize = void 0, this.maxFiles = void 0, this.paste = "focus", this.variant = "list", this.sortable = !1, this.uploads = /* @__PURE__ */ new Map(), this.addEventListener("paste", this.onPaste);
	}
	static styles = [
		r,
		l,
		t,
		u`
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
  `
	];
	willUpdate(e) {
		super.willUpdate(e), (e.has("paste") || !this.hasUpdated) && this.listen(), e.has("files") && this.syncPreviews();
	}
	connectedCallback() {
		super.connectedCallback(), this.files?.length && this.syncPreviews(), this.hasUpdated && this.listen();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("paste", this.onPagePaste);
		for (let e of this.previews.values()) URL.revokeObjectURL(e);
		this.previews.clear();
	}
	syncPreviews() {
		if (this.isConnected) {
			for (let [e, t] of this.previews) this.files.includes(e) || (URL.revokeObjectURL(t), this.previews.delete(e));
			for (let e of this.files) e.type.startsWith("image/") && !this.previews.has(e) && this.previews.set(e, URL.createObjectURL(e));
		}
	}
	get control() {
		return this.renderRoot?.querySelector("#control:not([hidden])") ?? this.renderRoot?.querySelector(".tile-remove") ?? null;
	}
	formValue() {
		if (!this.files.length || !this.name) return null;
		let e = new FormData();
		for (let t of this.files) e.append(this.name, t, this.pathOf(t));
		return e;
	}
	resetValue() {
		this.files = [], this.announcement = "", this.uploads = /* @__PURE__ */ new Map();
	}
	restoreValue() {}
	computeValidity() {
		let e = this.maxSize === void 0 ? void 0 : this.files.find((e) => e.size > this.maxSize);
		if (e) {
			let t = this.i18n.locale;
			return {
				flags: { rangeOverflow: !0 },
				message: this.i18n.t("fileTooLarge", {
					name: this.pathOf(e),
					max: h(this.maxSize, { locale: t })
				})
			};
		}
		return this.required && !this.files.length ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("fileRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		this.control?.focus(e);
	}
	showPicker() {
		this.isDisabled || this.renderRoot.querySelector("input[type=file]:not([webkitdirectory])")?.click();
	}
	showFolderPicker() {
		!this.isDisabled && this.folders && this.renderRoot.querySelector("input[webkitdirectory]")?.click();
	}
	pathOf(e) {
		return this.paths.get(e) || e.webkitRelativePath || e.name;
	}
	addFiles(e, t = "api") {
		let n = [...e].filter((e) => b(e, this.accept));
		if (!n.length || this.isDisabled) return [];
		if (!(this.multiple || this.folders)) return _(this, "add", {
			files: [n[0]],
			source: t
		}, !0) ? (this.commit([n[0]]), [n[0]]) : [];
		let r = (e, t) => e.name === t.name && e.size === t.size && e.lastModified === t.lastModified && this.pathOf(e) === this.pathOf(t), i = n.filter((e) => !this.files.some((t) => r(e, t))), u = this.maxFiles === void 0 ? i.length : Math.max(0, this.maxFiles - this.files.length), o = i.slice(0, u), s = i.length - o.length;
		return o.length && !_(this, "add", {
			files: o,
			source: t
		}, !0) ? [] : (o.length && this.commit([...this.files, ...o]), s && (this.announcement = this.i18n.t("filesLeftOut", {
			count: s,
			max: this.maxFiles
		})), o);
	}
	replaceFile(e, t) {
		let n = this.files.indexOf(e);
		if (n < 0 || this.isDisabled) return;
		let r = [...this.files];
		r[n] = t;
		let i = this.paths.get(e);
		i && this.paths.set(t, i), this.uploads.delete(e), this.commit(r);
	}
	async walk(e) {
		let t = [];
		for (let n of e) if (n.isFile) {
			let e = await new Promise((e, t) => n.file(e, t));
			this.paths.set(e, n.fullPath.replace(/^\//, "")), t.push(e);
		} else if (n.isDirectory) {
			let e = n.createReader();
			for (;;) {
				let n = await new Promise((t, n) => e.readEntries(t, n));
				if (!n.length) break;
				t.push(...await this.walk(n));
			}
		}
		return t;
	}
	setFileState(e, t) {
		let n = new Map(this.uploads);
		t ? n.set(e, t) : n.delete(e), this.uploads = n;
	}
	removeFile(e) {
		this.files.includes(e) && this.commit(this.files.filter((t) => t !== e));
	}
	commit(e, t = !0) {
		this.files = e, this.maxSize !== void 0 && e.some((e) => e.size > this.maxSize) && (this.invalid = !0), t && (this.announcement = this.i18n.t("filesSelected", { count: e.length })), g(this, "input"), g(this, "change");
	}
	onPick(e) {
		let t = e.target;
		t.files && this.addFiles(t.files, "browse"), t.value = "";
	}
	onZoneClick(e) {
		if (e.target.closest?.(".browse, [slot='actions']")) return;
		let t = this.renderRoot.querySelector(".preview");
		t && e.composedPath().includes(t) || this.showPicker();
	}
	hasFiles(e) {
		return !!e.dataTransfer && [...e.dataTransfer.types].includes("Files");
	}
	onDragEnter(e) {
		this.hasFiles(e) && (e.preventDefault(), this.dragDepth++, this.isDisabled || (this.dragging = !0));
	}
	onDragOver(e) {
		this.hasFiles(e) && (e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = this.isDisabled ? "none" : "copy"));
	}
	onDragLeave() {
		this.dragDepth = Math.max(0, this.dragDepth - 1), this.dragDepth || (this.dragging = !1);
	}
	onDrop(e) {
		if (!this.hasFiles(e)) return;
		e.preventDefault(), this.dragDepth = 0, this.dragging = !1;
		let t = e.dataTransfer;
		if (!t) return;
		let n = this.folders ? [...t.items].map((e) => e.webkitGetAsEntry?.()).filter((e) => !!e) : [];
		n.some((e) => e.isDirectory) ? this.walk(n).then((e) => this.addFiles(e, "drop")) : this.addFiles(t.files, "drop");
	}
	onPaste = (e) => {
		if (this.isDisabled || e.defaultPrevented || function(e) {
			let t = e.composedPath()[0], n = t?.tagName?.toLowerCase();
			return (n === "textarea" || n === "input" || !!t?.isContentEditable) && !!e.clipboardData?.types.includes("text/plain");
		}(e)) return;
		let t = function(e) {
			if (!e) return [];
			let t = [...e.files];
			if (!t.length) for (let n of [...e.items]) {
				let e = n.kind === "file" ? n.getAsFile() : null;
				e && t.push(e);
			}
			return t.map((e) => e.name ? e : new File([e], `pasted.${e.type.split("/")[1]?.split("+")[0] || "bin"}`, {
				type: e.type,
				lastModified: e.lastModified
			}));
		}(e.clipboardData);
		t.length && (e.preventDefault(), this.addFiles(t, "paste"));
	};
	listen() {
		document.removeEventListener("paste", this.onPagePaste), this.paste === "page" && this.isConnected && document.addEventListener("paste", this.onPagePaste);
	}
	onPagePaste = (e) => {
		this.paste === "page" && this.onPaste(e);
	};
	onReorder(e) {
		e.stopPropagation();
		let t = [...this.files], [n] = t.splice(e.detail.from, 1);
		t.splice(e.detail.to, 0, n), this.commit(t, !1);
	}
	onRemoveAll() {
		this.commit([]), this.updateComplete.then(() => this.control?.focus());
	}
	onRemove(e, t) {
		this.removeFile(e), this.updateComplete.then(() => {
			let e = this.renderRoot.querySelectorAll(".files > li, .tile");
			(e[Math.min(t, e.length - 1)]?.querySelector("bk-button.remove") ?? this.control)?.focus();
		});
	}
	renderFile(e, t) {
		let n = this.pathOf(e), r = this.i18n.locale, i = this.uploads.get(e), u = i?.state === "failed", s = i?.state === "uploading", l = s && i.progress !== void 0 && !Number.isNaN(i.progress) ? Math.min(1, Math.max(0, i.progress)) : void 0, a = this.broken.has(e) || u ? void 0 : this.previews.get(e), d = o`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>`, f = a ? o`<button type="button" class="media thumb ${s ? "busy" : ""}" part="thumb" aria-label=${this.i18n.t("viewItem", { item: n })}
          @click=${() => _(this, "select", { file: e })}><img src=${a} alt="" decoding="async"
          @error=${() => {
			this.broken.add(e), this.requestUpdate();
		}}>${s && l === void 0 ? d : c}</button>` : o`<span class="media">${s && l === void 0 ? d : o`<bk-icon name=${u ? "error" : e.type.startsWith("image/") ? "image" : "description"}></bk-icon>`}</span>`, g = u ? i.error || this.i18n.t("attachmentFailed") : l === void 0 ? h(e.size, { locale: r }) : `${m(r, l)} · ${h(e.size, { locale: r })}`;
		return o`<li class="file ${u ? "failed" : ""}" part="file">
      ${f}
      <span class="text"><span class="name" title=${n}>${n}</span><span class="meta">${g}</span></span>
      ${u && !this.isDisabled ? o`<bk-button variant="ghost" class="retry" size="sm" icon="refresh"
        label=${this.i18n.t("fileRetryItem", { item: n })} @click=${() => _(this, "retry", { file: e })}></bk-button>` : c}
      <bk-button variant="ghost" class="remove" icon="close" size="sm" label=${this.i18n.t("removeItem", { item: n })} ?disabled=${this.isDisabled}
        @click=${() => this.onRemove(e, t)}></bk-button>
      ${l === void 0 ? c : o`<bk-progress class="progress" size="sm" hide-label running value=${l * 100}
        label=${`${this.i18n.t("attachmentUploading")}: ${n}`}></bk-progress>`}
    </li>`;
	}
	renderTile(e, t) {
		let n = this.pathOf(e), r = this.uploads.get(e), i = r?.state === "failed", u = r?.state === "uploading", s = u && r.progress !== void 0 && !Number.isNaN(r.progress) ? Math.min(1, Math.max(0, r.progress)) : void 0, l = this.broken.has(e) || i ? void 0 : this.previews.get(e), a = o`${l ? o`<button type="button" class="thumb ${u ? "busy" : ""}" part="thumb" aria-label=${this.i18n.t("viewItem", { item: n })}
            @click=${() => _(this, "select", { file: e })}><img src=${l} alt="" decoding="async"
            @error=${() => {
			this.broken.add(e), this.requestUpdate();
		}}></button>` : o`<span class="tile-file" title=${n}><bk-icon name=${i ? "error" : e.type.startsWith("image/") ? "image" : "description"}></bk-icon><span
            class="name">${n}</span></span>`}
      ${u && s === void 0 ? o`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>` : c}
      ${i ? o`<span class="sr-only">${r.error || this.i18n.t("attachmentFailed")}</span>` : c}
      ${this.sortable ? o`<button type="button" class="position" part="position" data-sortable-handle ?disabled=${this.isDisabled}
        aria-label=${this.i18n.t("fileMoveItem", {
			item: n,
			position: t + 1
		})}>${t + 1}</button>` : c}
      ${i && !this.isDisabled ? o`<bk-button variant="ghost" floating class="tile-retry" size="sm" icon="refresh"
        label=${this.i18n.t("fileRetryItem", { item: n })} @click=${() => _(this, "retry", { file: e })}></bk-button>` : c}
      <bk-button variant="ghost" floating class="tile-remove remove" icon="close" size="sm" label=${this.i18n.t("removeItem", { item: n })} ?disabled=${this.isDisabled}
        @click=${() => this.onRemove(e, t)}></bk-button>
      ${s === void 0 ? c : o`<bk-progress class="progress" size="sm" hide-label running value=${s * 100}
        label=${`${this.i18n.t("attachmentUploading")}: ${n}`}></bk-progress>`}`;
		return this.sortable ? o`<div class="tile ${i ? "failed" : ""}" part="tile" data-sortable-label=${n}>${a}</div>` : o`<li class="tile ${i ? "failed" : ""}" part="tile">${a}</li>`;
	}
	renderTiles(e, t, n) {
		let r = this.multiple || this.folders, i = r && this.maxFiles !== void 0 && this.files.length >= this.maxFiles, u = this.browseLabel || this.i18n.t(r ? "fileAdd" : "fileReplace"), s = f(this.files, (e) => e, (e, t) => this.renderTile(e, t));
		return o`<div class="tiles ${this.dragging ? "dragging" : ""}" part="tiles"
        @dragenter=${this.onDragEnter} @dragover=${this.onDragOver} @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      ${this.sortable ? o`<bk-sortable class="tile-list" part="files" role="group" orientation="horizontal" label=${this.i18n.t("fileList")}
            aria-label=${this.i18n.t("fileList")} @reorder=${this.onReorder}>${s}</bk-sortable>` : o`<ul class="tile-list" part="files" aria-label=${this.i18n.t("fileList")}>${s}</ul>`}
      <button type="button" class="add" part="add" id="control" ?hidden=${i} ?disabled=${this.isDisabled}
        aria-labelledby=${d(this.label ? "label control" : void 0)}
        aria-label=${d(n ? `${n}, ${u}` : void 0)}
        aria-describedby=${d(t)} aria-invalid=${this.invalid ? "true" : "false"}
        @click=${() => this.showPicker()}><bk-icon name="add"></bk-icon><span>${u}</span></button>
      <slot name="actions" ?hidden=${i}></slot>
      ${e}
    </div>`;
	}
	render() {
		let e = this.validationText, t = v(this.fieldHint(this.hint), e), n = this.multiple || this.folders, r = this.browseLabel || this.i18n.t(n ? "fileBrowseMany" : "fileBrowse"), i = this.folderLabel || this.i18n.t("fileBrowseFolder"), u = this.label ? void 0 : this.forwardedName, s = o`<input type="file" tabindex="-1" aria-hidden="true" accept=${d(this.accept || void 0)} ?multiple=${n}
        ?disabled=${this.isDisabled} @change=${this.onPick} @click=${(e) => e.stopPropagation()} />
      ${this.folders ? o`<input type="file" webkitdirectory tabindex="-1" aria-hidden="true" ?disabled=${this.isDisabled}
        @change=${this.onPick} @click=${(e) => e.stopPropagation()} />` : c}`, l = this.slots.has("preview"), a = o`<div class="zone ${this.dragging ? "dragging" : ""} ${this.invalid ? "has-error" : ""} ${l ? "has-preview" : ""}" part="zone"
        aria-disabled=${d(this.isDisabled ? "true" : void 0)}
        @click=${this.onZoneClick} @dragenter=${this.onDragEnter} @dragover=${this.onDragOver}
        @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      ${l ? c : o`<bk-icon name=${this.icon}></bk-icon>`}
      <div class="preview" part="preview" ?hidden=${!l}><slot name="preview"></slot></div>
      <span class="line"><span class="prompt" id="prompt"><slot></slot>${this.slots.has("") ? c : this.i18n.t(this.folders ? "fileDropPromptFolders" : this.multiple ? "fileDropPromptMany" : "fileDropPrompt")}</span>
        <button type="button" class="browse" part="browse" id="control" ?disabled=${this.isDisabled}
          aria-labelledby=${d(this.label ? "label control" : void 0)}
          aria-label=${d(u ? `${u}, ${r}` : void 0)}
          aria-describedby=${d(t)} aria-invalid=${this.invalid ? "true" : "false"}
          @click=${() => this.showPicker()}>${r}</button>${this.folders ? o`<span aria-hidden="true"> · </span><button type="button"
          class="browse" part="browse-folder" id="folder" ?disabled=${this.isDisabled}
          aria-labelledby=${d(this.label ? "label folder" : void 0)}
          aria-label=${d(u ? `${u}, ${i}` : void 0)}
          @click=${() => this.showFolderPicker()}>${i}</button>` : c}${this.slots.has("actions") ? o`<span aria-hidden="true"> · </span>` : c}<slot name="actions"></slot></span>
      ${s}
    </div>`, _ = this.variant === "tiles" && this.files.length > 0 && !l, g = this.files.length > 0 && !_ && !l;
		return o`${y({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: _ ? this.renderTiles(s, t, u) : a
		})}
    ${g ? o`<ul class="files" part="files" aria-label=${this.i18n.t("fileList")}>
      ${f(this.files, (e) => e, (e, t) => this.renderFile(e, t))}
    </ul>` : c}
    ${n && this.files.length && !l ? o`<bk-bar class="footer" part="footer">
      <span>${this.maxFiles === void 0 ? this.i18n.t("fileCount", { count: this.files.length }) : this.i18n.t("fileCountOf", {
			count: this.files.length,
			max: this.maxFiles
		})}</span>
      <bk-button slot="end" class="remove-all" part="remove-all" variant="ghost" size="sm" ?disabled=${this.isDisabled}
        @click=${this.onRemoveAll}>${this.i18n.t("fileRemoveAll")}</bk-button>
    </bk-bar>` : c}
    <span class="sr-only" aria-live="polite">${this.announcement}</span>`;
	}
};
e("bk-input-file", x);
export { x as BkInputFile, b as acceptsFile };
