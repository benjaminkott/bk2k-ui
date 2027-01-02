import { LitElement, css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { ChildrenController } from "../internal/slots.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { base } from "../internal/styles.js";
import "./bk-steps-item.js";

/**
 * A list of steps with their state: the phases of a boot or a deployment, the steps of a
 * checkout, the tasks of a job. Role: content without a surface. Put it in a `<bk-surface>` or a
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
 * The list is vertical by default. `orientation="horizontal"` puts the steps in a row with the text under the
 * markers (a wizard). The marker of the last step ends the row. A row of steps with descriptions
 * is a row of columns of the same width, and each text starts under its marker.
 * When the list is narrower than 32rem (a phone, a narrow column), a horizontal list shows its steps in a column,
 * like `orientation="vertical"`. The list is a size container, so the width of the list decides, not the viewport.
 * A container query cannot read a custom property, so the breakpoint is fixed and has no token.
 * With `narrow="line"` the narrow list is one line instead: "Step 2 of 4 · Payment". It shows the current step; without one, the first step that
 * failed or waits, or the last step when all are done. Use it for a wizard, where the user goes back with a button. The other steps are not
 * there then, also not for a screen reader.
 * The list is an ordered list for assistive technology. Each step announces its
 * position, its title and its state, and the current step has `aria-current="step"`.
 *
 * `variant="guide"` is for steps that the user does (a form in steps, a setup), not for steps of a job that the user waits
 * for. The current step then shows its number in the accent colour, not a spinner. A done step with `href` or `selectable` says
 * to a screen reader that the user can change it.
 *
 * ```html
 * <bk-steps label="Your order" variant="guide">
 *   <bk-steps-item state="done" heading="Size" description="Large" selectable></bk-steps-item>
 *   <bk-steps-item state="current" heading="Colour"></bk-steps-item>
 *   <bk-steps-item heading="Delivery"></bk-steps-item>
 * </bk-steps>
 * ```
 *
 * @slot - `<bk-steps-item>` elements.
 * @csspart base - The list.
 *
 * @tag bk-steps
 * @a11y The host is a `list` and each `<bk-steps-item>` a `listitem`; name the list with `label`. The current step has `aria-current="step"`.
 */
export class BkSteps extends BkElement {
  static properties = {
    orientation: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    label: {},
    narrow: { reflect: true, useDefault: true },
  };

  /** `vertical` (default) or `horizontal`. */
  declare orientation: "vertical" | "horizontal";
  /** `default`: the current step runs (a spinner). `guide`: the current step waits for the user (its number). */
  declare variant: "default" | "guide";
  /** Accessible name of the list (alternative: `aria-label`). */
  declare label: string;
  /** With `orientation="horizontal"`, in a list narrower than 32rem: `column` (default) shows all steps in a column, `line` the current step in one line. */
  declare narrow: "column" | "line";

  private internals = this.attachInternals();

  constructor() {
    super();
    this.orientation = "vertical";
    this.variant = "default";
    this.label = "";
    this.narrow = "column";
    this.internals.role = "list";
  }

  static styles = [base, css`
    /* The steps read these private variables; their own tokens still win. */
    :host {
      display: block;
      --_bk-steps-m: var(--bk-icon-lg); --_bk-steps-icon: var(--bk-icon-sm); --_bk-steps-sp: var(--bk-space-flow);
      --_bk-steps-title: var(--bk-type-body); --_bk-steps-line-min: var(--bk-space-2);
    }
    .list { display: flex; flex-direction: column; }
    :host([orientation="horizontal"]) { container-type: inline-size; }
    @container (min-width: 32rem) { :host([orientation="horizontal"]) .list { flex-direction: row; align-items: flex-start; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || null;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    this.refreshSteps();
  }

  private children$ = new ChildrenController(this);
  /** Steps read their number, direction and variant from the list: render them again when one of them changes. */
  private refreshSteps() {
    let count = 0;
    for (const el of this.children) if (el.localName === "bk-steps-item") { count++; if ((el as LitElement).hasUpdated) (el as LitElement).requestUpdate(); }
    // The steps of a row read their number: the last one takes at most one share of the row.
    setHostVars(this, { "--_bk-steps-count": String(Math.max(count, 1)) });
  }

  render() {
    return html`<div class="list" part="base"><slot @slotchange=${() => { if (this.children$.changed) this.requestUpdate(); }}></slot></div>`;
  }
}

define("bk-steps", BkSteps);

declare global {
  interface HTMLElementTagNameMap { "bk-steps": BkSteps; }
}
