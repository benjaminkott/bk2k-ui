import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { resizeObserver } from "../internal/server.js";
import { LayoutController } from "../internal/layout.js";
class BkGrid extends LitElement {
  static properties = {
    min: { reflect: true },
    cols: { type: Number, reflect: true },
    fit: { type: Boolean, reflect: true },
    ratio: { reflect: true },
    variant: { reflect: true },
    align: { reflect: true },
    reversed: { type: Boolean, reflect: true }
  };
  static styles = css`
    /* The min attribute sets --_bk-grid-min on the host (setHostVars). Without it, the token applies. */
    :host { --_bk-grid-min: var(--bk-grid-min, 240px); --_bk-grid-gap: var(--bk-grid-gap, var(--bk-space-components)); }
    :host {
      /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
      display: grid; gap: var(--_bk-grid-gap); min-width: 0; text-align: inherit !important;
      grid-template-columns: repeat(auto-fill, minmax(min(var(--_bk-grid-min), 100%), 1fr));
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
  `;
  internals = this.attachInternals();
  // The number of columns follows the width of the grid: count them when it changes.
  layout = new LayoutController(this, () => this.measureColumns());
  sizes = resizeObserver(this.layout.request);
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
  measureColumns() {
    const probe = this.renderRoot.querySelector(".probe");
    let n = 0;
    if (!this.ratio && this.variant !== "masonry" && probe) {
      const gap = parseFloat(getComputedStyle(this).columnGap) || 0;
      const min = probe.getBoundingClientRect().width;
      const width = this.clientWidth;
      n = Math.max(1, Math.floor((width + gap) / (Math.min(min, width) + gap)));
      if (this.cols)
        n = Math.min(n, this.cols);
    }
    const items = this.renderRoot.querySelector("slot")?.assignedElements() ?? [];
    const start = items[0]?.offsetLeft;
    const one = items.length < 2 || items.every((i) => Math.abs(i.offsetLeft - start) < 1);
    return () => {
      for (const k of [1, 2, 3]) {
        if (n === k)
          this.internals.states.add(`cols-${k}`);
        else
          this.internals.states.delete(`cols-${k}`);
      }
      if (one)
        this.internals.states.add("one-column");
      else
        this.internals.states.delete("one-column");
    };
  }
  updated() {
    const vars = { "--_bk-grid-min": this.min || "var(--bk-grid-min, 240px)", "--_bk-grid-cols": String(this.cols || 1) };
    const shares = (this.ratio ?? "").split(/[:\s]+/).map(Number).filter((n) => n > 0);
    const least = Math.min(...shares);
    for (let i = 1; i <= 4; i++)
      vars[`--_bk-grid-own-s${i}`] = shares[i - 1] ? String(shares[i - 1] / least) : "1";
    setHostVars(this, vars);
    this.layout.request();
  }
  async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    await this.layout.done;
    return result;
  }
  render() {
    return html`<slot @slotchange=${this.layout.request}></slot><span class="probe" aria-hidden="true"></span>`;
  }
}
define("bk-grid", BkGrid);
export {
  BkGrid
};
//# sourceMappingURL=bk-grid.js.map
