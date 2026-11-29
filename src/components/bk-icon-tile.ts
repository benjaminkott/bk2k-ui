import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { base, hueStyles, hueSelector } from "../internal/styles.js";
import "./bk-icon.js";

export type IconTileTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

/**
 * An icon on a small filled square: the visual at the start of a page header, a card header, a
 * stat or a list row.
 *
 * ```html
 * <bk-icon-tile icon="inventory" tone="accent"></bk-icon-tile>
 * <bk-icon-tile icon="warning" tone="warning" variant="solid" size="lg"></bk-icon-tile>
 * ```
 *
 * With `label` the tile is an image with that accessible name. Without it the tile is decorative.
 *
 * @slot - Custom content instead of `icon` (a letter, an svg).
 * @cssprop --bk-icon-tile-size - Width and height (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-icon-tile-icon-size - Icon size (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-icon-tile-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-icon-tile-bg - Background, overriding `tone` and `variant`.
 * @cssprop --bk-icon-tile-fg - Icon colour, overriding `tone` and `variant`.
 * @cssprop --bk-icon-tile-border - Border colour (default transparent). The border lies inside the size.
 *
 * @tag bk-icon-tile
 */
export class BkIconTile extends LitElement {
  static properties = {
    icon: {},
    tone: { reflect: true },
    hue: { reflect: true },
    variant: { reflect: true },
    size: { reflect: true },
    label: {},
  };

  /** Icon name. */
  declare icon: string | undefined;
  /** `neutral` (default: a tile carries no colour of its own), `accent`, `info`, `success`, `warning`, `danger`, `attention`. */
  declare tone: IconTileTone;
  /** Category colour `1` to `8` (identity), from `--bk-hue-N-*`. It wins over `tone`. */
  declare hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
  /** `soft` (default): tinted background. `solid`: filled. */
  declare variant: "soft" | "solid";
  /** `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Accessible name. Without it the tile is decorative. */
  declare label: string | undefined;

  private readonly internals: ElementInternals;

  constructor() {
    super();
    this.tone = "neutral";
    this.variant = "soft";
    this.size = "md";
    this.internals = this.attachInternals();
  }

  static styles = [base, hueStyles, css`
    :host {
      --_s: var(--bk-icon-tile-size, var(--bk-control-md)); --_i: var(--bk-icon-tile-icon-size, var(--bk-icon-md));
      --_soft: var(--bk-accent-soft); --_text: var(--bk-accent-text); --_solid: var(--bk-accent-solid); --_fill: var(--bk-accent-fill); --_on: var(--bk-on-accent);
      display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      inline-size: var(--_s); block-size: var(--_s); border: var(--bk-border-width) solid var(--bk-icon-tile-border, transparent); border-radius: var(--bk-icon-tile-radius, var(--bk-radius-md));
      background: var(--bk-icon-tile-bg, var(--_soft)); color: var(--bk-icon-tile-fg, var(--_text));
      font-weight: var(--bk-weight-semibold); --bk-icon-size: var(--_i);
    }
    :host([size="sm"]) { --_s: var(--bk-icon-tile-size, var(--bk-control-sm)); --_i: var(--bk-icon-tile-icon-size, var(--bk-icon-sm)); }
    :host([size="lg"]) { --_s: var(--bk-icon-tile-size, var(--bk-control-lg)); --_i: var(--bk-icon-tile-icon-size, var(--bk-icon-lg)); }
    :host([variant="solid"]) { background: var(--bk-icon-tile-bg, var(--_fill, var(--_solid))); color: var(--bk-icon-tile-fg, var(--_on)); }
    :host([tone="neutral"]) { --_fill: initial; --_soft: var(--bk-surface-3); --_text: var(--bk-text-muted); --_solid: var(--bk-neutral-solid); --_on: var(--bk-on-neutral); }
    :host([tone="info"]) { --_fill: initial; --_soft: var(--bk-info-soft); --_text: var(--bk-info-text); --_solid: var(--bk-info-solid); --_on: var(--bk-on-info); }
    :host([tone="success"]) { --_fill: initial; --_soft: var(--bk-success-soft); --_text: var(--bk-success-text); --_solid: var(--bk-success-solid); --_on: var(--bk-on-success); }
    :host([tone="warning"]) { --_fill: initial; --_soft: var(--bk-warning-soft); --_text: var(--bk-warning-text); --_solid: var(--bk-warning-solid); --_on: var(--bk-on-warning); }
    :host([tone="danger"]) { --_fill: initial; --_soft: var(--bk-danger-soft); --_text: var(--bk-danger-text); --_solid: var(--bk-danger-solid); --_on: var(--bk-on-danger); }
    :host([tone="attention"]) { --_fill: initial; --_soft: var(--bk-attention-soft); --_text: var(--bk-attention-text); --_solid: var(--bk-attention-solid); --_on: var(--bk-on-attention); }
    ${hueSelector} { --_fill: initial; --_soft: var(--_bk-hue-soft); --_text: var(--_bk-hue-text); --_solid: var(--_bk-hue-solid); --_on: var(--_bk-hue-on); }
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
    return html`<slot>${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot>`;
  }
}

define("bk-icon-tile", BkIconTile);

declare global {
  interface HTMLElementTagNameMap { "bk-icon-tile": BkIconTile; }
}
