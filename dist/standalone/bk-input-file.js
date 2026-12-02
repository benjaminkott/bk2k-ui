import { p as e, s as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { t as i } from "./chunks/if-defined-BC5fIZRc.js";
import { t as a } from "./chunks/repeat-BYCV8B00.js";
import { t as o } from "./chunks/i18n-CzvfUhTl.js";
import { n as s, t as c } from "./chunks/events-DQ4e9cPN.js";
import { t as l } from "./chunks/format-BLv7wxWS.js";
import { n as u, t as d } from "./chunks/field-DOeP_Pt8.js";
import { t as f } from "./chunks/form-control-APD7mgD_.js";
import { s as p, t as m } from "./chunks/styles-D8KtnTo9.js";
import "./bk-attachment.js";
import "./chunks/bk-icon-sjDnBMdf.js";
import "./bk-button.js";
// dist/components/bk-input-file.js
function h(e, t) {
	let n = t.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
	if (!n.length) return !0;
	let r = e.name.toLowerCase(), i = (e.type || "").toLowerCase();
	return n.some((e) => e.startsWith(".") ? r.endsWith(e) : e.endsWith("/*") ? i.startsWith(e.slice(0, -1)) : i === e);
}
var g = (e, t) => e.name === t.name && e.size === t.size && e.lastModified === t.lastModified, _ = class extends f {
	static properties = {
		...f.properties,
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
		icon: {},
		size: { reflect: !0 },
		browseLabel: { attribute: "browse-label" },
		folderLabel: { attribute: "folder-label" },
		files: { attribute: !1 },
		dragging: { state: !0 },
		announcement: { state: !0 },
		uploads: { state: !0 }
	};
	i18n = new o(this);
	paths = /* @__PURE__ */ new WeakMap();
	dragDepth = 0;
	constructor() {
		super(), this.optional = !1, this.label = "", this.hint = "", this.accept = "", this.multiple = !1, this.folders = !1, this.folderLabel = "", this.icon = "upload", this.size = "md", this.browseLabel = "", this.files = [], this.dragging = !1, this.announcement = "", this.maxSize = void 0, this.uploads = /* @__PURE__ */ new Map(), this.addEventListener("paste", this.onPaste);
	}
	static styles = [
		m,
		p,
		e`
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
      font-size: var(--_bk-input-file-font); line-height: var(--bk-leading-tight); text-align: center;
      cursor: pointer; transition: border-color var(--bk-duration-fast), background-color var(--bk-duration-fast), box-shadow var(--bk-duration-fast);
    }
    .zone bk-icon { --bk-icon-size: var(--_bk-input-file-icon-size); color: var(--bk-input-file-icon-color, currentColor); }
    @media (hover: hover) { :host(:not([disabled])) .zone:hover:not(:focus-within) { border-color: var(--bk-input-file-hover-border, var(--bk-line-hover)); } }
    /* The zone is the field: it shows focus on any focus, like the box of an input. */
    .zone:focus-within {
      border-color: var(--bk-input-file-active-border, var(--bk-accent-solid));
      box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus));
    }
    .zone.dragging {
      border-style: solid; border-color: var(--bk-input-file-active-border, var(--bk-accent-solid));
      background: var(--bk-input-file-active-bg, var(--bk-accent-soft));
    }
    .zone.has-error { border-color: var(--bk-danger-solid); }
    :host([disabled]) .zone { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .prompt { display: inline; }
    .browse {
      position: relative; display: inline-flex; align-items: center; min-block-size: var(--bk-space-6); padding: 0; margin: 0; border: 0; background: none;
      font: inherit; font-weight: var(--bk-weight-medium); color: var(--bk-input-file-browse-fg, var(--bk-accent-text));
      text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; outline: none;
    }
    .browse::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, max(calc(-1 * var(--bk-space-1)), calc((100% - var(--bk-target-min)) / 2))); }
    .browse:disabled { cursor: not-allowed; }
    input[type="file"] { display: none; }
    .files { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--bk-space-0); }
    .file {
      display: flex; align-items: center; gap: var(--bk-input-file-file-gap, var(--bk-space-2));
      padding-inline-start: var(--bk-space-2); min-block-size: var(--bk-control-sm);
      font-size: var(--bk-type-small); color: var(--bk-text);
    }
    .file bk-icon { flex: none; --bk-icon-size: var(--bk-icon-sm); color: var(--bk-text-muted); }
    .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .size { flex: none; color: var(--bk-input-file-file-meta, var(--bk-text-muted)); font-size: var(--bk-text-xs); font-variant-numeric: tabular-nums; }
    .upload { display: flex; min-width: 0; }
    @media (forced-colors: active) {
      .zone { border-color: CanvasText; }
      .zone:focus-within, .zone.dragging { border-color: Highlight; outline: 2px solid Highlight; }
      .browse { color: LinkText; }
    }
  `
	];
	get control() {
		return this.renderRoot?.querySelector("#control") ?? null;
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
					max: l(this.maxSize, { locale: t })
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
	addFiles(e) {
		let t = [...e].filter((e) => h(e, this.accept));
		if (!t.length || this.isDisabled) return;
		let n = (e, t) => g(e, t) && this.pathOf(e) === this.pathOf(t), r = this.multiple || this.folders ? [...this.files, ...t.filter((e) => !this.files.some((t) => n(e, t)))] : [t[0]];
		this.commit(r);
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
	commit(e) {
		this.files = e, this.maxSize !== void 0 && e.some((e) => e.size > this.maxSize) && (this.invalid = !0), this.announcement = this.i18n.t("filesSelected", { count: e.length }), c(this, "input"), c(this, "change");
	}
	onPick(e) {
		let t = e.target;
		t.files && this.addFiles(t.files), t.value = "";
	}
	onZoneClick(e) {
		e.target.closest?.(".browse") || this.showPicker();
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
		n.some((e) => e.isDirectory) ? this.walk(n).then((e) => this.addFiles(e)) : this.addFiles(t.files);
	}
	onPaste = (e) => {
		let t = e.clipboardData?.files;
		t?.length && !this.isDisabled && (e.preventDefault(), this.addFiles(t));
	};
	onRemove(e, t) {
		this.removeFile(e), this.updateComplete.then(() => {
			let e = this.renderRoot.querySelectorAll(".files > li"), n = e[Math.min(t, e.length - 1)];
			(n?.querySelector("bk-button") ?? n?.querySelector("bk-attachment")?.shadowRoot?.querySelector(".remove") ?? this.control)?.focus();
		});
	}
	renderUpload(e, t) {
		let n = this.uploads.get(e), a = (e) => e.stopPropagation();
		return r`<li class="upload" part="file">
      <bk-attachment name=${this.pathOf(e)} state=${n.state === "done" ? "" : n.state} progress=${i(n.state === "uploading" ? n.progress : void 0)}
        error=${n.error ?? ""} ?retryable=${n.state === "failed" && !this.isDisabled}
        @remove=${(n) => {
			a(n), this.isDisabled || this.onRemove(e, t);
		}}
        @retry=${(t) => {
			a(t), s(this, "retry", { file: e });
		}}></bk-attachment>
    </li>`;
	}
	render() {
		let e = this.validationText, n = d(this.hint, e), o = this.multiple || this.folders, s = this.browseLabel || this.i18n.t(o ? "fileBrowseMany" : "fileBrowse"), c = this.folderLabel || this.i18n.t("fileBrowseFolder"), f = this.label ? void 0 : this.forwardedName, p = r`<div class="zone ${this.dragging ? "dragging" : ""} ${this.invalid ? "has-error" : ""}" part="zone"
        aria-disabled=${i(this.isDisabled ? "true" : void 0)}
        @click=${this.onZoneClick} @dragenter=${this.onDragEnter} @dragover=${this.onDragOver}
        @dragleave=${this.onDragLeave} @drop=${this.onDrop}>
      <bk-icon name=${this.icon}></bk-icon>
      <span><span class="prompt" id="prompt"><slot>${this.i18n.t(this.folders ? "fileDropPromptFolders" : this.multiple ? "fileDropPromptMany" : "fileDropPrompt")}</slot></span>
        <button type="button" class="browse" part="browse" id="control" ?disabled=${this.isDisabled}
          aria-labelledby=${i(this.label ? "label control" : void 0)}
          aria-label=${i(f ? `${f}, ${s}` : void 0)}
          aria-describedby=${i(n)} aria-invalid=${this.invalid ? "true" : "false"}
          @click=${() => this.showPicker()}>${s}</button>${this.folders ? r`<span aria-hidden="true"> · </span><button type="button"
          class="browse" part="browse-folder" id="folder" ?disabled=${this.isDisabled}
          aria-labelledby=${i(this.label ? "label folder" : void 0)}
          aria-label=${i(f ? `${f}, ${c}` : void 0)}
          @click=${() => this.showFolderPicker()}>${c}</button>` : t}</span>
      <input type="file" tabindex="-1" aria-hidden="true" accept=${i(this.accept || void 0)} ?multiple=${o}
        ?disabled=${this.isDisabled} @change=${this.onPick} @click=${(e) => e.stopPropagation()} />
      ${this.folders ? r`<input type="file" webkitdirectory tabindex="-1" aria-hidden="true" ?disabled=${this.isDisabled}
        @change=${this.onPick} @click=${(e) => e.stopPropagation()} />` : t}
    </div>`;
		return r`${u({
			label: this.label,
			hint: this.hint,
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: p
		})}
    ${this.files.length ? r`<ul class="files" part="files" aria-label=${this.i18n.t("fileList")}>
      ${a(this.files, (e) => e, (e, t) => this.uploads.has(e) ? this.renderUpload(e, t) : r`<li class="file" part="file">
        <bk-icon name=${e.type.startsWith("image/") ? "image" : "description"}></bk-icon>
        <span class="name" title=${this.pathOf(e)}>${this.pathOf(e)}</span>
        <span class="size">${l(e.size, { locale: this.i18n.locale })}</span>
        <bk-button variant="ghost" icon="close" size="sm" label=${this.i18n.t("removeItem", { item: this.pathOf(e) })} ?disabled=${this.isDisabled}
          @click=${() => this.onRemove(e, t)}></bk-button>
      </li>`)}
    </ul>` : t}
    <span class="sr-only" aria-live="polite">${this.announcement}</span>`;
	}
};
n("bk-input-file", _);
export { _ as BkInputFile, h as acceptsFile };
