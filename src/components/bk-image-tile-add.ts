import { LitElement, css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { SlotController, defaultSlot } from "../internal/slots.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/label.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-image-tile-add.js";
import "#bk/i18n/parts/de/components/bk-image-tile-add.js";
import "#bk/i18n/parts/load/components/bk-image-tile-add.js";
// end of texts

/**
 * The tile that adds a picture to a grid of `bk-image-tile`. It is a button with a dashed edge and has the size of the
 * picture of a tile: the same ratio, the same corners. Put it first or last in the grid.
 *
 * ```html
 * <bk-image-tile-add @add=${openFilePicker}></bk-image-tile-add>
 * ```
 *
 * The app decides what `add` does: it opens a file picker, a dialog or an editor. To also accept files that the user drops, put the
 * tile in a `<bk-drop-target accept="Files" effect="copy">`. A form field with a list of its files is `bk-input-file`.
 *
 * @slot - The text, instead of `label`: a label and a short hint. It names the button, so put no control in it.
 * @csspart base - The button.
 * @csspart icon - The icon.
 * @csspart label - The text.
 * @cssprop --bk-image-tile-ratio - Aspect ratio when `ratio` is not set (default 1). The tiles of the grid read it too.
 * @cssprop --bk-image-tile-radius - Corner radius (default --bk-radius-container, else --bk-radius-lg). The tiles of the grid read it too.
 * @cssprop --bk-image-tile-add-bg - Background (default transparent).
 * @cssprop --bk-image-tile-add-hover-bg - Background on hover (default --bk-hover).
 * @cssprop --bk-image-tile-add-pressed-bg - Background while it is pressed (default --bk-pressed).
 * @cssprop --bk-image-tile-add-border - Colour of the dashed edge (default --bk-line-strong).
 * @cssprop --bk-image-tile-add-hover-border - Colour of the dashed edge on hover (default --bk-line-hover).
 * @cssprop --bk-image-tile-add-fg - Colour of the text and the icon (default --bk-text-muted).
 * @cssprop --bk-image-tile-add-hover-fg - Colour of the text and the icon on hover (default --bk-text).
 * @cssprop --bk-image-tile-add-font-size - Text size (default --bk-type-small).
 * @cssprop --bk-image-tile-add-icon-size - Size of the icon (default --bk-icon-lg).
 * @cssprop --bk-image-tile-add-padding - Padding (default --bk-space-3).
 * @fires {Event} add - The user activates the tile (click, Enter, Space). Bubbles, composed.
 * @keyboard Enter, Space - Fires `add`.
 * @a11y A native button that its text names. The icon is decoration.
 * @tag bk-image-tile-add
 */
export class BkImageTileAdd extends BkElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    label: {},
    icon: {},
    ratio: { reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** The text (default: i18n `addPicture`). The default slot takes rich content instead. */
  declare label: string;
  /** Name of the icon above the text (default `add`). */
  declare icon: string;
  /** Aspect ratio, as in CSS (`4/3`; `4:3` also works). Unset: `--bk-image-tile-ratio`, else a square. */
  declare ratio: string | undefined;
  /** The user cannot add a picture now. */
  declare disabled: boolean;

  private slots = new SlotController(this);
  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.label = "";
    this.icon = "add";
    this.disabled = false;
  }

  static styles = [base, css`
    :host { display: block; min-inline-size: 0; }
    button {
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--bk-space-1-5);
      box-sizing: border-box; inline-size: 100%; aspect-ratio: var(--_bk-image-tile-add-ratio, var(--bk-image-tile-ratio, 1)); margin: 0; padding: var(--bk-image-tile-add-padding, var(--bk-space-3));
      border: var(--bk-border-width) dashed var(--bk-image-tile-add-border, var(--bk-line-strong));
      border-radius: var(--bk-image-tile-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-image-tile-add-bg, transparent); color: var(--bk-image-tile-add-fg, var(--bk-text-muted));
      font: inherit; font-size: var(--bk-image-tile-add-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-body); text-align: center; cursor: pointer;
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .icon { flex: none; --bk-icon-size: var(--bk-image-tile-add-icon-size, var(--bk-icon-lg)); }
    .label { max-inline-size: 100%; overflow-wrap: anywhere; }
    @media (hover: hover) {
      button:hover:enabled {
        background: var(--bk-image-tile-add-hover-bg, var(--bk-hover)); border-color: var(--bk-image-tile-add-hover-border, var(--bk-line-hover)); color: var(--bk-image-tile-add-hover-fg, var(--bk-text));
      }
    }
    button:active:enabled { background: var(--bk-image-tile-add-pressed-bg, var(--bk-pressed)); }
    button:focus { outline: none; }
    button:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    button:disabled { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (prefers-reduced-motion: reduce) { button { transition: none; } }
  `];

  render() {
    return html`<button type="button" part="base" ?disabled=${this.disabled} style=${styleMap({ "--_bk-image-tile-add-ratio": this.ratio?.replace(":", "/") || undefined })}
      @click=${() => emit(this, "add")}>
      <bk-icon class="icon" part="icon" name=${this.icon}></bk-icon>
      <span class="label" part="label">${defaultSlot(this.slots, this.label || this.i18n.t("addPicture"))}</span>
    </button>`;
  }
}

define("bk-image-tile-add", BkImageTileAdd);

declare global {
  interface HTMLElementTagNameMap { "bk-image-tile-add": BkImageTileAdd; }
}
