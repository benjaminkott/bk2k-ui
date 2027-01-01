import { BkElement } from "../internal/element.js";
import "./bk-icon-tile.js";
/**
 * Placeholder for an empty list, a search without results or a first-run screen. It shows an icon, a heading,
 * a short explanation and the first actions for the user.
 *
 * `size` scales the whole state: `sm` for a panel or a narrow column, `md` (default) for a list or a
 * pane, `lg` for a page that is only this state (an error page, a first-run screen).
 *
 * In a flex column that is taller than the element (a pane, the body of a panel, a view that fills the
 * window) it is in the middle. Do not centre it with a margin of your own.
 *
 * @slot - Explanation text.
 * @slot icon - Custom visual instead of `icon` (illustration, `<bk-spinner>`, ...).
 * @slot heading - Rich heading instead of the `heading` attribute.
 * @slot actions - Buttons; wrapped in a centred cluster.
 * @csspart base - The wrapper.
 * @csspart icon - The icon circle (a `<bk-icon-tile>`).
 * @csspart heading - The heading.
 * @csspart body - The explanation.
 * @csspart actions - The actions row.
 * @cssprop --bk-empty-state-padding - Padding (default --bk-space-10; sm --bk-space-6; lg --bk-space-16 above and below, --bk-space-6 beside: the text keeps its width in a narrow column).
 * @cssprop --bk-empty-state-gap - Gap between icon, heading, text and actions (default --bk-space-3; sm --bk-space-2, lg --bk-space-4).
 * @cssprop --bk-empty-state-max-width - Max width of the text (default 42ch).
 * @cssprop --bk-empty-state-icon-size - Diameter of the icon circle (default twice the icon; lg --bk-space-16).
 * @cssprop --bk-empty-state-heading-font-size - Size of the heading (default --bk-type-lead; sm --bk-type-body, lg --bk-type-h2).
 * @cssprop --bk-empty-state-body-font-size - Size of the explanation (default --bk-type-body; lg --bk-type-lead).
 * @cssprop --bk-empty-state-icon-bg - Icon circle background (default --bk-surface-2).
 * @cssprop --bk-empty-state-icon-color - Icon colour (default --bk-text-muted).
 * @cssprop --bk-empty-state-border - Border of variant=dashed (default --bk-line-mid).
 * @cssprop --bk-empty-state-radius - Corner radius of variant=dashed (default --bk-radius-lg).
 *
 * @tag bk-empty-state
 * @a11y Static content. `heading` is a heading of `level`; the icon is decoration.
 */
export declare class BkEmptyState extends BkElement {
    static properties: {
        icon: {};
        heading: {};
        level: {
            type: NumberConstructor;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Icon name shown in a soft circle. */
    icon: string | undefined;
    /** Heading text; use the `heading` slot for rich markup. */
    heading: string;
    /** Heading level for the document outline (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** `plain` (default) or `dashed` (dashed outline, for example for drop zones and empty panels). */
    variant: "plain" | "dashed";
    /** `sm`, `md` (default) or `lg`: the padding, the icon and the text sizes. */
    size: "sm" | "md" | "lg";
    /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
    get headingText(): string;
    constructor();
    static styles: import("lit").CSSResult[];
    private slots;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-empty-state": BkEmptyState;
    }
}
//# sourceMappingURL=bk-empty-state.d.ts.map