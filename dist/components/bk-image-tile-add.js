import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { SlotController, defaultSlot } from "../internal/slots.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/add.js";
import "../icons/set/label.js";
import "#bk/i18n/parts/en/components/bk-image-tile-add.js";
import "#bk/i18n/parts/de/components/bk-image-tile-add.js";
import "#bk/i18n/parts/load/components/bk-image-tile-add.js";
class BkImageTileAdd extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    label: {},
    icon: {},
    ratio: { reflect: true },
    disabled: { type: Boolean, reflect: true }
  };
  slots = new SlotController(this);
  i18n = new LocalizeController(this);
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
    return html`<button type="button" part="base" ?disabled=${this.disabled} style=${styleMap({ "--_bk-image-tile-add-ratio": this.ratio?.replace(":", "/") || void 0 })}
      @click=${() => emit(this, "add")}>
      <bk-icon class="icon" part="icon" name=${this.icon}></bk-icon>
      <span class="label" part="label">${defaultSlot(this.slots, this.label || this.i18n.t("addPicture"))}</span>
    </button>`;
  }
}
define("bk-image-tile-add", BkImageTileAdd);
export {
  BkImageTileAdd
};
//# sourceMappingURL=bk-image-tile-add.js.map
