import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";

/**
 * Responsive grid. By default it fits as many columns as there is room for, each at least `min`
 * wide (no media queries needed). Set `cols` for a fixed column count instead.
 *
 * `ratio` gives the items of one row unequal shares: `ratio="3:2"` is a wide column beside a
 * narrower one (a chart beside its breakdown). The narrowest column is at least `min` wide; when the
 * row has no room for that, the items stack and each takes the whole width. No media query needed.
 *
 * `variant="masonry"` packs items of different heights in columns with no gaps beneath short ones (mixed-ratio
 * images, cards of different length). It uses `display: grid-lanes` where the browser has it and CSS columns elsewhere
 * (the items then run down each column in order). No script lays it out. `fit`, `ratio` and `align` do not apply.
 *
 * @slot - The grid items.
 * @cssprop --bk-grid-gap - Gap between items (default --bk-space-components). Spacing is global:
 *   there is no per-element gap; retheme the role token or this one in CSS.
 * @cssprop --bk-grid-min - Minimum column width in auto mode (default 240px). The `min` attribute sets it.
 *
 * @tag bk-grid
 */
export class BkGrid extends LitElement {
  static properties = {
    min: { reflect: true },
    cols: { type: Number, reflect: true },
    fit: { type: Boolean, reflect: true },
    ratio: { reflect: true },
    variant: { reflect: true },
    align: { reflect: true },
  };

  /** Minimum column width for auto-fit, any CSS length. Default `240px`. */
  declare min: string | undefined;
  /** The items fill the row: with few items, each item is wider. Without it, empty columns stay. */
  declare fit: boolean;
  /** Fixed number of equal columns; overrides `min`. */
  declare cols: number | undefined;
  /** Shares of the items of a row, for example `3:2` (up to four items). The items stack when the narrowest would get less than `min`. */
  declare ratio: string | undefined;
  /** `masonry`: columns of items of different heights, packed with no gaps beneath short ones. Unset (default): rows. */
  declare variant: "masonry" | undefined;
  /** Cross-axis alignment of the items of a row: `stretch` (default: equal heights), `start`, `center`, `end`. */
  declare align: "stretch" | "start" | "center" | "end" | undefined;

  static styles = css`
    :host {
      /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
      display: grid; gap: var(--bk-grid-gap, var(--bk-space-components)); min-width: 0; text-align: inherit !important;
      grid-template-columns: repeat(auto-fill, minmax(min(var(--bk-grid-min, 240px), 100%), 1fr));
    }
    :host([fit]) { grid-template-columns: repeat(auto-fit, minmax(min(var(--bk-grid-min, 240px), 100%), 1fr)); }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: end; }
    :host([cols]) { grid-template-columns: repeat(var(--_bk-grid-cols), minmax(0, 1fr)); }
    /* Shares: a row that wraps. The basis of every item is its share of the minimum, and it grows by the same share,
       so the widths keep the ratio; without room for the row the items wrap and fill the width. */
    /* Masonry: grid-lanes where it exists, CSS columns elsewhere. */
    :host([variant="masonry"]) { display: block; columns: auto var(--bk-grid-min, 240px); column-gap: var(--bk-grid-gap, var(--bk-space-components)); }
    :host([variant="masonry"][cols]) { columns: var(--_bk-grid-cols); }
    :host([variant="masonry"]) ::slotted(*) { break-inside: avoid; margin-block-end: var(--bk-grid-gap, var(--bk-space-components)); }
    @supports (display: grid-lanes) {
      :host([variant="masonry"]) { display: grid-lanes; columns: auto; gap: var(--bk-grid-gap, var(--bk-space-components)); grid-template-columns: repeat(auto-fill, minmax(min(var(--bk-grid-min, 240px), 100%), 1fr)); }
      :host([variant="masonry"][cols]) { grid-template-columns: repeat(var(--_bk-grid-cols), minmax(0, 1fr)); }
      :host([variant="masonry"]) ::slotted(*) { margin-block-end: 0; }
    }
    :host([ratio]) { display: flex; flex-wrap: wrap; --_bk-grid-ratio-min: var(--bk-grid-min, 240px); }
    :host([ratio]) ::slotted(*) { min-width: 0; flex: var(--_bk-grid-share, 1) 1 calc(min(var(--_bk-grid-ratio-min), 100%) * var(--_bk-grid-share, 1)); }
    :host([ratio]) ::slotted(:nth-child(1)) { --_bk-grid-share: var(--_bk-grid-s1, 1); }
    :host([ratio]) ::slotted(:nth-child(2)) { --_bk-grid-share: var(--_bk-grid-s2, 1); }
    :host([ratio]) ::slotted(:nth-child(3)) { --_bk-grid-share: var(--_bk-grid-s3, 1); }
    :host([ratio]) ::slotted(:nth-child(4)) { --_bk-grid-share: var(--_bk-grid-s4, 1); }
  `;

  protected updated() {
    const s = this.style;
    this.min ? s.setProperty("--bk-grid-min", this.min) : s.removeProperty("--bk-grid-min");
    this.cols ? s.setProperty("--_bk-grid-cols", String(this.cols)) : s.removeProperty("--_bk-grid-cols");
    // Shares relative to the smallest one: that column is `min` wide at least.
    const shares = (this.ratio ?? "").split(/[:\s]+/).map(Number).filter((n) => n > 0);
    const least = Math.min(...shares);
    for (let i = 1; i <= 4; i++) shares[i - 1] ? s.setProperty(`--_bk-grid-s${i}`, String(shares[i - 1] / least)) : s.removeProperty(`--_bk-grid-s${i}`);
  }

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-grid", BkGrid);

declare global {
  interface HTMLElementTagNameMap { "bk-grid": BkGrid; }
}
