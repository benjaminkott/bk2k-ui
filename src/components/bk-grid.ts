import { LitElement, css, html, nothing } from "lit";
import { layoutItems } from "../internal/styles.js";
import { define } from "../internal/define.js";
import { styleMap } from "../internal/style-map.js";
import { setHostVars } from "../internal/host-vars.js";
import { isWidthStep } from "../internal/resolve-length.js";
import { lightDom, mutationObserver, resizeObserver } from "../internal/server.js";
import { FocusClear } from "../internal/focus-clear.js";
import { scrollPort } from "../internal/scroll.js";
import { LayoutController } from "../internal/layout.js";

/** The minimum of the `min` attribute: a step of the width scale, `none`, or the token and the default of the content. */
function gridMin(min: string | undefined): string {
  if (min === "none") return "0px";
  if (isWidthStep(min)) return `var(--bk-width-${min})`;
  return "var(--bk-grid-min, var(--_bk-grid-default-min, 240px))";
}

/**
 * Responsive grid. By default it fits as many columns as there is room for, each at least `min`
 * wide (no media queries needed). With few items, they fill the row. Set `cols` for a maximum number of columns. The grid shows at most `cols` columns, and
 * fewer (down to one) when a column would be narrower than `min`. `cols="1"` is always one column.
 * A grid containing only text-box fields uses the field minimum automatically (half --bk-width-panel).
 * Fields in each row share their label, control and message tracks, so long labels and hints need no height
 * corrections. A single column keeps the natural field layout. Mixed content keeps the ordinary grid minimum.
 * `min` and --bk-grid-min still override the minimum; `label-position="start"`, `ratio` and `variant` keep
 * their own layout.
 *
 * Other content selects its minimum too. A grid of only cards uses the card minimum (three columns in a page),
 * a grid of only `bk-feature` items the feature minimum, and a grid of only `bk-stat` items the stat minimum. A `ratio` row of a picture beside text is a media row:
 * its narrowest column is at least as wide as a panel, and the text is centred on the picture. Set `min` or `align` only
 * for a deliberate other layout.
 *
 * Comparable cards share header, body and footer tracks within each row, so a long heading does not
 * move the neighbouring body out of alignment. This applies to direct cards with all three regions,
 * without media, eyebrow, spans or padding="none", in the default stretch grid. In a single column,
 * or with ratio, variant or another alignment, each card keeps its natural layout.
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
 * (the items then run down each column in order). No script lays it out. `ratio` and `align` do not apply.
 *
 * `variant="divided"` puts the cells in one frame, with hairlines between them: a band of features without a card for
 * each one. A line between two cells is always one hairline, also where the rows wrap. The cells have an even padding.
 * An incomplete last row leaves its empty cells blank, inside the frame. The text in the frame starts at the start
 * edge, as in a card, also in a centred band. Put plain content in the cells (a
 * `<bk-feature>`), not a container with a frame of its own.
 *
 * ```html
 * <bk-grid variant="divided" min="lg">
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
 * the others, so it never covers them. An item that is higher than the visible area scrolls until its end shows, and
 * sticks there.
 *
 * `data-sticky="always"` keeps the item in view also in one column: the live preview of a form. Put it first in the
 * markup, so it is above the fields on a narrow screen, and set `reversed`, so it is at the end on a wide one. There it
 * sticks directly below the header, on the background of the page, and the fields scroll behind it. A field that gets
 * the focus under it scrolls out from under it. When it would leave the fields less room than `--bk-grid-sticky-room`
 * (a high preview, a phone in landscape, the on-screen keyboard), it scrolls with them. The grid gives the item its
 * background, so use a plain element and put a surface in it.
 *
 * ```html
 * <bk-grid ratio="2:3" min="md" align="start" reversed>
 *   <div data-sticky="always"><bk-surface>…preview…</bk-surface></div>
 *   <bk-stack>…fields…</bk-stack>
 * </bk-grid>
 * ```
 *
 * The gap is the only space between the items. The grid sets the block margins of its items to 0, so an item that has its own
 * offset from its neighbours in a column (a `<bk-feature>`) stays on the line of its row.
 * Minimum tokens can change through CSS without resizing the grid: spans and shared rows follow the
 * resolved probe width. CSS-hidden items do not count when deciding whether visible items form one column.
 *
 * @slot - The grid items.
 * @cssprop --bk-grid-ratio-gap - Space between the items of a `ratio` row that are side by side, for example a picture and its text (default --bk-grid-gap, else 4 × --bk-page-space, else --bk-space-components).
 * @cssprop --bk-grid-gap - Gap between items (default --bk-space-components (2.5 × --bk-page-space when set); --bk-space-flow for text-box fields). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 * @cssprop --bk-grid-min - Minimum column width in auto mode (default 240px). The `min` attribute of an instance has priority over it.
 * @cssprop --bk-grid-card-min - Minimum column width in a grid of only cards (default 18rem). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-feature-min - Minimum column width in a grid of only `bk-feature` items (default 14rem). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-stat-min - Minimum column width in a grid of only `bk-stat` items, a row of key figures (default 12.5rem). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-media-min - Minimum width of the narrowest column of a media row: a `ratio` row of a picture beside text (default --bk-width-panel). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-field-min - Minimum column width in a grid of text-box fields (default half --bk-width-panel). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-row - Height of a row (default auto: as high as its items). A bento grid sets a length.
 * @cssprop --bk-grid-line - Colour of the frame and of the hairlines with `variant="divided"` (default --bk-line).
 * @cssprop --bk-grid-cell-padding - Padding of each cell with `variant="divided"` (default --bk-padding-container, else --bk-space-5).
 * @cssprop --bk-grid-radius - Corners of the frame with `variant="divided"` (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-grid-bg - Background of the frame with `variant="divided"` (default --bk-layer-base-bg).
 * @cssprop --bk-grid-sticky-top - Space above an item with `data-sticky` while it sticks (default --bk-space-4).
 * @cssprop --bk-grid-sticky-bg - Background of an item with `data-sticky="always"` in one column (default --bk-ground, the background of the page or of the container).
 * @cssprop --bk-grid-sticky-padding - Space above and below the content of an item with `data-sticky="always"` in one column (default --bk-space-2).
 * @cssprop --bk-grid-sticky-room - Smallest visible height that an item with `data-sticky="always"` leaves for the other items in one column (default 3 × --bk-control-lg). With less room it does not stick.
 *
 * @tag bk-grid
 */
export class BkGrid extends LitElement {
  static properties = {
    min: { reflect: true },
    cols: { type: Number, reflect: true },
    ratio: { reflect: true },
    variant: { reflect: true },
    align: { reflect: true },
    reversed: { type: Boolean, reflect: true },
    fieldGaps: { state: true },
  };

  /** Minimum column width, a step of the width scale: `2xs`, `xs`, `sm`, `md`, `lg`, `xl` (`--bk-width-*`). `none`: no minimum, the columns of `cols` always share the row. Unset: the minimum that the content selects, else 240px. */
  declare min: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "none" | undefined;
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

  private declare fieldGaps: number;

  constructor() {
    super();
    this.fieldGaps = 0;
  }

  static styles = [layoutItems, css`
    /* The min attribute sets --_bk-grid-min on the host (setHostVars). Without it, the token applies. */
    :host { --_bk-grid-default-min: 240px; --_bk-grid-min: var(--bk-grid-min, var(--_bk-grid-default-min)); --_bk-grid-gap: var(--bk-grid-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); }
    :host {
      /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
      display: grid; gap: var(--_bk-grid-gap); min-width: 0; text-align: inherit !important;
      grid-template-columns: repeat(auto-fit, minmax(min(var(--_bk-grid-min), 100%), 1fr));
      grid-auto-rows: var(--bk-grid-row, auto);
    }
    /* The gap is the only space between the cells: a margin of an item (the space above a bk-feature in a column) would move it off the lines of its row. */
    ::slotted(*) { margin-block: 0; }
    :host([hidden]) { display: none; }
    /* Comparable cards share three content tracks within each visual row. */
    :host(:state(card-rows)) ::slotted(bk-card) {
      display: grid; grid-template-rows: subgrid; grid-row: span 3;
      row-gap: var(--bk-card-gap, var(--bk-space-3));
      --_bk-card-grid-display: grid; --_bk-card-grid-tracks: subgrid; --_bk-card-grid-span: 1 / -1;
      --_bk-card-grid-header-align: start; --_bk-card-grid-footer-margin: 0px;
    }
    /* The box of the probe is as wide as the grid (onResize sets it), so a percentage minimum is a share of the grid.
       The host does not get a position: that would move absolutely positioned content of the app. */
    .probe-box { position: absolute; inline-size: 100%; block-size: 0; visibility: hidden; pointer-events: none; }
    .probe { position: absolute; inline-size: var(--_bk-grid-min); block-size: 0; visibility: hidden; pointer-events: none; }
    :host([align="start"]) { align-items: start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: end; }
    /* cols is the maximum: a column is at least min wide and at least its share of the row for cols columns. */
    :host([cols]) { grid-template-columns: repeat(auto-fill, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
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
    :host([variant="masonry"]) { display: block; columns: auto var(--_bk-grid-min); column-gap: var(--bk-grid-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); }
    :host([variant="masonry"][cols]) { columns: var(--_bk-grid-cols) var(--_bk-grid-min); }
    :host([variant="masonry"]) ::slotted(*) { break-inside: avoid; margin-block-end: var(--bk-grid-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); }
    @supports (display: grid-lanes) {
      :host([variant="masonry"]) { display: grid-lanes; columns: auto; gap: var(--bk-grid-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); grid-template-columns: repeat(auto-fill, minmax(min(var(--_bk-grid-min), 100%), 1fr)); }
      :host([variant="masonry"][cols]) { columns: auto; grid-template-columns: repeat(auto-fill, minmax(max(min(var(--_bk-grid-min), 100%), calc((100% - (var(--_bk-grid-cols) - 1) * var(--_bk-grid-gap)) / var(--_bk-grid-cols))), 1fr)); }
      :host([variant="masonry"]) ::slotted(*) { margin-block-end: 0; }
    }
    :host([ratio]) { display: flex; flex-wrap: wrap; column-gap: var(--bk-grid-ratio-gap, var(--bk-grid-gap, calc(4 * var(--bk-page-space, calc(var(--bk-space-components) / 4))))); }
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
    /* The kind of the items selects the minimum; no min or align attributes are needed. */
    :host(:state(card-items)) { --_bk-grid-default-min: var(--bk-grid-card-min, 18rem); }
    :host(:state(feature-items)) { --_bk-grid-default-min: var(--bk-grid-feature-min, 14rem); }
    :host(:state(stat-items)) { --_bk-grid-default-min: var(--bk-grid-stat-min, 12.5rem); }
    :host(:state(media-row)) { --_bk-grid-default-min: var(--bk-grid-media-min, var(--bk-width-panel)); }
    :host(:state(media-row):not([align])) { align-items: center; }
    /* The structure selects the field rhythm; no min, cols or align attributes are needed. */
    :host(:state(fields)) { --_bk-grid-gap: var(--bk-grid-gap, var(--bk-space-flow)); --_bk-grid-default-min: var(--bk-grid-field-min, calc(var(--bk-width-panel) / 2)); }
    :host(:state(field-rows)) { row-gap: 0; }
    /* Explicit inter-row tracks keep the component gap out of the three internal field tracks. */
    .field-gap { grid-column: 1 / -1; block-size: var(--_bk-grid-gap); }
    :host(:state(field-rows)) ::slotted(*) {
      display: grid; grid-template-rows: subgrid; grid-row: span 3; row-gap: 0;
      --_bk-field-root-display: grid; --_bk-field-grid-template: subgrid; --_bk-field-grid-span: 1 / -1;
      --_bk-field-label-align: end; --_bk-field-box-align: start;
      --_bk-field-grid-gap: 0px; --_bk-field-box-row: 2; --_bk-field-message-row: 3;
      --_bk-field-label-pad: var(--bk-field-gap, var(--bk-space-1));
      --_bk-field-message-pad: var(--bk-field-gap, var(--bk-space-1));
    }
    /* A sticky item stays in view beside a long neighbour; stacked in one column it scrolls with the others. */
    :host(:not(:state(one-column))) ::slotted([data-sticky]) {
      position: sticky; align-self: start;
      /* An item higher than the visible area sticks at its end (measureSticky), so all of it can be seen. */
      inset-block-start: min(calc(var(--bk-shell-app-sticky-top, 0px) + var(--bk-grid-sticky-top, var(--bk-space-4))), var(--_bk-grid-end, 100vh));
    }
    slot { --_bk-grid-e1: var(--_bk-grid-own-e1); --_bk-grid-e2: var(--_bk-grid-own-e2); --_bk-grid-e3: var(--_bk-grid-own-e3); --_bk-grid-e4: var(--_bk-grid-own-e4); }
    ::slotted([data-sticky]:nth-child(1)) { --_bk-grid-end: var(--_bk-grid-e1); }
    ::slotted([data-sticky]:nth-child(2)) { --_bk-grid-end: var(--_bk-grid-e2); }
    ::slotted([data-sticky]:nth-child(3)) { --_bk-grid-end: var(--_bk-grid-e3); }
    ::slotted([data-sticky]:nth-child(4)) { --_bk-grid-end: var(--_bk-grid-e4); }
    /* Always: in one column the item has a background, and its own space instead of a gap to the header. So nothing shows between the two. */
    :host(:state(one-column)) ::slotted([data-sticky="always"]) {
      padding-block: var(--bk-grid-sticky-padding, var(--bk-space-2)); background: var(--bk-grid-sticky-bg, var(--bk-ground));
    }
    :host(:state(one-column):state(sticky-room)) ::slotted([data-sticky="always"]) {
      /* The shadow of a card and the ring of a field reach over the edge of the column. A shadow in the colour of the
         ground covers them, and it takes no space. A pattern is not a colour: then there is no cover beside the item. */
      --_bk-grid-side: var(--bk-grid-sticky-bg, var(--bk-ground));
      box-shadow: calc(-1 * var(--bk-space-1)) 0 var(--_bk-grid-side), var(--bk-space-1) 0 var(--_bk-grid-side);
      position: sticky; z-index: calc(var(--bk-z-sticky) - 1); inset-block-start: var(--bk-shell-app-sticky-top, 0px);
    }
    /* Tokens as px for measureSticky: the header (margin), the space below a sticky item (height), the room for the other items (width). */
    .sticky-probe {
      position: fixed; inset: 0 auto auto 0; visibility: hidden; pointer-events: none; margin-block-start: var(--bk-shell-app-sticky-top, 0px);
      block-size: calc(var(--bk-shell-app-sticky-bottom, 0px) + var(--bk-keyboard-inset, 0px));
      inline-size: var(--bk-grid-sticky-room, calc(3 * var(--bk-control-lg)));
    }
  `];

  private internals = this.attachInternals();
  // The number of columns follows the width of the grid: count them when it changes.
  private layout = new LayoutController(this, () => this.measureColumns());
  private sizes = resizeObserver((entries) => this.onResize(entries));
  private observed = new Set<Element>();
  private content = mutationObserver(() => this.requestUpdate());
  private waiting = new Set<string>();
  /** The ends of the sticky items 1 to 4: the offset from the top at which the end of the item is at the end of the visible area. */
  private ends: Record<string, string> = {};
  private hasSticky = false;
  private watchesWindow = false;
  /** In one column an item with data-sticky="always" covers the fields that scroll behind it. */
  private clearFocus = new FocusClear(() => {
    const item = this.internals.states.has("one-column") && this.internals.states.has("sticky-room")
      ? this.querySelector(':scope > [data-sticky="always"]') : null;
    return item && { element: item, edge: "top", gap: parseFloat(getComputedStyle(item).paddingBottom) || 0 };
  });

  connectedCallback() {
    super.connectedCallback();
    this.sizes.observe(this);
    this.content.observe(this, { childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ["label-position", "hidden", "slot", "data-span", "data-rows", "data-sticky", "heading", "description", "padding", "align", "media-position"] });
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
    this.observed.clear();
    this.content.disconnect();
    this.watchWindow(false);
  }

  /** The height of the window counts only for sticky items. */
  private watchWindow(on: boolean) {
    this.clearFocus.observe(on ? this : null);
    if (on === this.watchesWindow) return;
    this.watchesWindow = on;
    window[on ? "addEventListener" : "removeEventListener"]("resize", this.layout.request);
  }

  /** Whether a sticky item leaves room for the others in one column, and the offsets that show the ends of the items. Reads the layout. */
  private measureSticky(items: HTMLElement[]) {
    const probe = this.renderRoot.querySelector<HTMLElement>(".sticky-probe");
    const sticky = items.filter((el) => el.hasAttribute("data-sticky"));
    const ends: Record<string, string> = {};
    for (let i = 1; i <= 4; i++) ends[`--_bk-grid-own-e${i}`] = "100vh";
    if (!probe || !sticky.length) return { ends, room: false };
    const { scroller } = scrollPort(this);
    const height = scroller?.clientHeight ?? 0;
    const header = parseFloat(getComputedStyle(probe).marginTop) || 0;
    const below = probe.offsetHeight;
    const all = [...this.children];
    for (const el of sticky) {
      const i = all.indexOf(el) + 1;
      if (i <= 4) ends[`--_bk-grid-own-e${i}`] = `calc(${height - below - el.offsetHeight}px - var(--bk-grid-sticky-top, var(--bk-space-4)))`;
    }
    const always = sticky.find((el) => el.dataset.sticky === "always");
    return { ends, room: !!always && height - header - below - always.offsetHeight >= probe.offsetWidth };
  }

  /** Gives the box of the probe the width of the grid before the measurement, so a percentage minimum is right at once. */
  private onResize(entries: ResizeObserverEntry[]) {
    const own = entries.find((e) => e.target === this);
    const box = this.renderRoot.querySelector<HTMLElement>(".probe-box");
    if (own && box) box.style.inlineSize = `${own.contentRect.width}px`;
    this.layout.request();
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
    const items = (this.renderRoot.querySelector("slot")?.assignedElements() as HTMLElement[] | undefined ?? [])
      .filter((el) => !el.hidden && el.getClientRects().length > 0);
    const start = items[0]?.offsetLeft;
    const one = n === 1 || items.length < 2 || items.every((i) => Math.abs(i.offsetLeft - start!) < 1);
    const { ends, room } = this.measureSticky(items);
    // Column states change the layout too: finish every read before writing them.
    return () => {
      for (const k of [1, 2, 3]) {
        if (n === k) this.internals.states.add(`cols-${k}`);
        else this.internals.states.delete(`cols-${k}`);
      }
      const shared = this.internals.states.has("fields") && n > 1 && items.length > 1;
      if (shared) this.internals.states.add("field-rows");
      else this.internals.states.delete("field-rows");
      if (this.internals.states.has("cards") && n > 1 && items.length > 1) this.internals.states.add("card-rows");
      else this.internals.states.delete("card-rows");
      this.fieldGaps = shared ? Math.ceil(items.length / n) - 1 : 0;
      if (one) this.internals.states.add("one-column");
      else this.internals.states.delete("one-column");
      this.mark("sticky-room", room);
      if (Object.keys(ends).some((k) => ends[k] !== this.ends[k])) {
        this.ends = ends;
        this.writeVars();
      }
    };
  }

  private mark(state: string, on: boolean) {
    if (on) this.internals.states.add(state);
    else this.internals.states.delete(state);
  }

  protected willUpdate() {
    const dom = lightDom(this);
    const text = [...(dom?.childNodes ?? [])].some((node) => node.nodeType === 3 && !!node.textContent?.trim());
    const items = [...(dom?.children ?? [])].filter((el) => !el.hasAttribute("hidden") && !(el.getAttribute("slot") ?? ""));
    this.hasSticky = items.some((el) => el.hasAttribute("data-sticky"));
    const fields = !text && !this.ratio && !this.variant && items.length > 0 && items.every((el) =>
      (el.constructor as typeof HTMLElement & { fieldLayout?: boolean }).fieldLayout
      && el.getAttribute("label-position") !== "start" && !el.hasAttribute("data-span") && !el.hasAttribute("data-rows"));
    if (fields) this.internals.states.add("fields");
    else this.internals.states.delete("fields");
    const cards = !text && !this.ratio && !this.variant && (!this.align || this.align === "stretch")
      && items.length > 0 && items.every((el) => {
        if (el.localName !== "bk-card" || el.getAttribute("padding") === "none"
          || el.hasAttribute("data-span") || el.hasAttribute("data-rows")) return false;
        const nodes = [...el.childNodes].filter((node) => node.nodeType === 1
          ? !(node as Element).hasAttribute("hidden") : node.nodeType === 3 && !!node.textContent?.trim());
        const slot = (node: Node) => node.nodeType === 1 ? (node as Element).getAttribute("slot") || "" : "";
        return nodes.some((node) => slot(node) === "") && nodes.some((node) => slot(node) === "footer")
          && (!!el.getAttribute("heading") || !!el.getAttribute("description") || nodes.some((node) => ["header", "actions", "start"].includes(slot(node))))
          && !nodes.some((node) => slot(node) === "eyebrow" || slot(node).startsWith("media"));
      });
    if (cards) this.internals.states.add("cards");
    else this.internals.states.delete("cards");
    const only = (tag: string) => !text && !this.ratio && !this.variant && items.length > 0
      && items.every((el) => el.localName === tag && !el.hasAttribute("data-span"));
    this.mark("card-items", only("bk-card"));
    this.mark("feature-items", only("bk-feature"));
    this.mark("stat-items", only("bk-stat"));
    // A media row: one picture beside one block of text, side by side in a ratio row.
    const media = (el: Element) => ["bk-picture", "img", "picture", "video"].includes(el.localName);
    this.mark("media-row", !text && !!this.ratio && !this.variant && items.length === 2
      && items.filter(media).length === 1);
    // A field may upgrade after the grid. It needs no import from this layout component.
    for (const el of items) {
      const tag = el.localName;
      if (!tag.includes("-") || customElements.get(tag) || this.waiting.has(tag)) continue;
      this.waiting.add(tag);
      void customElements.whenDefined(tag).then(() => { this.waiting.delete(tag); this.requestUpdate(); });
    }
  }

  /**
   * Private variables in a `:host` rule of the shadow root, not in the `style` attribute (a strict CSP, hydration).
   * Every variable gets a value, so a nested grid does not inherit the values of its parent.
   */
  private writeVars() {
    const vars: Record<string, string> = { "--_bk-grid-min": gridMin(this.min), "--_bk-grid-cols": String(this.cols || 1), ...this.ends };
    // Shares relative to the smallest one: that column is `min` wide at least.
    const shares = (this.ratio ?? "").split(/[:\s]+/).map(Number).filter((n) => n > 0);
    const least = Math.min(...shares);
    for (let i = 1; i <= 4; i++) vars[`--_bk-grid-own-s${i}`] = shares[i - 1] ? String(shares[i - 1] / least) : "1";
    setHostVars(this, vars);
  }

  protected updated() {
    this.writeVars();
    // A public minimum can change through CSS without resizing the host. A child can disappear
    // through CSS too. Watch their resolved boxes and release children that leave the slot.
    const probe = this.renderRoot.querySelector(".probe");
    const watched = new Set<Element>(this.renderRoot.querySelector("slot")?.assignedElements() ?? []);
    this.watchWindow(this.isConnected && this.hasSticky);
    if (probe) watched.add(probe);
    const stickyProbe = this.renderRoot.querySelector(".sticky-probe");
    if (stickyProbe) watched.add(stickyProbe);
    for (const el of this.observed) if (!watched.has(el)) this.sizes.unobserve(el);
    for (const el of watched) if (!this.observed.has(el)) this.sizes.observe(el);
    this.observed = watched;
    // A fixed count or a change of the mode changes the columns without a change of the width.
    this.layout.request();
  }

  protected async getUpdateComplete() {
    let result: boolean;
    do {
      result = await super.getUpdateComplete();
      await this.layout.done;
    } while (this.isUpdatePending);
    return result;
  }

  render() {
    // The probe resolves the minimum column width as a length in px.
    return html`<slot @slotchange=${this.layout.request}></slot>
      ${Array.from({ length: this.fieldGaps }, (_, i) => html`<span class="field-gap" aria-hidden="true" style=${styleMap({ gridRow: String((i + 1) * 4) })}></span>`)}
      <span class="probe-box" aria-hidden="true"><span class="probe"></span></span>
      ${this.hasSticky ? html`<span class="sticky-probe" aria-hidden="true"></span>` : nothing}`;
  }
}

define("bk-grid", BkGrid);

declare global {
  interface HTMLElementTagNameMap { "bk-grid": BkGrid; }
}
