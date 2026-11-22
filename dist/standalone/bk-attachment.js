import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { p as s, t as c } from "./chunks/styles-DGcyDZbc.js";
import "./chunks/bk-icon-BAW6f1lK.js";
import "./bk-icon-button.js";
import "./bk-spinner.js";
// dist/components/bk-attachment.js
var l = class extends e {
	static properties = {
		name: {},
		src: {},
		state: { reflect: !0 },
		error: {},
		removeLabel: { attribute: "remove-label" },
		viewLabel: { attribute: "view-label" }
	};
	i18n = new a(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.name = "", this.src = "", this.state = "", this.error = "", this.removeLabel = "", this.viewLabel = "", this.internals.role = "group";
	}
	static styles = [
		c,
		s,
		t`
    :host { display: inline-flex; min-width: 0; --_h: var(--bk-attachment-height, calc(2 * var(--bk-control-sm))); }
    .tile {
      position: relative; display: inline-flex; align-items: center; gap: var(--bk-attachment-gap, var(--bk-space-1-5));
      box-sizing: border-box; block-size: var(--_h); min-width: 0; overflow: hidden;
      border: var(--bk-border-width) solid var(--bk-attachment-border, var(--bk-line));
      border-radius: var(--bk-attachment-radius, var(--bk-radius-md));
      background: var(--bk-attachment-bg, var(--bk-layer-sunken-bg)); color: var(--bk-attachment-fg, var(--bk-text));
    }
    :host([state="failed"]) .tile { border-color: var(--bk-attachment-failed-border, var(--bk-danger-solid)); }
    /* A file: its icon and name, with room at the end for the remove button. */
    .tile.file {
      padding-inline: var(--bk-space-3) calc(var(--bk-control-sm) + var(--bk-space-1));
      max-inline-size: var(--bk-attachment-file-max-width, calc(3 * var(--bk-measure-min)));
      font-family: var(--bk-font-mono); font-size: var(--bk-text-sm);
    }
    .kind { flex: none; --bk-icon-size: var(--bk-icon-lg); color: var(--bk-text-muted); }
    /* A file that failed shows the error in place of its icon; an image keeps a mark in its corner. */
    :host([state="failed"]) .kind { color: var(--bk-danger-text); }
    .name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* An image: the thumbnail fills the tile and opens the image. */
    .thumb { position: relative; display: block; block-size: 100%; margin: 0; padding: 0; border: 0; border-radius: inherit; background: none; cursor: zoom-in; }
    .thumb:active::after { content: ""; position: absolute; inset: 0; background: var(--bk-pressed); }
    .thumb img { display: block; block-size: 100%; max-inline-size: var(--bk-attachment-image-max-width, calc(2.5 * var(--_h))); object-fit: cover; }
    @media (hover: hover) { .tile:has(> .thumb:hover) { border-color: var(--bk-line-hover); } }
    .thumb:focus { outline: none; }
    .thumb:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([state="uploading"]) img { opacity: var(--bk-disabled-opacity); }
    .busy {
      position: absolute; inset: 0; display: grid; place-items: center;
      background: var(--bk-attachment-busy-bg, color-mix(in oklab, var(--bk-layer-base-bg) 60%, transparent));
    }
    .failed { position: absolute; inset-inline-start: var(--bk-space-1); inset-block-end: var(--bk-space-1); --bk-icon-size: var(--bk-icon-md); color: var(--bk-danger-text); }
    .remove { position: absolute; inset-block-start: var(--bk-space-0); inset-inline-end: var(--bk-space-0); }
    @media (forced-colors: active) { .tile { border-color: CanvasText; } }
  `
	];
	willUpdate(e) {
		e.has("name") && (this.internals.ariaLabel = this.name || null);
	}
	render() {
		let e = this.name, t = this.state === "failed" ? this.error || this.i18n.t("attachmentFailed") : "";
		return n`<div class="tile ${this.src ? "image" : "file"}" part="base" title=${this.error || e}>
      ${this.src ? n`<button class="thumb" part="thumb" type="button" aria-label=${this.viewLabel || this.i18n.t("viewItem", { item: e })}
            @click=${() => o(this, "select")}><img src=${this.src} alt=""></button>` : n`<bk-icon class="kind" name=${t ? "error" : "description"}></bk-icon><span class="name">${e}</span>`}
      ${this.state === "uploading" ? n`<span class="busy"><bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner></span>` : r}
      ${t && this.src ? n`<bk-icon class="failed" name="error"></bk-icon>` : r}
      ${t ? n`<span class="sr-only">${t}</span>` : r}
      <bk-icon-button class="remove" part="remove" size="sm" floating icon="close" label=${this.removeLabel || this.i18n.t("removeItem", { item: e })}
        @click=${() => o(this, "remove")}></bk-icon-button>
    </div>`;
	}
};
i("bk-attachment", l);
export { l as BkAttachment };
