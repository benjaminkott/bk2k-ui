import { LitElement, css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-timeline-item.js";

/**
 * A vertical list of events in time order: the revisions of a document, the activity of a workspace,
 * the history of an order.
 *
 * Each `<bk-timeline-item>` has a marker on a line that joins the items. Content without a surface:
 * put it in a `<bk-card>` or a `<bk-surface>` for a frame; an item can hold a card of its own.
 *
 * ```html
 * <bk-timeline label="History">
 *   <bk-timeline-item tone="success" current heading="Revision 3 published" time="2026-11-14T09:30"></bk-timeline-item>
 *   <bk-timeline-item heading="Revision 2" description="Fixed typos" time="2026-11-12T16:05"></bk-timeline-item>
 * </bk-timeline>
 * ```
 *
 * `density="compact"` puts the events close together with small markers and titles: an activity
 * feed in a card. The time stays at the end of the title's line; a title in a truncating
 * `<bk-text slot="heading" overflow="ellipsis">` ends in an ellipsis. `comfortable` gives them more room.
 *
 * The timeline is a list for assistive tech; name it with `label` (or `aria-label`).
 *
 * @slot - `<bk-timeline-item>` elements.
 * @csspart base - The list.
 *
 * @tag bk-timeline
 */
export class BkTimeline extends LitElement {
  static properties = {
    label: {},
    density: { reflect: true },
  };

  /** Accessible name of the list (alternative: `aria-label`). */
  declare label: string;
  /** Spacing and size of the events: `compact`, `default` or `comfortable`. */
  declare density: "compact" | "default" | "comfortable";

  private internals = this.attachInternals();

  constructor() {
    super();
    this.label = "";
    this.density = "default";
    this.internals.role = "list";
  }

  static styles = [base, css`
    /* Density reaches the items through private variables: their own tokens still win. Every timeline sets all of
       them, so a timeline inside an item does not take the density of the outer one. */
    :host {
      display: block;
      --_bk-tl-m: var(--bk-icon-lg); --_bk-tl-sp: var(--bk-space-flow); --_bk-tl-title: var(--bk-type-body);
      --_bk-tl-line-min: var(--bk-space-2); --_bk-tl-dot: var(--bk-space-2-5); --_bk-tl-wrap: wrap;
    }
    :host([density="compact"]) {
      --_bk-tl-m: var(--bk-icon-md); --_bk-tl-sp: var(--bk-row-pad-compact); --_bk-tl-title: var(--bk-type-small);
      --_bk-tl-line-min: 0px; --_bk-tl-dot: var(--bk-space-2); --_bk-tl-wrap: nowrap;
    }
    :host([density="comfortable"]) { --_bk-tl-sp: var(--bk-space-components); }
    .list { display: flex; flex-direction: column; }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || null;
  }

  render() {
    return html`<div class="list" part="base"><slot></slot></div>`;
  }
}

define("bk-timeline", BkTimeline);

declare global {
  interface HTMLElementTagNameMap { "bk-timeline": BkTimeline; }
}
