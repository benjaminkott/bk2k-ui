import { LitElement, css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { LayoutController } from "../internal/layout.js";
import { isWidthStep } from "../internal/resolve-length.js";
import { resizeObserver } from "../internal/server.js";
import { base } from "../internal/styles.js";

/**
 * A row of stats (KPI strip). The stats share the row. When the row is too narrow, the stats wrap.
 *
 * Each stat is at least `min` wide. Wrapped rows are balanced: the group uses the fewest rows that the width
 * allows and puts the same number of stats in each row. Eight stats with room for seven make two rows of
 * four, not a row of seven and a row of one. A shorter last row fills the width.
 *
 * With `divided`, hairlines separate the stats, also across wrapped rows: a line between
 * neighbours and between rows, never on the outer edges. Each stat then has padding around it.
 *
 * ```html
 * <bk-card><bk-stat-group divided>
 *   <bk-stat label="Models" value="242118"></bk-stat>
 *   <bk-stat label="Downloads" value="408775"></bk-stat>
 * </bk-stat-group></bk-card>
 * ```
 *
 * It is a layout and has no surface. For a frame, put it in a `<bk-card>` or `<bk-surface>`. The items can be
 * any element, normally `<bk-stat>`.
 *
 * @tag bk-stat-group
 * @slot - The stats.
 * @csspart row - The wrapping row.
 * @cssprop --bk-stat-group-min - Minimum width of a stat (default 150px). A percentage is a share of the row. The `min` attribute has priority.
 * @cssprop --bk-stat-group-gap - Gap between stats without `divided` (default --bk-space-components).
 * @cssprop --bk-stat-group-padding-block - Space above and below each stat with `divided` (default --bk-space-3).
 * @cssprop --bk-stat-group-padding-inline - Space before and after each stat with `divided` (default --bk-space-4).
 * @cssprop --bk-stat-group-divider - Colour of the hairlines (default --bk-line).
 */
export class BkStatGroup extends LitElement {
  static properties = {
    divided: { type: Boolean, reflect: true },
    min: { reflect: true },
  };

  /** Hairlines between the stats. */
  declare divided: boolean;
  /** Minimum width of a stat, a step of the width scale: `2xs`, `xs`, `sm`, `md`, `lg`, `xl` (`--bk-width-*`). Unset: 150px. */
  declare min: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | undefined;

  constructor() {
    super();
    this.divided = false;
  }

  static styles = [base, css`
    :host {
      display: block; min-width: 0;
      --_bk-stat-group-py: var(--bk-stat-group-padding-block, var(--bk-space-3));
      --_bk-stat-group-px: var(--bk-stat-group-padding-inline, var(--bk-space-4));
      --_bk-stat-group-line: var(--bk-border-width);
      --_bk-stat-group-gap: var(--bk-stat-group-gap, var(--bk-space-components));
    }
    :host([divided]) { --_bk-stat-group-gap: 0px; }
    /* The row is the containing block of the probe: a percentage minimum is the same length in both. */
    .row { position: relative; display: flex; flex-wrap: wrap; gap: var(--_bk-stat-group-gap); }
    /* A stat is never narrower than its value: a large value moves to the next row instead of running over the line. */
    ::slotted(*) { flex: 1 1 var(--_bk-stat-group-min, var(--bk-stat-group-min, 150px)); min-width: min-content; }
    /*
     * Balanced rows: the basis lets exactly n stats share a row (n stats and their gaps fit, n + 1 do not),
     * and the stats grow to fill it. The measurement sets n.
     */
    :host(:state(balanced)) ::slotted(*) {
      flex-basis: calc((100% - var(--_bk-stat-group-cols) * var(--_bk-stat-group-gap)) / (var(--_bk-stat-group-cols) + 0.5));
    }
    .probe { position: absolute; inline-size: var(--_bk-stat-group-min, var(--bk-stat-group-min, 150px)); block-size: 0; visibility: hidden; pointer-events: none; }
    /*
     * Divided: every stat draws a line on its start and top edge. The row reaches out by the
     * padding and the line on the start and top sides, and a box around it clips it, so the lines of the
     * first column and the first row fall outside: only the lines between stats stay. The box is as tall as the row,
     * also when the app makes the host taller or centres its content.
     * flow-root: the negative margins of the row stay inside (clip alone does not stop them collapsing).
     */
    :host([divided]) .clip { display: flow-root; overflow: clip; }
    :host([divided]) .row {
      margin-block: calc(-1 * (var(--_bk-stat-group-py) + var(--_bk-stat-group-line))) calc(-1 * var(--_bk-stat-group-py));
      margin-inline: calc(-1 * (var(--_bk-stat-group-px) + var(--_bk-stat-group-line))) calc(-1 * var(--_bk-stat-group-px));
    }
    :host([divided]) ::slotted(*) {
      box-sizing: border-box; padding: var(--_bk-stat-group-py) var(--_bk-stat-group-px);
      border-block-start: var(--_bk-stat-group-line) solid var(--bk-stat-group-divider, var(--bk-line));
      border-inline-start: var(--_bk-stat-group-line) solid var(--bk-stat-group-divider, var(--bk-line));
    }
    @media (forced-colors: active) { :host([divided]) ::slotted(*) { border-color: CanvasText; } }
  `];

  private internals = this.attachInternals();
  // The number of stats in a row follows the width: count them when it changes.
  private layout = new LayoutController(this, () => this.measureColumns());
  private sizes = resizeObserver(this.layout.request);
  private observed = new Set<Element>();

  connectedCallback() {
    super.connectedCallback();
    this.sizes.observe(this);
    // Also after a move: the stats and the probe need their observers again.
    this.watch();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.sizes.disconnect();
    this.observed.clear();
  }

  /**
   * Counts the stats that fit in a row at their minimum width, then the fewest rows for all stats, and puts the
   * same number of stats in each row: `cols = ceil(count / ceil(count / fit))`.
   */
  private measureColumns() {
    const row = this.renderRoot.querySelector<HTMLElement>(".row");
    const probe = this.renderRoot.querySelector<HTMLElement>(".probe");
    const slot = this.renderRoot.querySelector("slot");
    if (!row || !probe || !slot) return () => {};
    const items = slot.assignedElements().filter((el) => el.getClientRects().length > 0);
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    const min = probe.getBoundingClientRect().width;
    const fit = Math.max(1, Math.floor((row.clientWidth + gap) / (min + gap)));
    const cols = items.length > fit ? Math.ceil(items.length / Math.ceil(items.length / fit)) : 0;
    return () => {
      setHostVars(this, { "--_bk-stat-group-cols": cols ? String(cols) : "" });
      if (cols) this.internals.states.add("balanced");
      else this.internals.states.delete("balanced");
    };
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("min")) setHostVars(this, { "--_bk-stat-group-min": isWidthStep(this.min) ? `var(--bk-width-${this.min})` : "" });
  }

  protected updated() {
    // A token can change the minimum without resizing the host, and a stat can hide: watch the probe and the stats.
    this.watch();
  }

  private watch = () => {
    const watched = new Set<Element>(this.renderRoot.querySelector("slot")?.assignedElements() ?? []);
    const probe = this.renderRoot.querySelector(".probe");
    if (probe) watched.add(probe);
    for (const el of this.observed) if (!watched.has(el)) this.sizes.unobserve(el);
    for (const el of watched) if (!this.observed.has(el)) this.sizes.observe(el);
    this.observed = watched;
    this.layout.request();
  };

  protected async getUpdateComplete() {
    let result: boolean;
    do {
      result = await super.getUpdateComplete();
      await this.layout.done;
    } while (this.isUpdatePending);
    return result;
  }

  render() {
    return html`<div class="clip"><div class="row" part="row"><slot @slotchange=${this.watch}></slot><span class="probe" aria-hidden="true"></span></div></div>`;
  }
}

define("bk-stat-group", BkStatGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-stat-group": BkStatGroup; }
}
