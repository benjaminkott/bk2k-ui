import { LitElement, nothing, type PropertyValues } from "lit";
import "./bk-button.js";
import "./bk-carousel.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "#bk/i18n/parts/en/components/bk-carousel-controls.js";
import "#bk/i18n/parts/de/components/bk-carousel-controls.js";
import "#bk/i18n/parts/load/components/bk-carousel-controls.js";
/**
 * The previous and next buttons of a `<bk-carousel>`, in another place than the carousel: for example in the
 * `actions` of a `<bk-page-section>`, at the end of the heading row. `for` names the `id` of the carousel in the same
 * root (the document, or the shadow root of a component). While the controls refer to the carousel, the carousel hides
 * its own buttons and dots.
 *
 * ```html
 * <bk-page-section heading="Resources">
 *   <bk-carousel-controls slot="actions" for="resources"></bk-carousel-controls>
 *   <bk-carousel id="resources" label="Resources">…</bk-carousel>
 * </bk-page-section>
 * ```
 *
 * The buttons have the names of the buttons of the carousel ("Previous slide", "Next slide"). Each button refers to the
 * carousel with `aria-controls`. A button is disabled at its end (not with `loop`). When all slides are in view, or no
 * carousel has the `id`, the controls are hidden.
 *
 * i18n keys: `previousSlide`, `nextSlide`.
 *
 * @csspart previous - The previous button.
 * @csspart next - The next button.
 * @cssprop --bk-carousel-controls-spacing - Space between the buttons (default --bk-space-1).
 *
 * @tag bk-carousel-controls
 * @a11y Two buttons, "Previous slide" and "Next slide", with `aria-controls` that refers to the carousel. A button at its end is disabled.
 */
export declare class BkCarouselControls extends LitElement {
    static properties: {
        htmlFor: {
            attribute: string;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The `id` of the `<bk-carousel>` in the same root. */
    htmlFor: string | undefined;
    /** Size of the buttons. */
    size: "sm" | "md" | "lg";
    private readonly i18n;
    /** The state `linked`: the controls are connected to a carousel with more than one page. */
    private readonly internals;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Connects to the carousel with the `id`. A carousel that is later in the document connects the controls when it connects. */
    private link;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    render(): typeof nothing | import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-carousel-controls": BkCarouselControls;
    }
}
//# sourceMappingURL=bk-carousel-controls.d.ts.map