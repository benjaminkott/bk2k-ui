import { LitElement, css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-steps-item.js";

/**
 * A list of steps with their state: the phases of a boot or a deployment, the steps of a
 * checkout, the tasks of a job. Content without a surface: put it in a `<bk-surface>` or a
 * `<bk-card>` for a frame.
 *
 * ```html
 * <bk-steps label="Boot">
 *   <bk-steps-item state="done" heading="Download packages"></bk-steps-item>
 *   <bk-steps-item state="current" heading="Run composer install"></bk-steps-item>
 *   <bk-steps-item heading="Set up the database"></bk-steps-item>
 * </bk-steps>
 * ```
 *
 * Vertical by default; `orientation="horizontal"` puts the steps in a row with the text under the
 * markers (a wizard): the marker of the last step closes the row. A row of steps with descriptions
 * is a row of columns of the same width, and each text starts under its marker. `density="compact"` makes the vertical list a checklist (smaller markers, rows
 * close together, small titles): a plan in a card. `comfortable` gives the rows more room. The list is an ordered list for assistive tech; each step announces its
 * position, its title and its state, and the current step is `aria-current="step"`.
 *
 * @slot - `<bk-steps-item>` elements.
 * @csspart base - The list.
 *
 * @tag bk-steps
 */
export class BkSteps extends LitElement {
  static properties = {
    orientation: { reflect: true },
    label: {},
    density: { reflect: true },
  };

  /** `vertical` (default) or `horizontal`. */
  declare orientation: "vertical" | "horizontal";
  /** Accessible name of the list (alternative: `aria-label`). */
  declare label: string;
  /** Spacing and size of the steps: `compact`, `default` or `comfortable`. */
  declare density: "compact" | "default" | "comfortable";

  private internals = this.attachInternals();

  constructor() {
    super();
    this.orientation = "vertical";
    this.label = "";
    this.density = "default";
    this.internals.role = "list";
  }

  static styles = [base, css`
    /* Density reaches the steps through private variables: their own tokens still win. Every list sets all of them,
       so a list inside a step does not take the density of the outer one. */
    :host {
      display: block;
      --_bk-steps-m: var(--bk-icon-lg); --_bk-steps-icon: var(--bk-icon-sm); --_bk-steps-sp: var(--bk-space-flow);
      --_bk-steps-title: var(--bk-type-body); --_bk-steps-line-min: var(--bk-space-2);
    }
    :host([density="compact"]) {
      --_bk-steps-m: var(--bk-icon-md); --_bk-steps-icon: var(--bk-icon-xs); --_bk-steps-sp: var(--bk-row-pad-compact);
      --_bk-steps-title: var(--bk-type-small); --_bk-steps-line-min: 0px;
    }
    :host([density="comfortable"]) { --_bk-steps-sp: var(--bk-space-components); }
    .list { display: flex; flex-direction: column; }
    :host([orientation="horizontal"]) .list { flex-direction: row; align-items: flex-start; }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || null;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("orientation")) this.refreshSteps();
  }

  /** Steps read their number and direction from the list: render them again when either changes. */
  private refreshSteps() {
    let count = 0;
    for (const el of this.children) if (el.localName === "bk-steps-item") { count++; (el as LitElement).requestUpdate(); }
    // The steps of a row read their number: the last one takes at most one share of the row.
    this.style.setProperty("--_bk-steps-count", String(Math.max(count, 1)));
  }

  render() {
    return html`<div class="list" part="base"><slot @slotchange=${this.refreshSteps}></slot></div>`;
  }
}

define("bk-steps", BkSteps);

declare global {
  interface HTMLElementTagNameMap { "bk-steps": BkSteps; }
}
