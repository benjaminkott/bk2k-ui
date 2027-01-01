import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * A line that separates content: groups of fields in a form, sections of a card, groups of
 * buttons in a toolbar. Optional text in the middle ("or") comes from the default slot.
 *
 * ```html
 * <bk-divider></bk-divider>
 * <bk-divider>or</bk-divider>
 * <bk-toolbar label="Format"><bk-button variant="ghost" …></bk-button><bk-divider></bk-divider>…</bk-toolbar>
 * ```
 *
 * Horizontal by default. In a `<bk-toolbar>` it runs across the toolbar (vertical in a horizontal
 * toolbar) unless `orientation` is set. In a layout primitive (`bk-stack`, `bk-cluster`,
 * `bk-grid`, `bk-bar`) the gap of the parent spaces it. A `<bk-toolbar>` adds
 * `--bk-toolbar-divider-spacing` to its gap. Elsewhere the divider has `--bk-divider-spacing` on both sides.
 *
 * The element is a `separator` with the matching `aria-orientation`; a text label is its name.
 *
 * @slot - Optional label in the middle of the line.
 * @csspart line - Each line segment (one without a label, two with one).
 * @csspart label - The label wrapper.
 * @cssprop --bk-divider-color - Line colour (default --bk-line).
 * @cssprop --bk-divider-width - Line thickness (default --bk-border-width).
 * @cssprop --bk-divider-spacing - Space on both sides outside a layout primitive (default --bk-space-flow; vertical: --bk-space-inline).
 * @cssprop --bk-divider-inset - Space between the vertical line and the ends of its row (default --bk-space-1).
 * @cssprop --bk-divider-gap - Space between the label and the lines (default --bk-space-inline).
 * @cssprop --bk-divider-label-fg - Label colour (default --bk-text-muted).
 * @cssprop --bk-divider-label-size - Label size (default --bk-type-small).
 *
 * @tag bk-divider
 * @a11y A `separator` with `aria-orientation`. A divider with text has the text as its name.
 */
export declare class BkDivider extends BkElement {
    static properties: {
        orientation: {
            reflect: boolean;
        };
    };
    /** `horizontal` or `vertical`. Unset: horizontal, across the toolbar inside a `<bk-toolbar>`. */
    orientation: "horizontal" | "vertical" | undefined;
    private internals;
    /** The label text, read from the light DOM (text edits fire no slotchange). */
    private label;
    private labelled;
    private observer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The direction the line runs in, with the default from a parent `<bk-toolbar>` resolved. */
    get effectiveOrientation(): "horizontal" | "vertical";
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-divider": BkDivider;
    }
}
//# sourceMappingURL=bk-divider.d.ts.map