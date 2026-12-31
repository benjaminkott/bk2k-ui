import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { SlotController, defaultSlot } from "../internal/slots.js";
import { base, hueStyles, hueSelector } from "../internal/styles.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/info.js";
import "../icons/set/label.js";
import "../icons/set/warning.js";
// end of icons

export type IconTileTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

/**
 * An icon on a small filled square: the visual at the start of a page header, a card header, a
 * stat or a list row.
 *
 * ```html
 * <bk-icon-tile icon="inventory" tone="accent"></bk-icon-tile>
 * <bk-icon-tile icon="warning" tone="warning" variant="solid" size="lg"></bk-icon-tile>
 * <bk-icon-tile icon="label" tone="accent" variant="outline"></bk-icon-tile>
 * ```
 *
 * `variant="outline"` draws a hairline (`--bk-line`) around a transparent tile. The icon keeps the colour of the tone.
 * Use it on a tinted band or beside a feature text, where a filled tile is too heavy.
 *
 * With `label` the tile is an image with that accessible name. Without it the tile is decorative.
 *
 * @slot - Custom content instead of `icon` (a letter, an svg).
 * @cssprop --bk-icon-tile-size - Width and height (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-icon-tile-icon-size - Icon size (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-icon-tile-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-icon-tile-bg - Background, overriding `tone` and `variant`.
 * @cssprop --bk-icon-tile-fg - Icon colour, overriding `tone` and `variant`.
 * @cssprop --bk-icon-tile-border - Border colour (default transparent; `outline`: --bk-line). The border is inside the size.
 *
 * @tag bk-icon-tile
 */
export class BkIconTile extends BkElement {
  static properties = {
    icon: {},
    tone: { reflect: true, useDefault: true },
    hue: { reflect: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    label: {},
  };

  /** Icon name. */
  declare icon: string | undefined;
  /** `neutral` (default: a tile has no colour of its own), `accent`, `info`, `success`, `warning`, `danger`, `attention`. */
  declare tone: IconTileTone;
  /** Category colour `1` to `8` (identity), from `--bk-hue-N-*`. It has priority over `tone`. */
  declare hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
  /** `soft` (default): tinted background. `solid`: filled. `outline`: a hairline, no fill. */
  declare variant: "soft" | "solid" | "outline";
  /** `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Accessible name. Without it the tile is decorative. */
  declare label: string | undefined;

  private readonly internals: ElementInternals;
  private readonly slots = new SlotController(this);

  constructor() {
    super();
    this.tone = "neutral";
    this.variant = "soft";
    this.size = "md";
    this.internals = this.attachInternals();
  }

  static styles = [base, hueStyles, css`
    :host {
      --_bk-icon-tile-s: var(--bk-icon-tile-size, var(--bk-control-md)); --_bk-icon-tile-i: var(--bk-icon-tile-icon-size, var(--bk-icon-md));
      --_bk-icon-tile-soft: var(--bk-accent-soft); --_bk-icon-tile-text: var(--bk-accent-text); --_bk-icon-tile-solid: var(--bk-accent-solid); --_bk-icon-tile-fill: var(--bk-accent-fill); --_bk-icon-tile-on: var(--bk-on-accent);
      display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      inline-size: var(--_bk-icon-tile-s); block-size: var(--_bk-icon-tile-s); border: var(--bk-border-width) solid var(--bk-icon-tile-border, transparent); border-radius: var(--bk-icon-tile-radius, var(--bk-radius-md));
      background: var(--bk-icon-tile-bg, var(--_bk-icon-tile-soft)); color: var(--bk-icon-tile-fg, var(--_bk-icon-tile-text));
      font-weight: var(--bk-weight-semibold); --bk-icon-size: var(--_bk-icon-tile-i);
    }
    :host([size="sm"]) { --_bk-icon-tile-s: var(--bk-icon-tile-size, var(--bk-control-sm)); --_bk-icon-tile-i: var(--bk-icon-tile-icon-size, var(--bk-icon-sm)); }
    :host([size="lg"]) { --_bk-icon-tile-s: var(--bk-icon-tile-size, var(--bk-control-lg)); --_bk-icon-tile-i: var(--bk-icon-tile-icon-size, var(--bk-icon-lg)); }
    :host([variant="solid"]) { background: var(--bk-icon-tile-bg, var(--_bk-icon-tile-fill, var(--_bk-icon-tile-solid))); background-origin: border-box; color: var(--bk-icon-tile-fg, var(--_bk-icon-tile-on)); }
    :host([variant="outline"]) { background: var(--bk-icon-tile-bg, transparent); border-color: var(--bk-icon-tile-border, var(--bk-line)); }
    :host(:is([tone="neutral"], :not([tone]))) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-surface-3); --_bk-icon-tile-text: var(--bk-text-muted); --_bk-icon-tile-solid: var(--bk-neutral-solid); --_bk-icon-tile-on: var(--bk-on-neutral); }
    :host([tone="info"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-info-soft); --_bk-icon-tile-text: var(--bk-info-text); --_bk-icon-tile-solid: var(--bk-info-solid); --_bk-icon-tile-on: var(--bk-on-info); }
    :host([tone="success"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-success-soft); --_bk-icon-tile-text: var(--bk-success-text); --_bk-icon-tile-solid: var(--bk-success-solid); --_bk-icon-tile-on: var(--bk-on-success); }
    :host([tone="warning"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-warning-soft); --_bk-icon-tile-text: var(--bk-warning-text); --_bk-icon-tile-solid: var(--bk-warning-solid); --_bk-icon-tile-on: var(--bk-on-warning); }
    :host([tone="danger"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-danger-soft); --_bk-icon-tile-text: var(--bk-danger-text); --_bk-icon-tile-solid: var(--bk-danger-solid); --_bk-icon-tile-on: var(--bk-on-danger); }
    :host([tone="attention"]) { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--bk-attention-soft); --_bk-icon-tile-text: var(--bk-attention-text); --_bk-icon-tile-solid: var(--bk-attention-solid); --_bk-icon-tile-on: var(--bk-on-attention); }
    ${hueSelector} { --_bk-icon-tile-fill: initial; --_bk-icon-tile-soft: var(--_bk-hue-soft); --_bk-icon-tile-text: var(--_bk-hue-text); --_bk-icon-tile-solid: var(--_bk-hue-solid); --_bk-icon-tile-on: var(--_bk-hue-on); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("label")) {
      this.internals.role = this.label ? "img" : null;
      this.internals.ariaLabel = this.label || null;
      this.internals.ariaHidden = this.label ? null : "true";
    }
  }

  render() {
    return defaultSlot(this.slots, this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing);
  }
}

define("bk-icon-tile", BkIconTile);

declare global {
  interface HTMLElementTagNameMap { "bk-icon-tile": BkIconTile; }
}
