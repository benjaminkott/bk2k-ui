import { LitElement, css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { isWidthStep } from "../internal/resolve-length.js";
import { base } from "../internal/styles.js";

/**
 * A row of stats (KPI strip). The stats share the row. When the row is too narrow, the stats wrap.
 *
 * Each stat is at least `min` wide.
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
 * @cssprop --bk-stat-group-min - Minimum width of a stat (default 150px). The `min` attribute has priority.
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
    }
    .row { display: flex; flex-wrap: wrap; gap: var(--bk-stat-group-gap, var(--bk-space-components)); }
    /* A stat is never narrower than its value: a large value moves to the next row instead of running over the line. */
    ::slotted(*) { flex: 1 1 var(--_bk-stat-group-min, var(--bk-stat-group-min, 150px)); min-width: min-content; }
    /*
     * Divided: every stat draws a line on its start and top edge. The row reaches out by the
     * padding and the line on the start and top sides, and a box around it clips it, so the lines of the
     * first column and the first row fall outside: only the lines between stats stay. The box is as tall as the row,
     * also when the app makes the host taller or centres its content.
     * flow-root: the negative margins of the row stay inside (clip alone does not stop them collapsing).
     */
    :host([divided]) .clip { display: flow-root; overflow: clip; }
    :host([divided]) .row {
      gap: 0;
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

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("min")) setHostVars(this, { "--_bk-stat-group-min": isWidthStep(this.min) ? `var(--bk-width-${this.min})` : "" });
  }

  render() {
    return html`<div class="clip"><div class="row" part="row"><slot></slot></div></div>`;
  }
}

define("bk-stat-group", BkStatGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-stat-group": BkStatGroup; }
}
