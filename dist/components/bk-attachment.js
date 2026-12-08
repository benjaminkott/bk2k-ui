import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import { formatPercent } from "../charts/format.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-progress.js";
import "./bk-spinner.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/error.js";
import "../icons/set/refresh.js";
import "../icons/set/remove.js";
import "#bk/i18n/parts/en/components/bk-attachment.js";
import "#bk/i18n/parts/de/components/bk-attachment.js";
import "#bk/i18n/parts/load/components/bk-attachment.js";
class BkAttachment extends LitElement {
  static properties = {
    name: {},
    src: {},
    state: { reflect: true, useDefault: true },
    error: {},
    progress: { type: Number },
    retryable: { type: Boolean, reflect: true },
    retryLabel: { attribute: "retry-label" },
    removeLabel: { attribute: "remove-label" },
    viewLabel: { attribute: "view-label" }
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  constructor() {
    super();
    this.name = "";
    this.src = "";
    this.state = "";
    this.error = "";
    this.progress = void 0;
    this.retryable = false;
    this.retryLabel = "";
    this.removeLabel = "";
    this.viewLabel = "";
    this.internals.role = "group";
  }
  static styles = [base, srOnly, css`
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
  `];
  willUpdate(changed) {
    if (changed.has("name"))
      this.internals.ariaLabel = this.name || null;
  }
  render() {
    const item = this.name;
    const failed = this.state === "failed" ? this.error || this.i18n.t("attachmentFailed") : "";
    const p = this.state === "uploading" && this.progress !== void 0 && !Number.isNaN(this.progress) ? Math.min(1, Math.max(0, this.progress)) : void 0;
    const pct = p === void 0 ? "" : formatPercent(this.i18n.locale, p);
    return html`<div class="tile ${this.src ? "image" : "file"}" part="base" title=${this.error || item}>
      ${this.src ? html`<button class="thumb" part="thumb" type="button" aria-label=${this.viewLabel || this.i18n.t("viewItem", { item })}
            @click=${() => emit(this, "select")}><img src=${this.src} alt=""></button>` : html`${this.state === "uploading" && p === void 0 ? html`<bk-spinner class="kind" variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>` : html`<bk-icon class="kind" name=${failed ? "error" : "description"}></bk-icon>`}<span class="name">${item}</span>${p !== void 0 ? html`<span class="pct" aria-hidden="true">${pct}</span>` : nothing}`}
      ${this.state === "uploading" && this.src ? html`<span class="busy">${p !== void 0 ? html`<span class="pct" aria-hidden="true">${pct}</span>` : html`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>`}</span>` : nothing}
      ${p !== void 0 ? html`<bk-progress class="progress" part="progress" size="sm" hide-label value=${p * 100}
        label=${`${this.i18n.t("attachmentUploading")}: ${item}`}></bk-progress>` : nothing}
      ${failed && this.src ? html`<bk-icon class="failed" name="error"></bk-icon>` : nothing}
      ${failed ? html`<span class="sr-only">${failed}</span>` : nothing}
      ${failed && this.retryable ? html`<bk-button variant="ghost" class="retry" part="retry" size="sm" icon="refresh"
        label=${this.retryLabel || this.i18n.t("fileRetryItem", { item })} @click=${() => emit(this, "retry")}></bk-button>` : nothing}
      <bk-button variant="ghost" class="remove" part="remove" size="sm" floating icon="close" label=${this.removeLabel || this.i18n.t("removeItem", { item })}
        @click=${() => emit(this, "remove")}></bk-button>
    </div>`;
  }
}
define("bk-attachment", BkAttachment);
export {
  BkAttachment
};
//# sourceMappingURL=bk-attachment.js.map
