import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-CnYSErhI.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/host-vars-B8vg3QrR.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/bar-T9aG15j3.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { c as i, l as a, t as o } from "./chunks/i18n-BSqUlzdX.js";
import { t as s } from "./chunks/define-C0eNrWwq.js";
import { t as c } from "./chunks/events-CslF_ewR.js";
import { C as l, t as u } from "./chunks/styles-QZza-cKi.js";
import { i as d } from "./chunks/intl-B_XMJ9rF.js";
import "./chunks/bk-icon-4P29r_Z8.js";
import "./bk-button.js";
import "./bk-progress.js";
import "./bk-spinner.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/refresh-BeOCgDeL.js";
import "./chunks/remove-3A4Fpn3J.js";
// dist/i18n/parts/load/components/bk-attachment.js
a("en", "components/bk-attachment", {
	attachmentFailed: "Cannot attach the file.",
	attachmentUploading: "Uploading…",
	close: "Close",
	fileRetryItem: "Retry {item}",
	progress: "Progress",
	remove: "Remove",
	removeItem: "Remove {item}",
	viewItem: "View {item}"
}), i("components/bk-attachment", { de: () => import("./chunks/bk-attachment-B9RN4Vp6.js") });
// dist/components/bk-attachment.js
var f = class extends n {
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
		u,
		l,
		r`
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
	willUpdate(e) {
		e.has("name") && (this.internals.ariaLabel = this.name || null);
	}
	render() {
		let n = this.name, r = this.state === "failed" ? this.error || this.i18n.t("attachmentFailed") : "", i = this.state === "uploading" && this.progress !== void 0 && !Number.isNaN(this.progress) ? Math.min(1, Math.max(0, this.progress)) : void 0, a = i === void 0 ? "" : d(this.i18n.locale, i);
		return e`<div class="tile ${this.src ? "image" : "file"}" part="base" title=${this.error || n}>
      ${this.src ? e`<button class="thumb" part="thumb" type="button" aria-label=${this.viewLabel || this.i18n.t("viewItem", { item: n })}
            @click=${() => c(this, "select")}><img src=${this.src} alt=""></button>` : e`${this.state === "uploading" && i === void 0 ? e`<bk-spinner class="kind" variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>` : e`<bk-icon class="kind" name=${r ? "error" : "description"}></bk-icon>`}<span class="name">${n}</span>${i === void 0 ? t : e`<span class="pct" aria-hidden="true">${a}</span>`}`}
      ${this.state === "uploading" && this.src ? e`<span class="busy">${i === void 0 ? e`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>` : e`<span class="pct" aria-hidden="true">${a}</span>`}</span>` : t}
      ${i === void 0 ? t : e`<bk-progress class="progress" part="progress" size="sm" hide-label value=${i * 100}
        label=${`${this.i18n.t("attachmentUploading")}: ${n}`}></bk-progress>`}
      ${r && this.src ? e`<bk-icon class="failed" name="error"></bk-icon>` : t}
      ${r ? e`<span class="sr-only">${r}</span>` : t}
      ${r && this.retryable ? e`<bk-button variant="ghost" class="retry" part="retry" size="sm" icon="refresh"
        label=${this.retryLabel || this.i18n.t("fileRetryItem", { item: n })} @click=${() => c(this, "retry")}></bk-button>` : t}
      <bk-button variant="ghost" class="remove" part="remove" size="sm" floating icon="close" label=${this.removeLabel || this.i18n.t("removeItem", { item: n })}
        @click=${() => c(this, "remove")}></bk-button>
    </div>`;
	}
};
s("bk-attachment", f);
export { f as BkAttachment };
