import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController, type MessageKey } from "../i18n.js";
import { emitDetail, emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import { lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/block.js";
import "../icons/set/check.js";
import "../icons/set/chevron-down.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/error.js";
import "../icons/set/link.js";
import "../icons/set/remove.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-steps-item.js";
import "#bk/i18n/parts/de/components/bk-steps-item.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

/** The detail of the `select` event: the position of the step, from 1. */
export interface StepsItemSelectDetail { position: number }

export type StepsItemState = "done" | "current" | "pending" | "error" | "skipped" | "cancelled";

const STATE_TEXT: Record<StepsItemState, MessageKey> = {
  done: "stepDone", current: "stepCurrent", pending: "stepPending", error: "stepError", skipped: "stepSkipped", cancelled: "stepCancelled",
};

/** The step that a list in one line shows: the current one, else the first that failed or waits, else the last one. */
const shownStep = (steps: BkStepsItem[]) =>
  steps.find((s) => s.state === "current") ?? steps.find((s) => s.state === "error") ?? steps.find((s) => s.state === "pending") ?? steps.at(-1);

/**
 * One step of a `<bk-steps>` list: a marker, a title, an optional description and trailing meta.
 *
 * ```html
 * <bk-steps-item state="done" heading="Download packages"></bk-steps-item>
 * <bk-steps-item state="current" heading="Run composer install" description="Updating vendor/">
 *   <bk-time-relative slot="end" format="duration" datetime="…"></bk-time-relative>
 * </bk-steps-item>
 * ```
 *
 * The marker shows the state: a check (`done`), a spinner (`current`), the number of the step
 * (`pending`) or a cross (`error`). In a `<bk-steps variant="guide">` the current step shows its number. The `marker` slot replaces it, for example with an icon for a step
 * of a form. A line joins the marker to the next step. The current step has `aria-current="step"`,
 * and every step announces its state after the title ("completed", "current", "pending",
 * "failed").
 *
 * A step of a job (a deployment, an import, a check) shows the output that the job wrote in the `output` slot, usually a
 * `<bk-code live>`. The title then opens and closes the output. The output is open while the step is not
 * `done`. A press of the user has priority over that and stays. `open` sets the state from the app. `skipped` and `cancelled`
 * are the states of steps that did not run to their end. A run is a `bk-panel` around `bk-steps`. Its
 * heading names the run, and a chip in `actions` shows its result (see Patterns/Jobs).
 *
 * ```html
 * <bk-steps-item state="current" heading="Run migrations" description="Waiting for the database lock">
 *   <bk-code slot="output" variant="terminal" live ansi>…</bk-code>
 * </bk-steps-item>
 * ```
 *
 * A step the user can open: `href` makes the title a real link (the whole row is the hit area), `selectable`
 * makes it a button. Both fire a cancelable `select` event on click. A handler that calls `preventDefault()`
 * stops the jump (the app blocks a step while a form is invalid). Otherwise a link uses its native behaviour.
 * `disabled` dims the step and removes it from the tab order: a step that waits.
 *
 * ```html
 * <bk-steps-item state="done" heading="Account" href="#account"></bk-steps-item>
 * <bk-steps-item state="current" heading="Address"></bk-steps-item>
 * <bk-steps-item heading="Review" selectable disabled></bk-steps-item>
 * ```
 *
 * The times are in one column. When a step of the same list has an output, a step without an output reserves the space of
 * the chevron.
 *
 * Tokens change the look without new options. --bk-steps-item-current-row-bg highlights the row of the
 * current step (set --bk-steps-item-row-padding-* and --bk-steps-item-row-radius on every row, so that the rows
 * stay aligned). Transparent --bk-steps-item-current-bg and --bk-steps-item-current-border show the bare
 * spinner. --bk-steps-item-done-title-fg mutes the titles of the finished steps.
 *
 * @fires {ToggleEvent} toggle - The user opens or closes the output. A `ToggleEvent` (`oldState`, `newState`); does not bubble.
 * @fires {CustomEvent<StepsItemSelectDetail>} select - The user activates a step with `href` or `selectable`. Bubbles, composed, cancelable. `detail: { position }` (from 1).
 * @slot - The title, instead of `heading` (rich markup).
 * @slot description - Rich secondary line instead of `description`.
 * @slot end - Trailing meta: a time, a duration, a chip.
 * @slot marker - Content of the marker instead of the state symbol.
 * @slot output - The output that the step wrote (a `<bk-code live>`). The title opens and closes it. Vertical steps only.
 * @csspart base - The step.
 * @csspart count - "Step 2 of 4" before the title, in a list with `narrow="line"`.
 * @csspart marker - The round marker.
 * @csspart line - The line to the next step.
 * @csspart title - The title.
 * @csspart link - The link or button inside the title (with `href` or `selectable`).
 * @csspart description - The secondary line.
 * @csspart end - The trailing wrapper.
 * @csspart output - The wrapper of the output.
 * @csspart toggle - The button that opens the output of a step with `href` or `selectable`.
 * @cssprop --bk-steps-item-marker-size - Diameter of the marker (default --bk-icon-lg; compact: --bk-icon-md).
 * @cssprop --bk-steps-item-icon-size - Size of the check, cross and spinner in the marker (default --bk-icon-sm; compact: --bk-icon-xs).
 * @cssprop --bk-steps-item-spinner-size - Size of the spinner of the current step (default --bk-steps-item-icon-size). Set it to the marker size for a bare spinner.
 * @cssprop --bk-steps-item-gap - Space between the marker and the text (default --bk-space-3).
 * @cssprop --bk-steps-item-spacing - Space to the next step (default --bk-space-flow; horizontal: --bk-space-3).
 * @cssprop --bk-steps-item-line-width - Thickness of the connecting line (default --bk-indicator-width).
 * @cssprop --bk-steps-item-line-gap - Space between the line and the markers (default --bk-space-1).
 * @cssprop --bk-steps-item-line-color - Line after a step that is not done (default --bk-line).
 * @cssprop --bk-steps-item-line-done - Line after a done step (default --bk-success-solid).
 * @cssprop --bk-steps-item-done-bg - Marker fill of a done step (default --bk-success-solid).
 * @cssprop --bk-steps-item-done-fg - Check colour (default --bk-on-success).
 * @cssprop --bk-steps-item-done-shadow - Shadow or glow of the marker of a done step (default none).
 * @cssprop --bk-steps-item-done-title-fg - Title colour of a done step (default --bk-steps-item-title-fg).
 * @cssprop --bk-steps-item-current-bg - Marker fill of the current step (default --bk-accent-soft).
 * @cssprop --bk-steps-item-current-border - Marker ring of the current step (default --bk-accent-solid).
 * @cssprop --bk-steps-item-current-fg - Colour of the spinner or the number of the current step (default --bk-accent-text).
 * @cssprop --bk-steps-item-current-row-bg - Background of the row of the current step (default transparent).
 * @cssprop --bk-steps-item-row-padding-block - Block padding of every row (default 0).
 * @cssprop --bk-steps-item-row-padding-inline - Inline padding of every row (default 0; --bk-space-2 on a vertical step with `href` or `selectable`, a negative margin offsets it so the marker stays in its place and the hover tint and focus ring do not touch it).
 * @cssprop --bk-steps-item-row-radius - Corner radius of a row (default --bk-radius-sm).
 * @cssprop --bk-steps-item-pending-border - Marker ring of a pending step (default --bk-line-strong).
 * @cssprop --bk-steps-item-pending-fg - Number colour of a pending step (default --bk-text-muted).
 * @cssprop --bk-steps-item-error-bg - Marker fill of a failed step (default --bk-danger-solid).
 * @cssprop --bk-steps-item-error-fg - Cross colour (default --bk-on-danger).
 * @cssprop --bk-steps-item-title-fg - Title colour (default --bk-text).
 * @cssprop --bk-steps-item-title-pending-fg - Title colour of a pending step (default --bk-text-muted).
 * @cssprop --bk-steps-item-title-size - Title size (default --bk-type-body; compact: --bk-type-small).
 * @cssprop --bk-steps-item-title-weight - Title weight (default --bk-weight-medium).
 * @cssprop --bk-steps-item-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-steps-item-hover-bg - Row background under the pointer of a step with `href` or `selectable` (default --bk-hover).
 * @cssprop --bk-steps-item-pressed-bg - Row background while pressed (default --bk-pressed).
 * @cssprop --bk-steps-item-description-size - Description size (default --bk-type-small).
 * @cssprop --bk-steps-item-summary-padding-inline - Inline padding of the title and description of a step whose title opens its output; the tint extends this far into the gap before the title (default --bk-space-1-5).
 * @cssprop --bk-steps-item-output-gap - Space between the text and the output (default --bk-space-2).
 * @cssprop --bk-steps-item-ended-fg - Symbol colour of a skipped or cancelled step (default --bk-text-muted).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-steps-item
 */
export class BkStepsItem extends BkElement {
  static properties = {
    state: { reflect: true, useDefault: true },
    heading: {},
    description: {},
    level: { type: Number },
    href: {},
    target: {},
    rel: {},
    download: {},
    selectable: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    open: { type: Boolean },
  };

  /** `done`, `current`, `pending` (default), `error`, `skipped` or `cancelled`. */
  declare state: StepsItemState;
  /** The title (the default slot accepts rich markup instead). */
  declare heading: string;
  /** Secondary line under the title. */
  declare description: string;
  /** Makes the title a heading of this level. Unset: plain text. */
  declare level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** Makes the step a link to this address. */
  declare href: string | undefined;
  /** Link target, passed to the inner `<a>`. */
  declare target: string | undefined;
  /** Link `rel`, passed to the inner `<a>`. */
  declare rel: string | undefined;
  /** File name for a download, passed to the inner `<a>`. */
  declare download: string | undefined;
  /** Makes the step a button that fires `select` (a step without `href` that the app opens). */
  declare selectable: boolean;
  /** The step waits: dimmed, not focusable, `select` does not fire. */
  declare disabled: boolean;
  /** Whether the output is open. Unset (default): open while the step is not `done`. */
  declare open: boolean | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private hadDescription = false;
  private hadOutput = false;
  private expandable = false;
  private nudge = false;
  private internals = this.attachInternals();
  /** Position in the parent list, from 1. */
  private position = 1;

  /** The number of steps of a list with `narrow="line"`, else 0. */
  private total = 0;

  /** The list is a guide: the user does the steps, and nothing runs. */
  private guide = false;

  private links = new LinkController(this);

  constructor() {
    super();
    this.state = "pending";
    this.heading = "";
    this.description = "";
    this.selectable = false;
    this.disabled = false;
  }

  static styles = [base, srOnly, css`
    :host {
      display: block;
      --_bk-steps-item-m: var(--bk-steps-item-marker-size, var(--_bk-steps-m, var(--bk-icon-lg)));
      --_bk-steps-item-lw: var(--bk-steps-item-line-width, var(--bk-indicator-width));
      --_bk-steps-item-line: var(--bk-steps-item-line-color, var(--bk-line));
      --_bk-steps-item-rp: var(--bk-steps-item-row-padding-block, 0px);
      --_bk-steps-item-space: var(--bk-steps-item-spacing, var(--_bk-steps-sp, var(--bk-space-flow)));
      --_bk-steps-item-lg: var(--bk-steps-item-line-gap, var(--bk-space-1));
    }
    .step {
      display: flex; gap: var(--bk-steps-item-gap, var(--bk-space-3));
      padding: var(--_bk-steps-item-rp) var(--bk-steps-item-row-padding-inline, 0px); margin-block-end: var(--_bk-steps-item-space);
      border-radius: var(--bk-steps-item-row-radius, var(--bk-radius-sm));
    }
    :host(:last-child) .step { margin-block-end: 0; }
    :host([disabled]) .step { opacity: var(--bk-disabled-opacity); }
    /* A step the user can open: the link covers the row, like bk-item. */
    :host([href]) .step, :host([selectable]) .step { position: relative; }
    :host([href]) .step, :host([selectable]) .step {
      --_bk-steps-item-rpi: var(--bk-steps-item-row-padding-inline, var(--bk-space-2));
      padding-inline: var(--_bk-steps-item-rpi); margin-inline: calc(-1 * var(--_bk-steps-item-rpi));
    }
    .link { color: inherit; text-decoration: none; font: inherit; background: none; border: 0; padding: 0; text-align: start; cursor: pointer; }
    .link::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    .link:focus { outline: none; }
    :host(:not(:state(expandable))) .step:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host(:not(:state(expandable))) .step:has(.link:not([aria-disabled="true"]):active) { background: var(--bk-steps-item-pressed-bg, var(--bk-pressed)); }
    @media (hover: hover) { :host(:not(:state(expandable))) .step:has(.link:not([aria-disabled="true"]):hover) { background: var(--bk-steps-item-hover-bg, var(--bk-hover)); } }
    /*
     * A step whose title opens its output: the title and the description are the hit area, the tint and the focus
     * ring. The marker, the rail and the output stay outside. The tint reaches into the gap before the title, never
     * under the marker, and its end stays inside the column.
     */
    .summary { display: block; }
    :host(:state(expandable)) .summary {
      --_bk-steps-item-sp: var(--bk-steps-item-summary-padding-inline, var(--bk-space-1-5));
      position: relative; padding-inline: var(--_bk-steps-item-sp); margin-inline-start: calc(-1 * var(--_bk-steps-item-sp));
      border-radius: var(--bk-steps-item-row-radius, var(--bk-radius-sm));
    }
    :host(:state(expandable)) .summary:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host(:state(expandable)) .summary:has(.link:active) { background: var(--bk-steps-item-pressed-bg, var(--bk-pressed)); }
    @media (hover: hover) { :host(:state(expandable)) .summary:has(.link:hover) { background: var(--bk-steps-item-hover-bg, var(--bk-hover)); } }
    .link[aria-disabled="true"] { cursor: not-allowed; }
    :host([state="current"]) .step { background: var(--bk-steps-item-current-row-bg, transparent); }
    .rail { flex: none; display: flex; flex-direction: column; align-items: center; }
    .marker {
      flex: none; display: grid; place-items: center; inline-size: var(--_bk-steps-item-m); block-size: var(--_bk-steps-item-m);
      border-radius: var(--bk-radius-full); border: var(--bk-indicator-width) solid var(--bk-steps-item-pending-border, var(--bk-line-strong));
      color: var(--bk-steps-item-pending-fg, var(--bk-text-muted));
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; line-height: 1;
      --bk-icon-size: var(--bk-steps-item-icon-size, var(--_bk-steps-icon, var(--bk-icon-sm)));
      --bk-spinner-size: var(--bk-steps-item-spinner-size, var(--bk-steps-item-icon-size, var(--_bk-steps-icon, var(--bk-icon-sm))));
    }
    :host([state="done"]) .marker {
      background: var(--bk-steps-item-done-bg, var(--bk-success-solid)); border-color: var(--bk-steps-item-done-bg, var(--bk-success-solid));
      color: var(--bk-steps-item-done-fg, var(--bk-on-success)); box-shadow: var(--bk-steps-item-done-shadow, none);
    }
    :host([state="current"]) .marker {
      background: var(--bk-steps-item-current-bg, var(--bk-accent-soft)); border-color: var(--bk-steps-item-current-border, var(--bk-accent-solid));
      color: var(--bk-steps-item-current-fg, var(--bk-accent-text));
    }
    :host(:is([state="skipped"], [state="cancelled"])) .marker { color: var(--bk-steps-item-ended-fg, var(--bk-text-muted)); }
    :host([state="error"]) .marker {
      background: var(--bk-steps-item-error-bg, var(--bk-danger-solid)); border-color: var(--bk-steps-item-error-bg, var(--bk-danger-solid));
      color: var(--bk-steps-item-error-fg, var(--bk-on-danger));
    }
    .line {
      flex: 1 1 auto; inline-size: var(--_bk-steps-item-lw); min-block-size: var(--_bk-steps-line-min, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--_bk-steps-item-line);
      /* The line runs on through the spacing and the row padding to the next marker. */
      margin-block: var(--_bk-steps-item-lg) calc(var(--_bk-steps-item-lg) - var(--_bk-steps-item-space) - 2 * var(--_bk-steps-item-rp));
    }
    :host([state="done"]) .line { background: var(--bk-steps-item-line-done, var(--bk-success-solid)); }
    :host(:last-child) .line { display: none; }

    .body { display: block; flex: 1 1 auto; min-inline-size: 0; }
    .head { display: flex; flex-wrap: wrap; align-items: center; column-gap: var(--bk-space-inline); min-block-size: var(--_bk-steps-item-m); }
    .title {
      flex: 1 1 auto; min-inline-size: 0; overflow-wrap: anywhere;
      color: var(--bk-steps-item-title-fg, var(--bk-text)); font-size: var(--bk-steps-item-title-size, var(--_bk-steps-title, var(--bk-type-body)));
      font-weight: var(--bk-steps-item-title-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-heading);
    }
    :host(:is([state="pending"], [state="skipped"], [state="cancelled"], :not([state]))) .title { color: var(--bk-steps-item-title-pending-fg, var(--bk-text-muted)); }
    :host([state="done"]) .title { color: var(--bk-steps-item-done-title-fg, var(--bk-steps-item-title-fg, var(--bk-text))); }
    .end { position: relative; flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-cluster); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    .chevron { flex: none; color: var(--bk-text-muted); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host(:state(open)) .chevron { rotate: 180deg; }
    /* A step without output beside steps with output: an empty chevron and the end padding of a title that opens. */
    .chevron.room { visibility: hidden; }
    :host(:state(room)) .summary { padding-inline-end: var(--bk-steps-item-summary-padding-inline, var(--bk-space-1-5)); }
    .toggle {
      position: relative; flex: none; display: inline-grid; place-items: center; inline-size: var(--bk-control-sm); block-size: var(--bk-control-sm);
      border: 0; border-radius: var(--bk-radius-control, var(--bk-radius-sm)); background: none; color: inherit; cursor: pointer; padding: 0;
    }
    .toggle:focus { outline: none; }
    .toggle:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .toggle:active { background: var(--bk-pressed); }
    @media (hover: hover) { .toggle:hover { background: var(--bk-hover); } }
    /* Above the hit area of the title, so a press in the output selects text and does not close it. */
    .output { position: relative; display: block; margin-block-start: var(--bk-steps-item-output-gap, var(--bk-space-2)); min-inline-size: 0; }
    @media (prefers-reduced-motion: reduce) { .chevron { transition: none; } }
    .desc {
      display: block; color: var(--bk-steps-item-description-fg, var(--bk-text-muted)); font-size: var(--bk-steps-item-description-size, var(--bk-type-small));
      line-height: var(--bk-line-height-body);
    }

    /*
     * Horizontal (set by the parent bk-steps): marker and line in a row, the text below. In a container narrower than
     * 32rem the row does not apply and the steps stand in a column, like the vertical list (see bk-steps).
     */
    @container (min-width: 32rem) {
      :host(:state(horizontal)) { flex: 1 1 0; min-inline-size: 0; }
      /*
       * Titles only (a wizard): the last step has no line after it. It is as wide as its text, but never wider than one
       * share of the row. With descriptions (state described) every step is a column of the same width, the last one too.
       */
      :host(:state(horizontal):last-child:not(:state(described))) { flex: 0 1 auto; max-inline-size: calc(100% / var(--_bk-steps-count, 1)); }
      :host(:state(horizontal)) .step { flex-direction: column; gap: var(--bk-space-2); margin-block-end: 0; }
      /* In a row, a link step has no row padding: a step in a column (also a narrow horizontal list) has it. */
      :host(:state(horizontal)[href]) .step, :host(:state(horizontal)[selectable]) .step { padding-inline: var(--bk-steps-item-row-padding-inline, 0px); margin-inline: 0; }
      :host(:state(horizontal)) .rail { flex-direction: row; }
      :host(:state(horizontal)) .line {
        inline-size: auto; block-size: var(--_bk-steps-item-lw); min-block-size: 0; min-inline-size: var(--bk-space-2);
        margin-block: 0; margin-inline: var(--bk-steps-item-line-gap, var(--bk-space-1));
      }
      :host(:state(horizontal)) .body { padding-inline-end: var(--bk-steps-item-spacing, var(--bk-space-3)); }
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
        display: block; order: -1; min-inline-size: 0; background: var(--_bk-steps-item-line);
        margin-inline: 0 var(--_bk-steps-item-lg); border-start-start-radius: 0; border-end-start-radius: 0;
      }
      :host(:state(end):state(after-done)) .line { background: var(--bk-steps-item-line-done, var(--bk-success-solid)); }
    }

    /* narrow="line" of the list: one step in one line, "Step 2 of 4 · Payment". */
    .count { display: none; }
    @container not (min-width: 32rem) {
      :host(:state(line):not(:state(shown))) { display: none; }
      :host(:state(line)) .step { margin-block-end: 0; }
      :host(:state(line)) .line { display: none; }
      /* The text says the number of the step. The marker stays when it says more: a spinner, a check mark, a cross. */
      :host(:state(line):state(numbered)) .rail { display: none; }
      :host(:state(line)) .count { display: inline; font-weight: var(--bk-weight-regular); color: var(--bk-steps-item-description-fg, var(--bk-text-muted)); }
    }

    @media (forced-colors: active) {
      .marker { border-color: CanvasText; }
      :host([state="current"]) .marker { border-color: Highlight; }
      .line { background: CanvasText; }
      .step:has(.link:focus-visible), .summary:has(.link:focus-visible) { outline-color: Highlight; }
      .toggle:focus-visible { outline-color: Highlight; }
    }
  `];

  connectedCallback() {
    super.connectedCallback();
    this.internals.role = this.parentElement?.localName === "bk-steps" ? "listitem" : null;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // The server sees no parent: it renders the step on its own.
    const parent = lightDom(this) ? this.parentElement : null;
    const inSteps = parent?.localName === "bk-steps";
    const steps = inSteps ? [...parent!.children].filter((el) => el.localName === "bk-steps-item" && !(el as HTMLElement).hidden) as BkStepsItem[] : [];
    const at = steps.indexOf(this);
    this.position = inSteps ? at + 1 : 1;
    const horizontal = inSteps && parent!.getAttribute("orientation") === "horizontal";
    this.toggleState("horizontal", horizontal);
    this.guide = inSteps && parent!.getAttribute("variant") === "guide";
    const line = horizontal && parent!.getAttribute("narrow") === "line";
    this.toggleState("line", line);
    this.total = line ? steps.length : 0;
    this.toggleState("shown", line && this === shownStep(steps));
    this.toggleState("numbered", line && !this.slots.has("marker") && (this.state === "pending" || (this.guide && this.state === "current")));
    // A row of steps with descriptions is a row of columns: each text starts under its marker.
    const described = (el: Element) => el.localName === "bk-steps-item" && (!!(el as BkStepsItem).description || !!lightDom(el)?.querySelector(':scope > [slot="description"]'));
    const columns = horizontal && [...parent!.children].some(described);
    this.toggleState("described", columns);
    // Titles only: the line to the last marker runs through the last step's box (see the styles).
    const wizard = horizontal && !columns && steps.length > 1 && parent!.lastElementChild === steps.at(-1);
    this.toggleState("end", wizard && at === steps.length - 1);
    this.toggleState("before-end", wizard && at === steps.length - 2);
    this.toggleState("after-done", wizard && at === steps.length - 1 && steps[at - 1].state === "done");
    this.expandable = !horizontal && this.slots.has("output");
    this.nudge = described(this) !== this.hadDescription || this.expandable !== this.hadOutput;
    this.hadDescription = described(this);
    this.hadOutput = this.expandable;
    // The times line up: a step without output beside steps with output keeps the room of the chevron.
    const hasOutput = (el: Element) => el.localName === "bk-steps-item" && !!lightDom(el)?.querySelector(':scope > [slot="output"]');
    this.toggleState("room", inSteps && !horizontal && !this.expandable && [...parent!.children].some(hasOutput));
    this.toggleState("expandable", this.expandable && !this.href && !this.selectable);
    this.toggleState("open", this.expandable && this.isOpen);
    this.internals.ariaCurrent = this.state === "current" ? "step" : null;
    this.internals.ariaDisabled = this.disabled ? "true" : null;
  }

  /** The output is open: the choice of the app or the user, else while the step is not done. */
  private get isOpen() {
    return this.open ?? this.state !== "done";
  }

  private onToggle() {
    this.open = !this.isOpen;
    emitToggle(this, this.open);
  }

  /** The link fires `navigate` after `select`: a cancelled `select` stops the link, and then `navigate` does not fire. */
  private onLinkClick(event: MouseEvent) {
    this.onSelect(event);
    this.links.click(event);
  }

  private onSelect(event: Event) {
    if (this.disabled) { event.preventDefault(); return; }
    if (!emitDetail<StepsItemSelectDetail>(this, "select", { position: this.position }, true)) event.preventDefault();
  }

  private toggleState(name: string, on: boolean) {
    if (on) this.internals.states.add(name);
    else this.internals.states.delete(name);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // The step after this one colours its part of the line by this step's state.
    const next = this.nextElementSibling;
    if (changed.has("state") && next?.localName === "bk-steps-item") (next as BkStepsItem).requestUpdate();
    // In one line, the state of each step decides which one shows.
    if (this.total && changed.has("state") && changed.get("state") !== undefined) this.nudge = true;
    if (!this.nudge) return;
    // The other steps of the list read whether one step has a description or an output.
    this.nudge = false;
    for (const el of this.parentElement?.children ?? []) if (el !== this && el.localName === "bk-steps-item") (el as BkStepsItem).requestUpdate();
  }

  private symbol() {
    switch (this.state) {
      case "done": return html`<bk-icon name="check"></bk-icon>`;
      case "current": return this.guide ? this.number() : html`<bk-spinner></bk-spinner>`;
      case "error": return html`<bk-icon name="close"></bk-icon>`;
      case "skipped": return html`<bk-icon name="remove"></bk-icon>`;
      case "cancelled": return html`<bk-icon name="block"></bk-icon>`;
      default: return this.number();
    }
  }

  private number() {
    return new Intl.NumberFormat(this.i18n.locale).format(this.position);
  }

  render() {
    const change = this.guide && this.state === "done" && !this.disabled && (!!this.href || this.selectable);
    const state = change ? "stepDoneChange" : STATE_TEXT[this.state] ?? STATE_TEXT.pending;
    const hasDesc = !!this.description || this.slots.has("description");
    const text = html`${this.heading}<slot></slot><span class="sr-only">, ${this.i18n.t(state)}</span>`;
    const open = this.expandable && this.isOpen;
    const chevron = html`<bk-icon class="chevron" name="chevron-down" aria-hidden="true"></bk-icon>`;
    const title = this.expandable && !this.href && !this.selectable
      ? html`<button class="link" part="link" type="button" aria-expanded=${open ? "true" : "false"} aria-controls="output" @click=${this.onToggle}>${text}</button>`
      : this.href
      ? html`<a class="link" part="link" href=${ifDefined(this.disabled ? undefined : this.links.href(this.href))} role=${ifDefined(this.disabled ? "link" : undefined)}
          aria-disabled=${ifDefined(this.disabled ? "true" : undefined)} target=${ifDefined(this.target)} rel=${ifDefined(this.rel)}
          download=${ifDefined(this.download)} @click=${this.onLinkClick}>${text}</a>`
      : this.selectable
        ? html`<button class="link" part="link" type="button" ?disabled=${this.disabled} @click=${this.onSelect}>${text}</button>`
        : text;
    const count = this.total ? html`<span class="count" part="count">${this.i18n.t("stepProgress", { current: this.number(), total: new Intl.NumberFormat(this.i18n.locale).format(this.total) })} · </span>` : nothing;
    return html`<div class="step" part="base">
      <span class="rail"><span class="marker" part="marker" aria-hidden="true"><slot name="marker">${this.symbol()}</slot></span><span class="line" part="line"></span></span>
      <span class="body">
        <span class="summary">
        <span class="head">
          <span class="title" part="title" role=${this.level ? "heading" : nothing} aria-level=${this.level || nothing}>${count}${title}</span>
          <span class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
          ${!this.expandable ? nothing : this.href || this.selectable
            ? html`<button class="toggle" part="toggle" type="button" aria-label=${this.i18n.t("stepOutput")} aria-expanded=${open ? "true" : "false"}
                aria-controls="output" @click=${this.onToggle}>${chevron}</button>`
            : chevron}
          ${!this.expandable && this.internals.states.has("room") ? html`<bk-icon class="chevron room" name="chevron-down" aria-hidden="true"></bk-icon>` : nothing}
        </span>
        <span class="desc" part="description" ?hidden=${!hasDesc}><slot name="description">${this.description}</slot></span>
        </span>
        <span class="output" id="output" part="output" ?hidden=${!open}><slot name="output"></slot></span>
      </span>
    </div>`;
  }
}

define("bk-steps-item", BkStepsItem);

declare global {
  interface HTMLElementTagNameMap { "bk-steps-item": BkStepsItem; }
}
