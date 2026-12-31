import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base, hueSelector, hueStyles } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/image.js";
import "../icons/set/label.js";
// end of icons

/**
 * The picture of one key of a programmable keypad: a dark square with an icon or a picture, a light behind it and, if the
 * app wants it, its name. `bk-keypad` draws its keys with it. Use it alone for one key, for example beside the name of
 * the key in its editor.
 *
 * ```html
 * <bk-keypad-key icon="mic-off" label="Muted" hue="8"></bk-keypad-key>
 * <bk-keypad-key icon="bolt" label="Start the day" show-label hue="1"></bk-keypad-key>
 * ```
 *
 * Everything in the key is a share of its width, so it looks the same in each size. The corners follow
 * `--bk-radius-scale`: an app with square corners has square keys. The key is dark in both themes, as the display of a device.
 *
 * The key is a picture, not a control. For a button on the screen use `bk-button`.
 *
 * @tag bk-keypad-key
 * @csspart icon - The icon.
 * @csspart image - The picture.
 * @csspart label - The visible name.
 * @cssprop --bk-keypad-key-size - Width and height of a key alone (default --bk-control-lg). In a `bk-keypad` the key fills its place.
 * @cssprop --bk-keypad-key-radius - Corner radius (default 16 % of the width times --bk-radius-scale).
 * @cssprop --bk-keypad-key-bg - Background without a light (default --bk-layer-overlay-bg).
 * @cssprop --bk-keypad-key-fg - Colour of the icon and of the name (default --bk-text, on a light the colour that has contrast on it).
 * @cssprop --bk-keypad-key-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-keypad-key-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-keypad-key-selected-border - Border and ring of a `selected` key (default --bk-text).
 * @cssprop --bk-keypad-key-off-fg - Colour of the icon and of the name of a key that is `off` (default --bk-text-faint).
 * @a11y With a `label`, the key has the role `img` and this name, also when it does not show the name. Without a `label` it only decorates: the text beside it names it.
 */
export class BkKeypadKey extends BkElement {
  static properties = {
    icon: {},
    label: {},
    showLabel: { type: Boolean, reflect: true, attribute: "show-label" },
    image: {},
    hue: { reflect: true },
    selected: { type: Boolean, reflect: true },
    off: { type: Boolean, reflect: true },
  };

  /** Icon name. The icon says what the key does. */
  declare icon: string | undefined;
  /** What to call the key: the accessible name, and with `show-label` the text on the key. */
  declare label: string | undefined;
  /** Shows the name under the icon. The icon is then a little smaller. */
  declare showLabel: boolean;
  /** URL of a picture. It fills the key and replaces the icon and the light. */
  declare image: string | undefined;
  /** The light that fills the key: a category colour `1` to `8`, from `--bk-hue-N-*`. Without it the key is dark. */
  declare hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
  /** Marks the chosen key. */
  declare selected: boolean;
  /** The display has no power: the key has no light, and its content is faint. */
  declare off: boolean;

  /** The scope of the dark colours, and the role and the name of the picture. */
  private internals = this.attachInternals();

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

  protected willUpdate(changed: PropertyValues<this>) {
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

declare global {
  interface HTMLElementTagNameMap { "bk-keypad-key": BkKeypadKey; }
}
