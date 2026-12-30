import { LitElement, type PropertyValues } from "lit";
import "./bk-button.js";
import "../icons/set/arrow-up.js";
import "#bk/i18n/parts/en/components/bk-button-top.js";
import "#bk/i18n/parts/de/components/bk-button-top.js";
import "#bk/i18n/parts/load/components/bk-button-top.js";
/**
 * A button that scrolls a long page or list back to the top. It floats at the end edge
 * and shows after the user scrolls past `--bk-button-top-threshold` (default 600px).
 *
 * ```html
 * <bk-button-top></bk-button-top>
 * <bk-button-top for="log"></bk-button-top>
 * ```
 *
 * It scrolls the document, or the element with the id in `for`. The scroll listener is passive and reads
 * the offset once for each frame. A click scrolls to the top (at once when the user prefers reduced
 * motion). It then moves focus to the first focusable element of the page or list, so focus does not stay on a button
 * that hides. The button stays outside the safe area and the on-screen keyboard. In `<bk-shell-app>`, it also stays
 * outside the status bar and the bottom navigation (it reads the `scroll-padding-bottom` that the shell sets on the document).
 *
 * The button is hidden while it does not show: it is not focusable and screen readers do not read it.
 *
 * i18n key: `backToTop`; `label` overrides it.
 *
 * @csspart button - The inner `<bk-button>`.
 * @cssprop --bk-button-top-threshold - Scroll distance after which the button shows (default 600px). The button reads it when it connects.
 * @cssprop --bk-button-top-offset - Distance from the end and bottom edge (default --bk-space-4).
 * @cssprop --bk-button-top-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-button-top-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-button-* - Button tokens, see `<bk-button>`.
 *
 * @tag bk-button-top
 * @a11y A `<bk-button>` with a name (`label`, else "Back to top"). While it does not show, it is not focusable and is hidden from assistive technology. After the scroll, the focus moves to the first focusable element of the page or the list.
 */
export declare class BkButtonTop extends LitElement {
    static properties: {
        htmlFor: {
            attribute: string;
        };
        label: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        shown: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Id of the scroll container (default: the document). */
    htmlFor: string | undefined;
    /** Accessible name (default: i18n `backToTop`). */
    label: string | undefined;
    /** Visual weight as on `<bk-button>`. */
    variant: "solid" | "soft" | "outline" | "ghost" | "quiet";
    /** Height: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Read-only: whether the button shows now. */
    shown: boolean;
    private readonly i18n;
    private target;
    private source;
    constructor();
    static styles: import("lit").CSSResult[];
    /** `--bk-button-top-threshold` in px, read when the button connects (a scroll reads no style). */
    private threshold;
    private thresholdRead;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    /** The scroll container: the element of `for`, else the document. */
    private resolve;
    private listen;
    private unlisten;
    private onScroll;
    /** One read of the scroll offset in a frame, together with the other elements that read the layout. */
    private layout;
    /** Scrolls to the top and moves focus to the start of the page or list. */
    toTop(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-button-top": BkButtonTop;
    }
}
//# sourceMappingURL=bk-button-top.d.ts.map