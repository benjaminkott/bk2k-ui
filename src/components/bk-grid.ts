import { LitElement, css, html } from "lit";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { resizeObserver } from "../internal/server.js";
import { LayoutController } from "../internal/layout.js";

/**
 * Responsive grid. By default it fits as many columns as there is room for, each at least `min`
 * wide (no media queries needed). With few items, they fill the row. Set `cols` for a maximum number of columns. The grid shows at most `cols` columns, and
 * fewer (down to one) when a column would be narrower than `min`. `cols="1"` is always one column.
 * In a narrow panel (two fields side by side in an inspector), the default `min` of 240px allows only one column.
 * Set a smaller `min` there, for example `<bk-grid cols="2" min="0px">`: the grid then keeps two columns.
 *
 * `ratio` sets unequal shares for the items of one row: `ratio="3:2"` is a wide column beside a
 * narrower one (a chart beside its breakdown). The narrowest column is at least `min` wide. When the
 * row has no room for that, the items stack and each item uses the whole width. No media query is needed.
 *
 * `reversed` shows the items of a ratio row in reverse order while they are side by side (`row-reverse` follows the
 * writing direction): the second item is on the start side. When the items stack, the markup order applies, so a picture that comes first is
 * above its text on a phone. The reading order and the focus order are always the markup order. Use `reversed` only
 * to change the look, never to change the order of the content.
 *
 * `variant="masonry"` packs items of different heights in columns with no gaps beneath short ones (mixed-ratio
 * images, cards of different length). It uses `display: grid-lanes` where the browser supports it, and CSS columns in other browsers
 * (the items then run down each column in order). No script lays it out. `fit`, `ratio` and `align` do not apply.
 *
 * `variant="divided"` puts the cells in one frame, with hairlines between them: a band of features without a card for
 * each one. A line between two cells is always one hairline, also where the rows wrap. The cells have an even padding.
 * An incomplete last row leaves its empty cells blank, inside the frame. The text in the frame starts at the start
 * edge, as in a card, also in a centred band. Put plain content in the cells (a
 * `<bk-feature>`), not a container with a frame of its own.
 *
 * ```html
 * <bk-grid variant="divided" min="18rem">
 *   <bk-feature heading="Previews">…</bk-feature>
 *   <bk-feature heading="Rollbacks">…</bk-feature>
 * </bk-grid>
 * ```
 *
 * An item can use more room (a bento grid): `data-span="2"` (up to 4) spans columns, `data-rows="2"`
 * (up to 3) spans rows. The grid counts its columns: a span never needs more columns than the
 * row has, and with one column every item uses one cell. The items stay in their order, so the reading order and the focus order
 * are the markup order. Set a row height with `--bk-grid-row`,
 * so that an item with `data-rows="2"` is as high as two rows.
 *
 * `data-sticky` keeps an item in view while the page scrolls beside it: the inputs of a calculator next to a long
 * column of results. It sticks below the header of `<bk-shell-app>`. In one column (the items stack) it scrolls with
 * the others, so it never covers them.
 *
 * The gap is the only space between the items. The grid sets the block margins of its items to 0, so an item that has its own
 * offset from its neighbours in a column (a `<bk-feature>`) stays on the line of its row.
 *
 * @slot - The grid items.
 * @cssprop --bk-grid-ratio-gap - Space between the items of a `ratio` row that are side by side, for example a picture and its text (default --bk-grid-gap).
 * @cssprop --bk-grid-gap - Gap between items (default --bk-space-components). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 * @cssprop --bk-grid-min - Minimum column width in auto mode (default 240px). The `min` attribute of an instance has priority over it.
 * @cssprop --bk-grid-row - Height of a row (default auto: as high as its items). A bento grid sets a length.
 * @cssprop --bk-grid-line - Colour of the frame and of the hairlines with `variant="divided"` (default --bk-line).
 * @cssprop --bk-grid-cell-padding - Padding of each cell with `variant="divided"` (default --bk-padding-container, else --bk-space-5).
 * @cssprop --bk-grid-radius - Corners of the frame with `variant="divided"` (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-grid-bg - Background of the frame with `variant="divided"` (default --bk-layer-base-bg).
 * @cssprop --bk-grid-sticky-top - Space above an item with `data-sticky` while it sticks (default --bk-space-4).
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
    reversed: { type: Boolean, reflect: true },
  };

  /** Minimum column width for auto-fit, any CSS length. Default `240px`. */
  declare min: string | undefined;
  /** With `cols`, the items fill unused columns too. Without `cols`, items always fill the row. */
  declare fit: boolean;
  /** Maximum number of equal columns. Columns drop when each would be narrower than `min`. */
  declare cols: number | undefined;
  /** Shares of the items of a row, for example `3:2` (up to four items). The items stack when the narrowest item would be narrower than `min`. */
  declare ratio: string | undefined;
  /**
   * `masonry`: columns of items of different heights, packed with no gaps beneath short ones. `divided`: cells in one
   * frame with hairlines between them. Unset (default): rows with a gap.
   */
  declare variant: "masonry" | "divided" | undefined;
  /** Cross-axis alignment of the items of a row: `stretch` (default: equal heights), `start`, `center`, `end`. */
  declare align: "stretch" | "start" | "center" | "end" | undefined;

  /** The items are in reverse order while they are side by side. The reading order stays the markup order. */
  declare reversed: boolean;

  static styles = [layoutItems, css`
    /* The min attribute sets --_bk-grid-min on the host (setHostVars). Without it, the token applies. */
    :host { --_bk-grid-min: var(--bk-grid-min, 240px); --_bk-grid-gap: var(--bk-grid-gap, var(--bk-space-components)); }
    :host {
      /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
      display: grid; gap: var(--_bk-grid-gap); min-width: 0; text-align: inherit !important;
      grid-template-columns: repeat(auto-fit, minmax(min(var(--_bk-grid-min), 100%), 1fr));
      grid-auto-rows: var(--bk-grid-row, auto);
    }
    /* The gap is the only space between the cells: a margin of an item (the space above a bk-feature in a column) would move it off the lines of its row. */
    ::slotted(*) { margin-block: 0; }
    :host([fit]) { grid-template-columns: repeat(auto-fit, minmax(min(var(--_bk-grid-min), 100%), 1fr)); }
    :host([hidden]) { display: none; }
    .probe { position: absolute; inline-size: var(--_bk-grid-min); block-size: 0; visibility: hidden; pointer-events: none; }
    :host([align="start"]) { align-items: start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: end; }
    /* cols is the maximum: a column is at least min wide and at least its share of the row for cols columns. */
    :host([cols]) { grid-template-columns: repeat(auto-fill, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
    :host([cols][fit]) { grid-template-columns: repeat(auto-fit, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
    /* Spans: as many columns or rows as the item asks for, never more columns than the grid has. */
    ::slotted([data-span="2"]) { grid-column: span 2; }
    ::slotted([data-span="3"]) { grid-column: span 3; }
    ::slotted([data-span="4"]) { grid-column: span 4; }
    ::slotted([data-rows="2"]) { grid-row: span 2; }
    ::slotted([data-rows="3"]) { grid-row: span 3; }
    :host(:state(cols-1)) ::slotted(*) { grid-column: auto; grid-row: auto; }
    :host(:state(cols-2)) ::slotted(:is([data-span="3"], [data-span="4"])) { grid-column: span 2; }
    :host(:state(cols-3)) ::slotted([data-span="4"]) { grid-column: span 3; }
    /* Shares: a row that wraps. The basis of every item is its share of the minimum, and it grows by the same share,
       so the widths keep the ratio; without room for the row the items wrap and fill the width. */
    /* Masonry: grid-lanes where it exists, CSS columns elsewhere. */
    :host([variant="masonry"]) { display: block; columns: auto var(--_bk-grid-min); column-gap: var(--bk-grid-gap, var(--bk-space-components)); }
    :host([variant="masonry"][cols]) { columns: var(--_bk-grid-cols) var(--_bk-grid-min); }
    :host([variant="masonry"]) ::slotted(*) { break-inside: avoid; margin-block-end: var(--bk-grid-gap, var(--bk-space-components)); }
    @supports (display: grid-lanes) {
      :host([variant="masonry"]) { display: grid-lanes; columns: auto; gap: var(--bk-grid-gap, var(--bk-space-components)); grid-template-columns: repeat(auto-fill, minmax(min(var(--_bk-grid-min), 100%), 1fr)); }
      :host([variant="masonry"][cols]) { columns: auto; grid-template-columns: repeat(auto-fill, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
      :host([variant="masonry"]) ::slotted(*) { margin-block-end: 0; }
    }
    :host([ratio]) { display: flex; flex-wrap: wrap; column-gap: var(--bk-grid-ratio-gap, var(--bk-grid-gap, var(--bk-space-components))); }
    :host([ratio]) ::slotted(*) { min-width: 0; flex: var(--_bk-grid-share, 1) 1 calc(min(var(--_bk-grid-ratio-min), 100%) * var(--_bk-grid-share, 1)); }
    /* The shares and the minimum go to the items through the slot. A nested grid is an item and has values of its
       own: on its host they would hide the values of its parent from the rules below. */
    slot { --_bk-grid-ratio-min: var(--_bk-grid-min); --_bk-grid-s1: var(--_bk-grid-own-s1); --_bk-grid-s2: var(--_bk-grid-own-s2); --_bk-grid-s3: var(--_bk-grid-own-s3); --_bk-grid-s4: var(--_bk-grid-own-s4); }
    :host([ratio]) ::slotted(:nth-child(1)) { --_bk-grid-share: var(--_bk-grid-s1, 1); }
    :host([ratio]) ::slotted(:nth-child(2)) { --_bk-grid-share: var(--_bk-grid-s2, 1); }
    :host([ratio]) ::slotted(:nth-child(3)) { --_bk-grid-share: var(--_bk-grid-s3, 1); }
    :host([ratio]) ::slotted(:nth-child(4)) { --_bk-grid-share: var(--_bk-grid-s4, 1); }
    /* Reversed: a flex row reverses; wrapped (stacked) items stay in markup order, one on each line. A grid row reverses with the
       direction, and the items keep the direction of the page (the state rtl marks a right to left page). */
    :host([reversed][ratio]) { flex-direction: row-reverse; }
    /*
     * Divided: the gap is one hairline wide, and each cell draws a hairline around it (a shadow outside its box).
     * The lines of two neighbours fall on the same pixel of the gap, so a line between cells is never doubled. An empty
     * cell of the last row draws nothing. The host draws the outer frame and clips the lines of the outer cells
     * under it. Without the frame, the lines would need to know the number of columns.
     */
    :host([variant="divided"]) {
      --_bk-grid-gap: var(--_bk-grid-line-width);
      --_bk-grid-line-width: var(--bk-border-width);
      --_bk-grid-line: var(--bk-grid-line, var(--bk-line));
      gap: var(--_bk-grid-gap); overflow: clip;
      /* A frame reads from the start, as a card does, also in a centred band. */
      text-align: start !important;
      border: var(--_bk-grid-line-width) solid var(--_bk-grid-line);
      border-radius: var(--bk-grid-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-grid-bg, var(--bk-layer-base-bg));
    }
    :host([variant="divided"]) ::slotted(*) {
      box-sizing: border-box; min-width: 0;
      padding: var(--bk-grid-cell-padding, var(--bk-padding-container, var(--bk-space-5)));
      box-shadow: 0 0 0 var(--_bk-grid-line-width) var(--_bk-grid-line);
    }
    @media (forced-colors: active) {
      :host([variant="divided"]) { border-color: CanvasText; }
      :host([variant="divided"]) ::slotted(*) { box-shadow: none; outline: var(--_bk-grid-line-width) solid CanvasText; }
    }
    /* A sticky item stays in view beside a long neighbour; stacked in one column it scrolls with the others. */
    :host(:not(:state(one-column))) ::slotted([data-sticky]) {
      position: sticky; align-self: start;
      inset-block-start: calc(var(--bk-shell-app-sticky-top, 0px) + var(--bk-grid-sticky-top, var(--bk-space-4)));
    }
  `];

  private internals = this.attachInternals();
  // The number of columns follows the width of the grid: count them when it changes.
  private layout = new LayoutController(this, () => this.measureColumns());
  private sizes = resizeObserver(this.layout.request);

  connectedCallback() {
    super.connectedCallback();
    this.sizes.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
  }

  /**
   * Marks a grid of one, two or three columns (`:state(cols-1)` …), so the spans fit into its rows.
   * It counts as `auto-fill` does: the width and the gap against the minimum width of a column. The
   * computed track list does not do: it also holds the columns that a too wide item adds.
   */
  private measureColumns() {
    const probe = this.renderRoot.querySelector<HTMLElement>(".probe");
    let n = 0;
    if (!this.ratio && this.variant !== "masonry" && probe) {
      const gap = parseFloat(getComputedStyle(this).columnGap) || 0;
      const min = probe.getBoundingClientRect().width;
      const width = this.clientWidth;
      n = Math.max(1, Math.floor((width + gap) / (Math.min(min, width) + gap)));
      if (this.cols) n = Math.min(n, this.cols);
    }
    // One column: every item starts at the same place in the row (a wrapped ratio row too).
    const items = this.renderRoot.querySelector("slot")?.assignedElements() as HTMLElement[] | undefined ?? [];
    const start = items[0]?.offsetLeft;
    const one = items.length < 2 || items.every((i) => Math.abs(i.offsetLeft - start!) < 1);
    // Column states change the layout too: finish every read before writing them.
    return () => {
      for (const k of [1, 2, 3]) {
        if (n === k) this.internals.states.add(`cols-${k}`);
        else this.internals.states.delete(`cols-${k}`);
      }
      if (one) this.internals.states.add("one-column");
      else this.internals.states.delete("one-column");
    };
  }

  protected updated() {
    // Private variables in a `:host` rule of the shadow root, not in the `style` attribute (a strict CSP, hydration).
    // Every variable gets a value, so a nested grid does not inherit the values of its parent.
    const vars: Record<string, string> = { "--_bk-grid-min": this.min || "var(--bk-grid-min, 240px)", "--_bk-grid-cols": String(this.cols || 1) };
    // Shares relative to the smallest one: that column is `min` wide at least.
    const shares = (this.ratio ?? "").split(/[:\s]+/).map(Number).filter((n) => n > 0);
    const least = Math.min(...shares);
    for (let i = 1; i <= 4; i++) vars[`--_bk-grid-own-s${i}`] = shares[i - 1] ? String(shares[i - 1] / least) : "1";
    setHostVars(this, vars);
    // A fixed count or a change of the mode changes the columns without a change of the width.
    this.layout.request();
  }

  protected async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    await this.layout.done;
    return result;
  }

  render() {
    // The probe resolves the minimum column width as a length in px.
    return html`<slot @slotchange=${this.layout.request}></slot><span class="probe" aria-hidden="true"></span>`;
  }
}

define("bk-grid", BkGrid);

declare global {
  interface HTMLElementTagNameMap { "bk-grid": BkGrid; }
}
