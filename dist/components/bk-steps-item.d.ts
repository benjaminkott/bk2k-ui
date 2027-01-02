import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/block.js";
import "../icons/set/check.js";
import "../icons/set/chevron-down.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/error.js";
import "../icons/set/link.js";
import "../icons/set/remove.js";
import "#bk/i18n/parts/en/components/bk-steps-item.js";
import "#bk/i18n/parts/de/components/bk-steps-item.js";
export type { NavigateDetail } from "../internal/link.js";
/** The detail of the `select` event: the position of the step, from 1. */
export interface StepsItemSelectDetail {
    position: number;
}
export type StepsItemState = "done" | "current" | "pending" | "error" | "skipped" | "cancelled";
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
export declare class BkStepsItem extends BkElement {
    static properties: {
        state: {
            reflect: boolean;
            useDefault: boolean;
        };
        heading: {};
        description: {};
        level: {
            type: NumberConstructor;
        };
        href: {};
        target: {};
        rel: {};
        download: {};
        selectable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        open: {
            type: BooleanConstructor;
        };
    };
    /** `done`, `current`, `pending` (default), `error`, `skipped` or `cancelled`. */
    state: StepsItemState;
    /** The title (the default slot accepts rich markup instead). */
    heading: string;
    /** Secondary line under the title. */
    description: string;
    /** Makes the title a heading of this level. Unset: plain text. */
    level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
    /** Makes the step a link to this address. */
    href: string | undefined;
    /** Link target, passed to the inner `<a>`. */
    target: string | undefined;
    /** Link `rel`, passed to the inner `<a>`. */
    rel: string | undefined;
    /** File name for a download, passed to the inner `<a>`. */
    download: string | undefined;
    /** Makes the step a button that fires `select` (a step without `href` that the app opens). */
    selectable: boolean;
    /** The step waits: dimmed, not focusable, `select` does not fire. */
    disabled: boolean;
    /** Whether the output is open. Unset (default): open while the step is not `done`. */
    open: boolean | undefined;
    private i18n;
    private slots;
    private hadDescription;
    private hadOutput;
    private expandable;
    private nudge;
    private internals;
    /** Position in the parent list, from 1. */
    private position;
    /** The number of steps of a list with `narrow="line"`, else 0. */
    private total;
    /** The list is a guide: the user does the steps, and nothing runs. */
    private guide;
    private links;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    /** The output is open: the choice of the app or the user, else while the step is not done. */
    private get isOpen();
    private onToggle;
    /** The link fires `navigate` after `select`: a cancelled `select` stops the link, and then `navigate` does not fire. */
    private onLinkClick;
    private onSelect;
    private toggleState;
    protected updated(changed: PropertyValues): void;
    private symbol;
    private number;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-steps-item": BkStepsItem;
    }
}
//# sourceMappingURL=bk-steps-item.d.ts.map