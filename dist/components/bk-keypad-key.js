import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base, hueSelector, hueStyles } from "../internal/styles.js";
import "./bk-icon.js";
import "../icons/set/image.js";
import "../icons/set/label.js";
class BkKeypadKey extends BkElement {
  static properties = {
    icon: {},
    label: {},
    showLabel: { type: Boolean, reflect: true, attribute: "show-label" },
    image: {},
    hue: { reflect: true },
    selected: { type: Boolean, reflect: true },
    off: { type: Boolean, reflect: true }
  };
  /** The scope of the dark colours, and the role and the name of the picture. */
  internals = this.attachInternals();
  constructor() {
    super();
    this.showLabel = false;
    this.selected = false;
    this.off = false;
    this.internals.states.add("bk-scope");
  }
  static styles = [base, hueStyles, css`
    :host {
      color-scheme: dark; container-type: inline-size; position: relative; display: grid; align-content: center; justify-items: center;
      inline-size: var(--bk-keypad-key-size, var(--bk-control-lg)); aspect-ratio: 1; min-inline-size: 0; flex: none; overflow: hidden;
      background: var(--bk-keypad-key-bg, var(--bk-layer-overlay-bg)); color: var(--bk-keypad-key-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-keypad-key-border, var(--bk-layer-overlay-border));
      border-radius: var(--bk-keypad-key-radius, min(50%, 16% * var(--bk-radius-scale)));
      box-shadow: var(--bk-keypad-key-shadow, var(--bk-layer-overlay-shadow));
    }
    ${hueSelector} { background: var(--_bk-hue-solid); color: var(--bk-keypad-key-fg, var(--_bk-hue-on)); }
    :host([off]) { background: var(--bk-layer-sunken-bg); color: var(--bk-keypad-key-off-fg, var(--bk-text-faint)); }
    :host([selected]) {
      border-color: var(--bk-keypad-key-selected-border, var(--bk-text));
      box-shadow: 0 0 0 var(--bk-space-0) var(--bk-keypad-key-selected-border, var(--bk-text)), var(--bk-keypad-key-shadow, var(--bk-layer-overlay-shadow));
    }
    /* Shares of the width of the key (cqi), rounded to even pixels, so the icon stands on whole pixels. */
    bk-icon { --bk-icon-size: round(58cqi, 2px); }
    :host([show-label]) bk-icon { --bk-icon-size: round(48cqi, 2px); }
    .label { max-inline-size: 90cqi; margin-block-start: 4cqi; font-size: 12.5cqi; line-height: 1.25; text-align: center; overflow-wrap: anywhere; }
    img { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; }
    :host([off]) img { opacity: var(--bk-disabled-opacity); }
    img + .label { position: absolute; inset-inline: 0; inset-block-end: 0; max-inline-size: none; padding: 4cqi; color: var(--bk-text); background: var(--bk-media-backdrop); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } :host([selected]) { border-color: Highlight; outline: var(--bk-border-width) solid Highlight; } }
  `];
  willUpdate(changed) {
    if (changed.has("label")) {
      this.internals.role = this.label ? "img" : null;
      this.internals.ariaLabel = this.label || null;
    }
  }
  render() {
    return html`${this.image ? html`<img part="image" src=${this.image} alt="">` : this.icon ? html`<bk-icon part="icon" name=${this.icon}></bk-icon>` : nothing}
      ${this.showLabel && this.label ? html`<span class="label" part="label" data-spacing-ok>${this.label}</span>` : nothing}`;
  }
}
define("bk-keypad-key", BkKeypadKey);
export {
  BkKeypadKey
};
//# sourceMappingURL=bk-keypad-key.js.map
