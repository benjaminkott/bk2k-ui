import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "./bk-spinner.js";
export type StepState = "done" | "current" | "pending" | "error";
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
export declare class BkStep extends LitElement {
    static properties: {
        state: {
            reflect: boolean;
        };
        heading: {};
        description: {};
        level: {
            type: NumberConstructor;
        };
    };
    /** `done`, `current`, `pending` (default) or `error`. */
    state: StepState;
    /** The title (the default slot takes rich markup instead). */
    heading: string;
    /** Secondary line under the title. */
    description: string;
    /** Makes the title a heading of this level. Unset: plain text. */
    level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
    private i18n;
    private slots;
    private hadDescription;
    private nudge;
    private internals;
    /** Position in the parent list, from 1. */
    private position;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private symbol;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-step": BkStep;
    }
}
//# sourceMappingURL=bk-step.d.ts.map