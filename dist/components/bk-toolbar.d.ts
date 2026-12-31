import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-divider.js";
/**
 * A row of controls that acts as one tab stop (WAI-ARIA APG toolbar): text formatting, viewer
 * controls, zoom, the actions of a selection.
 *
 * ```html
 * <bk-toolbar label="Zoom">
 *   <bk-button variant="ghost" icon="zoom-out" label="Zoom out"></bk-button>
 *   <bk-button variant="ghost" icon="zoom-in" label="Zoom in"></bk-button>
 *   <bk-divider></bk-divider>
 *   <bk-button variant="ghost" icon="refresh" label="Reset"></bk-button>
 * </bk-toolbar>
 * ```
 *
 * Keyboard: Tab moves focus to the control used last. The arrow keys (Left/Right, or
 * Up/Down with `orientation="vertical"`) move between the controls and wrap. Home and End move to
 * the first and the last control. The controls are the focusable children, also inside wrappers
 * such as `<bk-tooltip>`. The toolbar skips hidden controls and controls with `disabled`. A control that
 * is off but focusable (`aria-disabled="true"`, a `<bk-button disabled-reason>`) stays in the
 * order, as the APG toolbar requires, so keyboard and screen reader users can find it and hear why it is off.
 * In a text field the keys move the caret as usual. A control with its own arrow keys (a
 * `<bk-segmented>`) uses them itself.
 *
 * Name the toolbar with `label` (or `aria-label`). `<bk-divider>` elements between groups run across the
 * toolbar and have --bk-toolbar-divider-spacing on both sides, in addition to the gap.
 *
 * Layout and behaviour only, no surface. `variant="floating"` is the intended exception: a
 * toolbar that floats over media (a 3D view, an image, a document) has no container,
 * so it draws its own small surface on the overlay layer (--bk-layer-overlay-*). Place it with
 * the layout of the app (a positioned stage). The toolbar does not position itself.
 *
 * @slot - The controls: buttons, icon buttons, selects, segmented controls, dividers.
 * @csspart base - The row of controls.
 * @cssprop --bk-toolbar-gap - Space between the controls (default --bk-space-1).
 * @cssprop --bk-toolbar-divider-spacing - Extra space on both sides of a divider, in addition to the gap (default --bk-space-1).
 * @cssprop --bk-toolbar-bg - Background of the floating variant (default --bk-layer-overlay-bg).
 * @cssprop --bk-toolbar-border - Border colour of the floating variant (default --bk-layer-overlay-border).
 * @cssprop --bk-toolbar-shadow - Shadow of the floating variant (default --bk-layer-overlay-shadow).
 * @cssprop --bk-toolbar-radius - Corner radius of the floating variant (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-toolbar-padding - Inner padding of the floating variant (default --bk-space-1).
 * @cssprop --bk-toolbar-backdrop - Backdrop filter of the floating variant, for example var(--bk-glass) with a translucent --bk-toolbar-bg (default none).
 *
 * @tag bk-toolbar
 * @keyboard Tab - Enter the toolbar at the control used last, and leave it.
 * @keyboard ←, → - Move to the previous or next control (wrapping); ↑ and ↓ in a vertical toolbar. The arrows follow the writing direction.
 * @keyboard Home, End - Move to the first or last control.
 * @a11y WAI-ARIA APG toolbar: one stop in the tab order. A disabled control stays focusable. In a text field the arrow keys move the caret.
 */
export declare class BkToolbar extends BkElement {
    static properties: {
        label: {};
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Accessible name of the toolbar (alternative: `aria-label`). */
    label: string;
    /** `horizontal` (default) or `vertical`. Sets the arrow keys and the direction of the row. */
    orientation: "horizontal" | "vertical";
    /** `plain` (default): no surface. `floating`: a small raised surface for use over media. */
    variant: "plain" | "floating";
    private internals;
    /** The control the user focused last; it has the Tab stop while it is a control. */
    private active;
    private observer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** The controls in DOM order: focusable children, also inside wrappers (not inside a control). */
    get items(): HTMLElement[];
    /** Sets Tab focus on one control and removes it from the others (roving tabindex). */
    private syncItems;
    /** Focuses the control used last, or the first one. */
    focus(options?: FocusOptions): void;
    private itemOf;
    private onFocusin;
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-toolbar": BkToolbar;
    }
}
//# sourceMappingURL=bk-toolbar.d.ts.map