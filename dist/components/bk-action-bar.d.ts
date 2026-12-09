import { LitElement, nothing, type PropertyValues } from "lit";
import "./bk-button.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-action-bar.js";
import "#bk/i18n/parts/de/components/bk-action-bar.js";
import "#bk/i18n/parts/load/components/bk-action-bar.js";
/**
 * The bar of actions for a selection: "3 selected", the actions that apply to them, and a button
 * that clears the selection. It shows while `count` is above 0 and hides (with a short fade) at 0.
 *
 * ```html
 * <bk-action-bar count="3">
 *   <bk-button size="sm" icon="download">Download</bk-button>
 *   <bk-button size="sm" tone="danger" icon="delete">Delete</bk-button>
 * </bk-action-bar>
 * ```
 *
 * Role: content with a floating surface, like `<bk-toolbar variant="floating">`. It floats over a
 * collection (a table, a list) and has no container. It draws its own small surface on the
 * overlay layer (--bk-layer-overlay-*). Place it with the layout of the app (a positioned stage, a
 * sticky footer). The bar does not position itself. The app manages the selection: it sets `count`
 * and listens for `close`.
 *
 * - The clear button fires `close` (a lifecycle event: no bubbling). The app clears its selection and
 *   sets `count` to 0. The bar does not change `count` itself.
 * - The text "{count} selected" comes from i18n `selectedCount`, with the count formatted by `Intl` in the
 *   element's language. The text is not a live region: `<bk-table selection>` announces the change.
 * - The bar uses a short transition to enter and exit. Reduced motion turns it off (--bk-duration-fast is 0 then).
 *
 * i18n keys: `selectedCount`, `clearSelection` (name of the clear button), `selectionActions` (name of the group).
 *
 * @slot - The actions: `<bk-button>`s (use `size="sm"`, `variant="ghost"` or the default).
 * @csspart base - The surface.
 * @csspart count - The text "{count} selected".
 * @csspart clear - The clear button.
 * @cssprop --bk-action-bar-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-action-bar-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-action-bar-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-action-bar-radius - Corner radius (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-action-bar-padding - Inner padding (default --bk-space-1-5).
 * @cssprop --bk-action-bar-gap - Space between count, actions and clear button (default --bk-space-2).
 * @cssprop --bk-action-bar-fg - Text colour of the count (default --bk-text).
 * @cssprop --bk-action-bar-font-size - Font size of the count (default --bk-type-small).
 * @cssprop --bk-action-bar-backdrop - Backdrop filter, for example var(--bk-glass) with a translucent --bk-action-bar-bg (default none).
 * @cssprop --bk-action-bar-offset - Distance the bar travels while it enters and exits (default --bk-space-2).
 * @fires {Event} close - The user presses the clear button. Does not bubble. The app clears its selection and sets `count` to 0.
 *
 * @tag bk-action-bar
 * @a11y A `group` with a name (`label`, else the text of the library). It shows the number of selected items as text. The clear button is an icon button with a name.
 */
export declare class BkActionBar extends LitElement {
    static properties: {
        count: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        clearLabel: {
            attribute: string;
        };
        label: {};
    };
    /** Number of selected items. The bar shows while it is above 0. */
    count: number;
    /** Name of the clear button (default i18n `clearSelection`). */
    clearLabel: string | undefined;
    /** Name of the group of actions (default i18n `selectionActions`). */
    label: string | undefined;
    private i18n;
    private internals;
    /** The last count above 0. The bar shows this text while it fades out. */
    private last;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    private clear;
    render(): typeof nothing | import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-action-bar": BkActionBar;
    }
}
//# sourceMappingURL=bk-action-bar.d.ts.map