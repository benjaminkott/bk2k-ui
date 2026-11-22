import { LitElement } from "lit";
import "./bk-icon.js";
export type ChipTone = "neutral" | "accent" | "success" | "warning" | "danger" | "attention" | "info";
/**
 * A small label for status, tags, counts and filters. Combine `tone` (meaning) with `variant`
 * (weight). `removable` adds a remove button that fires `remove`.
 *
 * @slot - Text.
 * @slot start - Leading content, e.g. a `<bk-icon>` or `<bk-avatar>`.
 * @csspart base - The chip box.
 * @csspart remove - The remove button.
 * @cssprop --bk-chip-accent-fill - Background of a solid accent chip, any background value (default: flat, or a gradient to --bk-accent-2 with the gradient knob).
 * @cssprop --bk-chip-gradient - The gradient knob for chips only (default --bk-gradient).
 * @cssprop --bk-chip-radius - Corner radius (default --bk-radius-chip, else --bk-radius-sm).
 * @cssprop --bk-chip-height - Height at every size (overrides the per-size tokens).
 * @cssprop --bk-chip-height-{sm|md|lg} - Height per size, derived from the control scale (default 20px / 24px / --bk-control-sm at text scale 1).
 * @cssprop --bk-chip-padding-{sm|md|lg} - Inline padding per size (default --bk-space-1-5 / --bk-space-2 / --bk-space-2-5).
 * @cssprop --bk-chip-border - Border colour (default transparent; `outline`: the text colour at 40%).
 * @cssprop --bk-chip-gap - Space between dot, icon, text and remove button (default --bk-space-1).
 * @cssprop --bk-chip-font-size - Text size at every size (default --bk-text-2xs / --bk-text-xs / --bk-text-sm by size).
 * @cssprop --bk-chip-font-weight - Text weight (default --bk-weight-medium).
 * @cssprop --bk-chip-dot-size - Diameter of the `dot` (default --bk-space-1-5).
 * @cssprop --bk-chip-remove-size - Visible size of the remove button; its target stays 8px larger (default --bk-icon-sm).
 * @cssprop --bk-chip-{tone}-bg - Background per tone for variant soft (neutral, accent, success, warning, danger, attention, info).
 * @cssprop --bk-chip-{tone}-fg - Text colour per tone for variant soft/outline.
 * @cssprop --bk-chip-{tone}-solid - Background per tone for variant solid.
 * @cssprop --bk-chip-on - Text colour on solid chips (default --bk-on-solid; warning: --bk-chip-warning-on / --bk-on-warning).
 * @fires remove - When the remove button is clicked.
 *
 * @tag bk-chip
 */
export declare class BkChip extends LitElement {
    static properties: {
        tone: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
        };
        size: {
            reflect: boolean;
        };
        icon: {};
        dot: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        removable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        truncate: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        removeLabel: {
            attribute: string;
        };
    };
    /** Meaning: `neutral` (default), `accent`, `success`, `warning`, `danger`, `attention`, `info`. */
    tone: ChipTone;
    /** Weight: `soft` (default, tinted), `solid` (filled), `outline`. */
    variant: "soft" | "solid" | "outline";
    /** The chip may get narrower than its text, which then ends in an ellipsis. In a `bk-cluster nowrap` it gives way and the rest keeps its width. */
    truncate: boolean;
    /** `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** Leading icon name. */
    icon: string | undefined;
    /** Shows a status dot before the text. */
    dot: boolean;
    /** Shows a remove button that fires `remove`. */
    removable: boolean;
    /** Accessible name of the remove button (default: i18n `removeItem`, "Remove {item}" with the chip text). */
    removeLabel: string;
    constructor();
    static styles: import("lit").CSSResult[];
    private i18n;
    private get removeName();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chip": BkChip;
    }
}
//# sourceMappingURL=bk-chip.d.ts.map