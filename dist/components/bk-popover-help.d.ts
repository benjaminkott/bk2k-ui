import { LitElement } from "lit";
import "./bk-button.js";
import "./bk-popover.js";
import "../icons/set/info.js";
import "#bk/i18n/parts/en/components/bk-popover-help.js";
import "#bk/i18n/parts/de/components/bk-popover-help.js";
import "#bk/i18n/parts/load/components/bk-popover-help.js";
/**
 * A small info button that opens a short explanation on click (a toggletip). Put it next to a label, a
 * field or a term that needs a note.
 *
 * ```html
 * <bk-popover-help heading="Retention">Backups are kept for 30 days.</bk-popover-help>
 * ```
 *
 * It opens on click or Enter/Space, never on hover, so touch and keyboard users get the same text.
 * Esc or a click outside closes it, and the focus stays on the button. `label` names the button
 * (default: the i18n text `moreInformation`). `heading` names the panel. Without `heading`, the button names it.
 *
 * @slot - The explanation. Keep it short. For more information, link to a page.
 * @csspart button - The inner icon `<bk-button>`.
 * @csspart popover - The inner `<bk-popover>`.
 * @csspart heading - The heading in the panel.
 * @cssprop --bk-popover-help-fg - Icon colour (default --bk-text-muted).
 * @cssprop --bk-popover-help-heading-size - Size of the heading (default --bk-type-body).
 * @cssprop --bk-popover-help-heading-weight - Weight of the heading (default --bk-weight-semibold).
 * @cssprop --bk-popover-help-gap - Space between heading and text (default --bk-space-1).
 * @cssprop --bk-popover-help-max-width - Maximum width of the panel (default --bk-popup-width-sm).
 * @cssprop --bk-popover-* - Panel tokens. See `<bk-popover>`.
 * @fires {Event} open - Fires after the panel opens. Does not bubble.
 * @fires {Event} close - Fires after the panel closes. Does not bubble.
 *
 * @tag bk-popover-help
 * @keyboard Enter, Space - On the button: open or close the help text.
 * @keyboard Escape - Close the help text. The focus stays on the button.
 * @a11y An icon button with a name (`label`) and a `<bk-popover>`. It opens on a click or a key, never on hover, so touch and keyboard users get the same text.
 */
export declare class BkPopoverHelp extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        heading: {};
        label: {};
        placement: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Short heading in the panel. It also names the panel. */
    heading: string | undefined;
    /** Accessible name of the button (default: i18n `moreInformation`). */
    label: string | undefined;
    /** Side and alignment of the panel, as on `<bk-popover>`. */
    placement: string;
    /** Height of the button: `sm` (default), `md`, `lg`. */
    size: "sm" | "md" | "lg";
    private readonly i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Opens the panel. */
    show(): void;
    /** Closes the panel. */
    hide(): void;
    private get inner();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-popover-help": BkPopoverHelp;
    }
}
//# sourceMappingURL=bk-popover-help.d.ts.map