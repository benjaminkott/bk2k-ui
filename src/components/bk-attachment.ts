import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import { formatPercent } from "../internal/intl.js";
import "./bk-icon.js";
import "./bk-button.js";
import "./bk-progress.js";
import "./bk-spinner.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/error.js";
import "../icons/set/refresh.js";
import "../icons/set/remove.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-attachment.js";
import "#bk/i18n/parts/de/components/bk-attachment.js";
import "#bk/i18n/parts/load/components/bk-attachment.js";
// end of texts

/**
 * One attached file before the app sends it. An image shows as a thumbnail. Any other file shows as an
 * icon and its name. A button removes the file.
 *
 * Put the attachments of a message in the `header` slot
 * of `<bk-composer>`: the header region puts them in a row that wraps.
 *
 * ```html
 * <bk-composer>
 *   <bk-attachment slot="header" name="screenshot.png" src="blob:…"></bk-attachment>
 *   <bk-attachment slot="header" name="notes.md" state="uploading"></bk-attachment>
 * </bk-composer>
 * ```
 *
 * - `name` is the file name. `src` makes the tile a thumbnail of that image.
 * - `state="uploading"` dims the thumbnail and shows a spinner. `state="failed"` shows the danger
 *   border and an error mark (it replaces the icon of a file). `error` is the tooltip and the text for
 *   screen readers.
 * - `progress` (0..1) with `state="uploading"` shows a progress bar along the bottom edge. A file also
 *   shows the percentage. Without `progress`, the spinner shows.
 * - `retryable` with `state="failed"` shows a retry button that fires `retry`.
 * - The thumbnail is a button that fires `select`. The app shows the image, for example in a `<bk-lightbox>`.
 *   The remove button fires `remove`. Both events bubble.
 *
 * The remove button is on top of the tile, so it stays readable over a photo.
 *
 * The element is a control, not a container: the tile is its control box, like the fill of a chip.
 *
 * @csspart base - The tile.
 * @csspart thumb - The thumbnail button (only with `src`).
 * @csspart remove - The remove button.
 * @csspart retry - The retry button (`retryable`, failed).
 * @csspart progress - The upload bar (`progress`).
 * @cssprop --bk-attachment-height - Height of the tile (default 2 × --bk-control-sm).
 * @cssprop --bk-attachment-bg - Background (default --bk-layer-sunken-bg).
 * @cssprop --bk-attachment-fg - Text colour of the name of a file (default --bk-text).
 * @cssprop --bk-attachment-border - Border colour (default --bk-line).
 * @cssprop --bk-attachment-failed-border - Border colour of `state="failed"` (default --bk-danger-solid).
 * @cssprop --bk-attachment-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-attachment-gap - Space between the icon of a file and its name (default --bk-space-1-5).
 * @cssprop --bk-attachment-file-max-width - Maximum width of a file tile; the name ends in an ellipsis (default 3 × --bk-measure-min).
 * @cssprop --bk-attachment-image-max-width - Maximum width of a thumbnail (default 2.5 × the height).
 * @cssprop --bk-attachment-busy-bg - Veil on a tile while it uploads (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-attachment-progress-height - Height of the upload bar (default --bk-space-1).
 * @cssprop --bk-attachment-progress-pct-color - Colour of the percentage (default --bk-text-muted).
 * @fires {Event} retry - The user activates the retry button of a failed file (`retryable`).
 * @fires {Event} select - The user activates the thumbnail to view the image.
 * @fires {Event} remove - The user activates the remove button.
 *
 * @tag bk-attachment
 * @a11y The tile is a `group` that `name` names. An image is a button (i18n `viewItem`) that fires `select`. The remove and retry buttons name the file (i18n `removeItem`, `fileRetryItem`). During an upload a named spinner or progress bar shows the state. The error is text for screen readers.
 */
export class BkAttachment extends BkElement {
  static properties = {
    name: {},
    src: {},
    state: { reflect: true, useDefault: true },
    error: {},
    progress: { type: Number },
    retryable: { type: Boolean, reflect: true },
    retryLabel: { attribute: "retry-label" },
    removeLabel: { attribute: "remove-label" },
    viewLabel: { attribute: "view-label" },
  };

  /** File name. */
  declare name: string;
  /** Image URL. The tile shows the image as a thumbnail. */
  declare src: string;
  /** `""` (attached), `uploading` or `failed`. */
  declare state: "" | "uploading" | "failed";
  /** Why the app could not attach the file. It is the tooltip and the screen reader text of `failed`. */
  declare error: string;
  /** Upload progress from 0 to 1 while `state="uploading"`. It shows a bar and the percentage. Without it, the spinner shows. */
  declare progress: number | undefined;
  /** Shows a retry button when `state="failed"`; it fires `retry`. */
  declare retryable: boolean;
  /** Accessible name of the retry button (default: i18n `fileRetryItem`, "Retry {item}"). */
  declare retryLabel: string;
  /** Accessible name of the remove button (default: i18n `removeItem`, "Remove {item}" with the name). */
  declare removeLabel: string;
  /** Accessible name of the thumbnail (default: i18n `viewItem`, "View {item}" with the name). */
  declare viewLabel: string;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.name = "";
    this.src = "";
    this.state = "";
    this.error = "";
    this.progress = undefined;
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

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("name")) this.internals.ariaLabel = this.name || null;
  }

  render() {
    const item = this.name;
    const failed = this.state === "failed" ? this.error || this.i18n.t("attachmentFailed") : "";
    const p = this.state === "uploading" && this.progress !== undefined && !Number.isNaN(this.progress) ? Math.min(1, Math.max(0, this.progress)) : undefined;
    const pct = p === undefined ? "" : formatPercent(this.i18n.locale, p);
    return html`<div class="tile ${this.src ? "image" : "file"}" part="base" title=${this.error || item}>
      ${this.src
        ? html`<button class="thumb" part="thumb" type="button" aria-label=${this.viewLabel || this.i18n.t("viewItem", { item })}
            @click=${() => emit(this, "select")}><img src=${this.src} alt=""></button>`
        : html`${this.state === "uploading" && p === undefined
          ? html`<bk-spinner class="kind" variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>`
          : html`<bk-icon class="kind" name=${failed ? "error" : "description"}></bk-icon>`}<span class="name">${item}</span>${p !== undefined ? html`<span class="pct" aria-hidden="true">${pct}</span>` : nothing}`}
      ${this.state === "uploading" && this.src ? html`<span class="busy">${p !== undefined
        ? html`<span class="pct" aria-hidden="true">${pct}</span>`
        : html`<bk-spinner variant="pulse" label=${this.i18n.t("attachmentUploading")}></bk-spinner>`}</span>` : nothing}
      ${p !== undefined ? html`<bk-progress class="progress" part="progress" size="sm" hide-label value=${p * 100}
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

declare global {
  interface HTMLElementTagNameMap { "bk-attachment": BkAttachment; }
}
