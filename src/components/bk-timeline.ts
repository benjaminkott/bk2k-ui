import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-timeline-item.js";

/**
 * A vertical list of events in time order: the revisions of a document, the activity of a workspace,
 * the history of an order.
 *
 * Use it for the events of one subject: the line says that each item follows from the item before it. Results that
 * the user made one after the other but that do not depend on each other (generated files, uploads, search results)
 * are not a timeline. Show them as separate boxes: one `<bk-card>` for each in a `<bk-stack>`, or a `<bk-item-group>`.
 *
 * Each `<bk-timeline-item>` has a marker on a line that joins the items. It is content and has no surface.
 * For a frame, put it in a `<bk-card>` or a `<bk-surface>`. An item can contain a card of its own.
 *
 * ```html
 * <bk-timeline label="History">
 *   <bk-timeline-item tone="success" current heading="Revision 3 published" time="2026-11-14T09:30"></bk-timeline-item>
 *   <bk-timeline-item heading="Revision 2" description="Fixed typos" time="2026-11-12T16:05"></bk-timeline-item>
 * </bk-timeline>
 * ```
 *
 * The time stays at the end of the line of the title. In a narrow timeline (less than
 * --bk-timeline-title-min beside the time) the time of each item goes under its title. A title in a truncating
 * `<bk-text slot="heading" overflow="ellipsis">` ends in an ellipsis.
 *
 * Several blocks below the title (a tool call, an error, a link) go into one `<bk-stack>`: the stack gives them the
 * same space. Do not add margins to the blocks.
 *
 * The timeline is a list for assistive technology. Name it with `label` (or `aria-label`).
 *
 * @slot - `<bk-timeline-item>` elements.
 * @csspart base - The list.
 *
 * @tag bk-timeline
 */
export class BkTimeline extends BkElement {
  static properties = {
    label: {},
  };

  /** Accessible name of the list (alternative: `aria-label`). */
  declare label: string;

  private internals = this.attachInternals();

  constructor() {
    super();
    this.label = "";
    this.internals.role = "list";
  }

  static styles = [base, css`
    /* The items read these private variables; their own tokens still win. */
    :host {
      display: block;
      --_bk-tl-m: var(--bk-icon-lg); --_bk-tl-sp: var(--bk-space-flow); --_bk-tl-title: var(--bk-type-body);
      --_bk-tl-line-min: var(--bk-space-2); --_bk-tl-dot: var(--bk-space-2-5); --_bk-tl-wrap: wrap;
    }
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
