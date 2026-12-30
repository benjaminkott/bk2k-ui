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
function gridMin(min) {
  if (min === "none")
    return "0px";
  if (isWidthStep(min))
    return `var(--bk-width-${min})`;
  return "var(--bk-grid-min, var(--_bk-grid-default-min, 240px))";
}
class BkGrid extends LitElement {
  static properties = {
    min: { reflect: true },
    cols: { type: Number, reflect: true },
    ratio: { reflect: true },
    variant: { reflect: true },
    align: { reflect: true },
    reversed: { type: Boolean, reflect: true },
    fieldGaps: { state: true }
  };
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
  internals = this.attachInternals();
  // The number of columns follows the width of the grid: count them when it changes.
  layout = new LayoutController(this, () => this.measureColumns());
  sizes = resizeObserver((entries) => this.onResize(entries));
  observed = /* @__PURE__ */ new Set();
  content = mutationObserver(() => this.requestUpdate());
  waiting = /* @__PURE__ */ new Set();
  /** The ends of the sticky items 1 to 4: the offset from the top at which the end of the item is at the end of the visible area. */
  ends = {};
  hasSticky = false;
  watchesWindow = false;
  /** In one column an item with data-sticky="always" covers the fields that scroll behind it. */
  clearFocus = new FocusClear(() => {
    const item = this.internals.states.has("one-column") && this.internals.states.has("sticky-room") ? this.querySelector(':scope > [data-sticky="always"]') : null;
    return item && { element: item, edge: "top", gap: parseFloat(getComputedStyle(item).paddingBottom) || 0 };
  });
  connectedCallback() {
    super.connectedCallback();
    this.sizes.observe(this);
    this.content.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["label-position", "hidden", "slot", "data-span", "data-rows", "data-sticky", "heading", "description", "padding", "align", "media-position"]
    });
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
  watchWindow(on) {
    this.clearFocus.observe(on ? this : null);
    if (on === this.watchesWindow)
      return;
    this.watchesWindow = on;
    window[on ? "addEventListener" : "removeEventListener"]("resize", this.layout.request);
  }
  /** Whether a sticky item leaves room for the others in one column, and the offsets that show the ends of the items. Reads the layout. */
  measureSticky(items) {
    const probe = this.renderRoot.querySelector(".sticky-probe");
    const sticky = items.filter((el) => el.hasAttribute("data-sticky"));
    const ends = {};
    for (let i = 1; i <= 4; i++)
      ends[`--_bk-grid-own-e${i}`] = "100vh";
    if (!probe || !sticky.length)
      return { ends, room: false };
    const { scroller } = scrollPort(this);
    const height = scroller?.clientHeight ?? 0;
    const header = parseFloat(getComputedStyle(probe).marginTop) || 0;
    const below = probe.offsetHeight;
    const all = [...this.children];
    for (const el of sticky) {
      const i = all.indexOf(el) + 1;
      if (i <= 4)
        ends[`--_bk-grid-own-e${i}`] = `calc(${height - below - el.offsetHeight}px - var(--bk-grid-sticky-top, var(--bk-space-4)))`;
    }
    const always = sticky.find((el) => el.dataset.sticky === "always");
    return { ends, room: !!always && height - header - below - always.offsetHeight >= probe.offsetWidth };
  }
  /** Gives the box of the probe the width of the grid before the measurement, so a percentage minimum is right at once. */
  onResize(entries) {
    const own = entries.find((e) => e.target === this);
    const box = this.renderRoot.querySelector(".probe-box");
    if (own && box)
      box.style.inlineSize = `${own.contentRect.width}px`;
    this.layout.request();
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
    const items = (this.renderRoot.querySelector("slot")?.assignedElements() ?? []).filter((el) => !el.hidden && el.getClientRects().length > 0);
    const start = items[0]?.offsetLeft;
    const one = n === 1 || items.length < 2 || items.every((i) => Math.abs(i.offsetLeft - start) < 1);
    const { ends, room } = this.measureSticky(items);
    return () => {
      for (const k of [1, 2, 3]) {
        if (n === k)
          this.internals.states.add(`cols-${k}`);
        else
          this.internals.states.delete(`cols-${k}`);
      }
      const shared = this.internals.states.has("fields") && n > 1 && items.length > 1;
      if (shared)
        this.internals.states.add("field-rows");
      else
        this.internals.states.delete("field-rows");
      if (this.internals.states.has("cards") && n > 1 && items.length > 1)
        this.internals.states.add("card-rows");
      else
        this.internals.states.delete("card-rows");
      this.fieldGaps = shared ? Math.ceil(items.length / n) - 1 : 0;
      if (one)
        this.internals.states.add("one-column");
      else
        this.internals.states.delete("one-column");
      this.mark("sticky-room", room);
      if (Object.keys(ends).some((k) => ends[k] !== this.ends[k])) {
        this.ends = ends;
        this.writeVars();
      }
    };
  }
  mark(state, on) {
    if (on)
      this.internals.states.add(state);
    else
      this.internals.states.delete(state);
  }
  willUpdate() {
    const dom = lightDom(this);
    const text = [...dom?.childNodes ?? []].some((node) => node.nodeType === 3 && !!node.textContent?.trim());
    const items = [...dom?.children ?? []].filter((el) => !el.hasAttribute("hidden") && !(el.getAttribute("slot") ?? ""));
    this.hasSticky = items.some((el) => el.hasAttribute("data-sticky"));
    const fields = !text && !this.ratio && !this.variant && items.length > 0 && items.every((el) => el.constructor.fieldLayout && el.getAttribute("label-position") !== "start" && !el.hasAttribute("data-span") && !el.hasAttribute("data-rows"));
    if (fields)
      this.internals.states.add("fields");
    else
      this.internals.states.delete("fields");
    const cards = !text && !this.ratio && !this.variant && (!this.align || this.align === "stretch") && items.length > 0 && items.every((el) => {
      if (el.localName !== "bk-card" || el.getAttribute("padding") === "none" || el.hasAttribute("data-span") || el.hasAttribute("data-rows"))
        return false;
      const nodes = [...el.childNodes].filter((node) => node.nodeType === 1 ? !node.hasAttribute("hidden") : node.nodeType === 3 && !!node.textContent?.trim());
      const slot = (node) => node.nodeType === 1 ? node.getAttribute("slot") || "" : "";
      return nodes.some((node) => slot(node) === "") && nodes.some((node) => slot(node) === "footer") && (!!el.getAttribute("heading") || !!el.getAttribute("description") || nodes.some((node) => ["header", "actions", "start"].includes(slot(node)))) && !nodes.some((node) => slot(node) === "eyebrow" || slot(node).startsWith("media"));
    });
    if (cards)
      this.internals.states.add("cards");
    else
      this.internals.states.delete("cards");
    const only = (tag) => !text && !this.ratio && !this.variant && items.length > 0 && items.every((el) => el.localName === tag && !el.hasAttribute("data-span"));
    this.mark("card-items", only("bk-card"));
    this.mark("feature-items", only("bk-feature"));
    this.mark("stat-items", only("bk-stat"));
    const media = (el) => ["bk-picture", "img", "picture", "video"].includes(el.localName);
    this.mark("media-row", !text && !!this.ratio && !this.variant && items.length === 2 && items.filter(media).length === 1);
    for (const el of items) {
      const tag = el.localName;
      if (!tag.includes("-") || customElements.get(tag) || this.waiting.has(tag))
        continue;
      this.waiting.add(tag);
      void customElements.whenDefined(tag).then(() => {
        this.waiting.delete(tag);
        this.requestUpdate();
      });
    }
  }
  /**
   * Private variables in a `:host` rule of the shadow root, not in the `style` attribute (a strict CSP, hydration).
   * Every variable gets a value, so a nested grid does not inherit the values of its parent.
   */
  writeVars() {
    const vars = { "--_bk-grid-min": gridMin(this.min), "--_bk-grid-cols": String(this.cols || 1), ...this.ends };
    const shares = (this.ratio ?? "").split(/[:\s]+/).map(Number).filter((n) => n > 0);
    const least = Math.min(...shares);
    for (let i = 1; i <= 4; i++)
      vars[`--_bk-grid-own-s${i}`] = shares[i - 1] ? String(shares[i - 1] / least) : "1";
    setHostVars(this, vars);
  }
  updated() {
    this.writeVars();
    const probe = this.renderRoot.querySelector(".probe");
    const watched = new Set(this.renderRoot.querySelector("slot")?.assignedElements() ?? []);
    this.watchWindow(this.isConnected && this.hasSticky);
    if (probe)
      watched.add(probe);
    const stickyProbe = this.renderRoot.querySelector(".sticky-probe");
    if (stickyProbe)
      watched.add(stickyProbe);
    for (const el of this.observed)
      if (!watched.has(el))
        this.sizes.unobserve(el);
    for (const el of watched)
      if (!this.observed.has(el))
        this.sizes.observe(el);
    this.observed = watched;
    this.layout.request();
  }
  async getUpdateComplete() {
    let result;
    do {
      result = await super.getUpdateComplete();
      await this.layout.done;
    } while (this.isUpdatePending);
    return result;
  }
  render() {
    return html`<slot @slotchange=${this.layout.request}></slot>
      ${Array.from({ length: this.fieldGaps }, (_, i) => html`<span class="field-gap" aria-hidden="true" style=${styleMap({ gridRow: String((i + 1) * 4) })}></span>`)}
      <span class="probe-box" aria-hidden="true"><span class="probe"></span></span>
      ${this.hasSticky ? html`<span class="sticky-probe" aria-hidden="true"></span>` : nothing}`;
  }
}
define("bk-grid", BkGrid);
export {
  BkGrid
};
//# sourceMappingURL=bk-grid.js.map
