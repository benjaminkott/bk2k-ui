import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-spinner.js";

export type StepState = "done" | "current" | "pending" | "error";

const STATE_TEXT: Record<StepState, MessageKey> = { done: "stepDone", current: "stepCurrent", pending: "stepPending", error: "stepError" };

/**
 * One step of a `<bk-steps>` list: a marker, a title, an optional description and trailing meta.
 *
 * ```html
 * <bk-step state="done" heading="Download packages"></bk-step>
 * <bk-step state="current" heading="Run composer install" description="Updating vendor/">
 *   <bk-relative-time slot="end" format="duration" datetime="…"></bk-relative-time>
 * </bk-step>
 * ```
 *
 * The marker shows the state: a check (`done`), a spinner (`current`), the number of the step
 * (`pending`) or a cross (`error`). The `marker` slot replaces it, e.g. with an icon for a step
 * of a form. A line joins the marker to the next step. The current step is `aria-current="step"`,
 * and every step announces its state after the title ("completed", "current", "pending",
 * "failed").
 *
 * Tokens tune the look without new options: --bk-step-current-row-bg highlights the row of the
 * current step (with --bk-step-row-padding-* and --bk-step-row-radius on every row, so the rows
 * stay aligned); transparent --bk-step-current-bg and --bk-step-current-border show the bare
 * spinner; --bk-step-done-title-fg quiets the titles of the finished steps.
 *
 * @slot - The title, instead of `heading` (rich markup).
 * @slot description - Rich secondary line instead of `description`.
 * @slot end - Trailing meta: a time, a duration, a chip.
 * @slot marker - Content of the marker instead of the state symbol.
 * @csspart base - The step.
 * @csspart marker - The round marker.
 * @csspart line - The line to the next step.
 * @csspart title - The title.
 * @csspart description - The secondary line.
 * @csspart end - The trailing wrapper.
 * @cssprop --bk-step-marker-size - Diameter of the marker (default --bk-icon-lg; compact: --bk-icon-md).
 * @cssprop --bk-step-icon-size - Size of the check, cross and spinner in the marker (default --bk-icon-sm; compact: --bk-icon-xs).
 * @cssprop --bk-step-spinner-size - Size of the spinner of the current step (default --bk-step-icon-size). Set it to the marker size for a bare spinner.
 * @cssprop --bk-step-gap - Space between the marker and the text (default --bk-space-3).
 * @cssprop --bk-step-spacing - Space to the next step (default --bk-space-flow; compact: --bk-row-pad-compact; comfortable: --bk-space-components; horizontal: --bk-space-3).
 * @cssprop --bk-step-line-width - Thickness of the connecting line (default --bk-indicator-width).
 * @cssprop --bk-step-line-gap - Space between the line and the markers (default --bk-space-1).
 * @cssprop --bk-step-line-color - Line after a step that is not done (default --bk-line).
 * @cssprop --bk-step-line-done - Line after a done step (default --bk-success-solid).
 * @cssprop --bk-step-done-bg - Marker fill of a done step (default --bk-success-solid).
 * @cssprop --bk-step-done-fg - Check colour (default --bk-on-success).
 * @cssprop --bk-step-done-shadow - Shadow or glow of the marker of a done step (default none).
 * @cssprop --bk-step-done-title-fg - Title colour of a done step (default --bk-step-title-fg).
 * @cssprop --bk-step-current-bg - Marker fill of the current step (default --bk-accent-soft).
 * @cssprop --bk-step-current-border - Marker ring of the current step (default --bk-accent-solid).
 * @cssprop --bk-step-current-fg - Spinner colour (default --bk-accent-text).
 * @cssprop --bk-step-current-row-bg - Background of the row of the current step (default transparent).
 * @cssprop --bk-step-row-padding-block - Block padding of every row (default 0).
 * @cssprop --bk-step-row-padding-inline - Inline padding of every row (default 0).
 * @cssprop --bk-step-row-radius - Corner radius of a row (default --bk-radius-sm).
 * @cssprop --bk-step-pending-border - Marker ring of a pending step (default --bk-line-strong).
 * @cssprop --bk-step-pending-fg - Number colour of a pending step (default --bk-text-muted).
 * @cssprop --bk-step-error-bg - Marker fill of a failed step (default --bk-danger-solid).
 * @cssprop --bk-step-error-fg - Cross colour (default --bk-on-danger).
 * @cssprop --bk-step-title-fg - Title colour (default --bk-text).
 * @cssprop --bk-step-title-pending-fg - Title colour of a pending step (default --bk-text-muted).
 * @cssprop --bk-step-title-size - Title size (default --bk-type-body; compact: --bk-type-small).
 * @cssprop --bk-step-title-weight - Title weight (default --bk-weight-medium).
 * @cssprop --bk-step-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-step-description-size - Description size (default --bk-type-small).
 *
 * @tag bk-step
 */
export class BkStep extends LitElement {
  static properties = {
    state: { reflect: true },
    heading: {},
    description: {},
    level: { type: Number },
  };

  /** `done`, `current`, `pending` (default) or `error`. */
  declare state: StepState;
  /** The title (the default slot takes rich markup instead). */
  declare heading: string;
  /** Secondary line under the title. */
  declare description: string;
  /** Makes the title a heading of this level. Unset: plain text. */
  declare level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private hadDescription = false;
  private nudge = false;
  private internals = this.attachInternals();
  /** Position in the parent list, from 1. */
  private position = 1;

  constructor() {
    super();
    this.state = "pending";
    this.heading = "";
    this.description = "";
  }

  static styles = [base, srOnly, css`
    :host {
      display: block;
      --_m: var(--bk-step-marker-size, var(--_bk-steps-m, var(--bk-icon-lg)));
      --_lw: var(--bk-step-line-width, var(--bk-indicator-width));
      --_line: var(--bk-step-line-color, var(--bk-line));
      --_rp: var(--bk-step-row-padding-block, 0px);
      --_sp: var(--bk-step-spacing, var(--_bk-steps-sp, var(--bk-space-flow)));
      --_lg: var(--bk-step-line-gap, var(--bk-space-1));
    }
    .step {
      display: flex; gap: var(--bk-step-gap, var(--bk-space-3));
      padding: var(--_rp) var(--bk-step-row-padding-inline, 0px); margin-block-end: var(--_sp);
      border-radius: var(--bk-step-row-radius, var(--bk-radius-sm));
    }
    :host(:last-child) .step { margin-block-end: 0; }
    :host([state="current"]) .step { background: var(--bk-step-current-row-bg, transparent); }
    .rail { flex: none; display: flex; flex-direction: column; align-items: center; }
    .marker {
      flex: none; display: grid; place-items: center; inline-size: var(--_m); block-size: var(--_m);
      border-radius: var(--bk-radius-full); border: var(--bk-indicator-width) solid var(--bk-step-pending-border, var(--bk-line-strong));
      color: var(--bk-step-pending-fg, var(--bk-text-muted));
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; line-height: 1;
      --bk-icon-size: var(--bk-step-icon-size, var(--_bk-steps-icon, var(--bk-icon-sm)));
      --bk-spinner-size: var(--bk-step-spinner-size, var(--bk-step-icon-size, var(--_bk-steps-icon, var(--bk-icon-sm))));
    }
    :host([state="done"]) .marker {
      background: var(--bk-step-done-bg, var(--bk-success-solid)); border-color: var(--bk-step-done-bg, var(--bk-success-solid));
      color: var(--bk-step-done-fg, var(--bk-on-success)); box-shadow: var(--bk-step-done-shadow, none);
    }
    :host([state="current"]) .marker {
      background: var(--bk-step-current-bg, var(--bk-accent-soft)); border-color: var(--bk-step-current-border, var(--bk-accent-solid));
      color: var(--bk-step-current-fg, var(--bk-accent-text));
    }
    :host([state="error"]) .marker {
      background: var(--bk-step-error-bg, var(--bk-danger-solid)); border-color: var(--bk-step-error-bg, var(--bk-danger-solid));
      color: var(--bk-step-error-fg, var(--bk-on-danger));
    }
    .line {
      flex: 1 1 auto; inline-size: var(--_lw); min-block-size: var(--_bk-steps-line-min, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--_line);
      /* The line runs on through the spacing and the row padding to the next marker. */
      margin-block: var(--_lg) calc(var(--_lg) - var(--_sp) - 2 * var(--_rp));
    }
    :host([state="done"]) .line { background: var(--bk-step-line-done, var(--bk-success-solid)); }
    :host(:last-child) .line { display: none; }

    .body { display: block; flex: 1 1 auto; min-inline-size: 0; }
    .head { display: flex; flex-wrap: wrap; align-items: center; column-gap: var(--bk-space-inline); min-block-size: var(--_m); }
    .title {
      flex: 1 1 auto; min-inline-size: 0; overflow-wrap: anywhere;
      color: var(--bk-step-title-fg, var(--bk-text)); font-size: var(--bk-step-title-size, var(--_bk-steps-title, var(--bk-type-body)));
      font-weight: var(--bk-step-title-weight, var(--bk-weight-medium)); line-height: var(--bk-leading-heading);
    }
    :host([state="pending"]) .title { color: var(--bk-step-title-pending-fg, var(--bk-text-muted)); }
    :host([state="done"]) .title { color: var(--bk-step-done-title-fg, var(--bk-step-title-fg, var(--bk-text))); }
    .end { flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-cluster); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    .desc {
      display: block; color: var(--bk-step-description-fg, var(--bk-text-muted)); font-size: var(--bk-step-description-size, var(--bk-type-small));
      line-height: var(--bk-leading-body);
    }

    /* Horizontal (set by the parent bk-steps): marker and line in a row, the text below. */
    :host(:state(horizontal)) { flex: 1 1 0; min-inline-size: 0; }
    /*
     * Titles only (a wizard): the last step has no line after it. It is as wide as its text, but never wider than one
     * share of the row. With descriptions (state described) every step is a column of the same width, the last one too.
     */
    :host(:state(horizontal):last-child:not(:state(described))) { flex: 0 1 auto; max-inline-size: calc(100% / var(--_bk-steps-count, 1)); }
    :host(:state(horizontal)) .step { flex-direction: column; gap: var(--bk-space-2); margin-block-end: 0; }
    :host(:state(horizontal)) .rail { flex-direction: row; }
    :host(:state(horizontal)) .line {
      inline-size: auto; block-size: var(--_lw); min-block-size: 0; min-inline-size: var(--bk-space-2);
      margin-block: 0; margin-inline: var(--bk-step-line-gap, var(--bk-space-1));
    }
    :host(:state(horizontal)) .body { padding-inline-end: var(--bk-step-spacing, var(--bk-space-3)); }
    :host(:state(horizontal)) .head { min-block-size: 0; }
    /* Titles only: the last step sits at the end. Its marker closes the row, its text lines up under it at the end. */
    :host(:state(horizontal):last-child:not(:state(described))) .step { align-items: flex-end; text-align: end; }
    :host(:state(horizontal):last-child:not(:state(described))) .body { padding-inline-end: 0; }
    :host(:state(horizontal):last-child:not(:state(described))) .head { justify-content: flex-end; }
    /*
     * Its box is as wide as its text, so the line before it would stop where the box starts. The line runs on through
     * the box to its marker: the step before ends its line at its edge, the last step draws the rest in the same colour.
     */
    :host(:state(before-end)) .line { margin-inline-end: 0; border-start-end-radius: 0; border-end-end-radius: 0; }
    :host(:state(end)) .rail { align-self: stretch; }
    :host(:state(end)) .line {
      display: block; order: -1; min-inline-size: 0; background: var(--_line);
      margin-inline: 0 var(--_lg); border-start-start-radius: 0; border-end-start-radius: 0;
    }
    :host(:state(end):state(after-done)) .line { background: var(--bk-step-line-done, var(--bk-success-solid)); }

    @media (forced-colors: active) {
      .marker { border-color: CanvasText; }
      :host([state="current"]) .marker { border-color: Highlight; }
      .line { background: CanvasText; }
    }
  `];

  connectedCallback() {
    super.connectedCallback();
    this.internals.role = this.parentElement?.localName === "bk-steps" ? "listitem" : null;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const parent = this.parentElement;
    const inSteps = parent?.localName === "bk-steps";
    const steps = inSteps ? [...parent!.children].filter((el) => el.localName === "bk-step") as BkStep[] : [];
    const at = steps.indexOf(this);
    this.position = inSteps ? at + 1 : 1;
    const horizontal = inSteps && parent!.getAttribute("orientation") === "horizontal";
    this.toggleState("horizontal", horizontal);
    // A row of steps with descriptions is a row of columns: each text starts under its marker.
    const described = (el: Element) => el.localName === "bk-step" && (!!(el as BkStep).description || !!el.querySelector(':scope > [slot="description"]'));
    const columns = horizontal && [...parent!.children].some(described);
    this.toggleState("described", columns);
    // Titles only: the line to the last marker runs through the last step's box (see the styles).
    const wizard = horizontal && !columns && steps.length > 1 && parent!.lastElementChild === steps.at(-1);
    this.toggleState("end", wizard && at === steps.length - 1);
    this.toggleState("before-end", wizard && at === steps.length - 2);
    this.toggleState("after-done", wizard && at === steps.length - 1 && steps[at - 1].state === "done");
    this.nudge = described(this) !== this.hadDescription;
    this.hadDescription = described(this);
    this.internals.ariaCurrent = this.state === "current" ? "step" : null;
  }

  private toggleState(name: string, on: boolean) {
    if (on) this.internals.states.add(name);
    else this.internals.states.delete(name);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // The step after this one colours its part of the line by this step's state.
    const next = this.nextElementSibling;
    if (changed.has("state") && next?.localName === "bk-step") (next as BkStep).requestUpdate();
    if (!this.nudge) return;
    // The other steps of the row read whether one step has a description.
    this.nudge = false;
    for (const el of this.parentElement?.children ?? []) if (el !== this && el.localName === "bk-step") (el as BkStep).requestUpdate();
  }

  private symbol() {
    switch (this.state) {
      case "done": return html`<bk-icon name="check"></bk-icon>`;
      case "current": return html`<bk-spinner></bk-spinner>`;
      case "error": return html`<bk-icon name="close"></bk-icon>`;
      default: return new Intl.NumberFormat(this.i18n.locale).format(this.position);
    }
  }

  render() {
    const state = STATE_TEXT[this.state] ?? STATE_TEXT.pending;
    const hasDesc = !!this.description || this.slots.has("description");
    return html`<div class="step" part="base">
      <span class="rail"><span class="marker" part="marker" aria-hidden="true"><slot name="marker">${this.symbol()}</slot></span><span class="line" part="line"></span></span>
      <span class="body">
        <span class="head">
          <span class="title" part="title" role=${this.level ? "heading" : nothing} aria-level=${this.level || nothing}>${this.heading}<slot></slot><span class="sr-only">, ${this.i18n.t(state)}</span></span>
          <span class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
        </span>
        <span class="desc" part="description" ?hidden=${!hasDesc}><slot name="description">${this.description}</slot></span>
      </span>
    </div>`;
  }
}

define("bk-step", BkStep);

declare global {
  interface HTMLElementTagNameMap { "bk-step": BkStep; }
}
