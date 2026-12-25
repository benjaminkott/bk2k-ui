import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/bar-5bifuOGR.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as o } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/define-WfZfIn-y.js";
import { t as d } from "./chunks/events-CslF_ewR.js";
import { C as e, t as r } from "./chunks/styles-BFPFCrrC.js";
import { i } from "./chunks/intl-B_XMJ9rF.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./bk-button.js";
import "./bk-progress.js";
import "./bk-spinner.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/refresh-CyjxOvYe.js";
import "./chunks/remove-DYF_4AwL.js";
// dist/i18n/parts/load/components/bk-attachment.js
l("en", "components/bk-attachment", {
	attachmentFailed: "Cannot attach the file.",
	attachmentUploading: "Uploading…",
	close: "Close",
	fileRetryItem: "Retry {item}",
	progress: "Progress",
	remove: "Remove",
	removeItem: "Remove {item}",
	viewItem: "View {item}"
}), c("components/bk-attachment", { de: () => import("./chunks/bk-attachment-Be4_EoNu.js") });
// dist/components/bk-attachment.js
var f = class extends t {
	static properties = {
		name: {},
		src: {},
		state: {
			reflect: !0,
			useDefault: !0
		},
		error: {},
		progress: { type: Number },
		retryable: {
			type: Boolean,
			reflect: !0
		},
		retryLabel: { attribute: "retry-label" },
		removeLabel: { attribute: "remove-label" },
		viewLabel: { attribute: "view-label" }
	};
	i18n = new o(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.name = "", this.src = "", this.state = "", this.error = "", this.progress = void 0, this.retryable = !1, this.retryLabel = "", this.removeLabel = "", this.viewLabel = "", this.internals.role = "group";
	}
	static styles = [
		r,
		e,
		u`
    :host { display: inline-flex; min-width: 0; --_bk-attachment-h: var(--bk-attachment-height, calc(2 * var(--bk-control-sm))); }
    .tile {
      position: relative; display: inline-flex; align-items: center; gap: var(--bk-attachment-gap, var(--bk-space-1-5));
      box-sizing: border-box; block-size: var(--_bk-attachment-h); min-width: 0; overflow: hidden;
      border: var(--bk-border-width) solid var(--bk-attachment-border, var(--bk-line));
      border-radius: var(--bk-attachment-radius, var(--bk-radius-md));
      background: var(--bk-attachment-bg, var(--bk-layer-sunken-bg)); color: var(--bk-attachment-fg, var(--bk-text));
    }
    :host([state="failed"]) .tile { border-color: var(--bk-attachment-failed-border, var(--bk-danger-solid)); }
    /* A file: its icon and name, with room at the end for the remove button. */
    .tile.file {
      padding-inline: var(--bk-space-3) calc(var(--bk-control-sm) + var(--bk-space-2));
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
    .thumb img { display: block; block-size: 100%; max-inline-size: var(--bk-attachment-image-max-width, calc(2.5 * var(--_bk-attachment-h))); object-fit: cover; }
    @media (hover: hover) { .tile:has(> .thumb:hover) { border-color: var(--bk-line-hover); } }
    .thumb:focus { outline: none; }
    .thumb:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([state="uploading"]) img { opacity: var(--bk-disabled-opacity); }
    .busy {
      position: absolute; inset: 0; display: grid; place-items: center;
      background: var(--bk-attachment-busy-bg, color-mix(in oklab, var(--bk-layer-base-bg) 60%, transparent));
    }
    .failed { position: absolute; inset-inline-start: var(--bk-space-1); inset-block-end: var(--bk-space-1); --bk-icon-size: var(--bk-icon-md); color: var(--bk-danger-text);
      border-radius: var(--bk-radius-full); background: var(--bk-attachment-bg, var(--bk-layer-sunken-bg)); }
    .pct { flex: none; font-size: var(--bk-text-xs); font-family: var(--bk-font); font-variant-numeric: tabular-nums; color: var(--bk-attachment-progress-pct-color, var(--bk-text-muted)); }
    .busy .pct { color: var(--bk-attachment-fg, var(--bk-text)); }
    .progress {
      position: absolute; inset-inline: 0; inset-block-end: 0;
      --bk-progress-height: var(--bk-attachment-progress-height, var(--bk-space-1)); --bk-progress-radius: 0;
    }
    .retry { flex: none; margin-inline-start: calc(-1 * var(--bk-space-1)); }
    .tile.image .retry { position: absolute; inset-inline-end: var(--bk-space-0); inset-block-end: var(--bk-space-1); }
    .remove { position: absolute; inset-block-start: var(--bk-space-0); inset-inline-end: var(--bk-space-0); }
    @media (forced-colors: active) { .tile { border-color: CanvasText; } }
  `
	];
	willUpdate(a) {
		a.has("name") && (this.internals.ariaLabel = this.name || null);
	}
	render() {
		let t = this.name, u = this.state === "failed" ? this.error || this.i18n.t("attachmentFailed") : "", c = this.state === "uploading" && this.progress !== void 0 && !Number.isNaN(this.progress) ? Math.min(1, Math.max(0, this.progress)) : void 0, l = c === void 0 ? "" : i(this.i18n.locale, c);
		return a`<div class="tile ${this.src ? "image" : "file"}" part="base" title=${this.error || t}>
      ${this.src ? a`<button class="thumb" part="thumb" type="button" aria-label=${this.viewLabel || this.i18n.t("viewItem", { item: t })}
            @click=${() => d(this, "select")}><img src=${this.src} alt=""></button>` : a`${this.state === "uploading" && c === void 0 ? a`<bk-spinner class="kind" variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>` : a`<bk-icon class="kind" name=${u ? "error" : "description"}></bk-icon>`}<span class="name">${t}</span>${c === void 0 ? n : a`<span class="pct" aria-hidden="true">${l}</span>`}`}
      ${this.state === "uploading" && this.src ? a`<span class="busy">${c === void 0 ? a`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>` : a`<span class="pct" aria-hidden="true">${l}</span>`}</span>` : n}
      ${c === void 0 ? n : a`<bk-progress class="progress" part="progress" size="sm" hide-label value=${c * 100}
        label=${`${this.i18n.t("attachmentUploading")}: ${t}`}></bk-progress>`}
      ${u && this.src ? a`<bk-icon class="failed" name="error"></bk-icon>` : n}
      ${u ? a`<span class="sr-only">${u}</span>` : n}
      ${u && this.retryable ? a`<bk-button variant="ghost" class="retry" part="retry" size="sm" icon="refresh"
        label=${this.retryLabel || this.i18n.t("fileRetryItem", { item: t })} @click=${() => d(this, "retry")}></bk-button>` : n}
      <bk-button variant="ghost" class="remove" part="remove" size="sm" floating icon="close" label=${this.removeLabel || this.i18n.t("removeItem", { item: t })}
        @click=${() => d(this, "remove")}></bk-button>
    </div>`;
	}
};
s("bk-attachment", f);
export { f as BkAttachment };
