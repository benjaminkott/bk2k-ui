import { LitElement, type PropertyValues } from "lit";
/**
 * A page shown small: an `<iframe>` that lays the page out at a fixed width (`viewport`) and is
 * scaled to the room it has. The page looks as on a screen of that width, however small the box is.
 *
 * ```html
 * <bk-card href="/projects/site">
 *   <bk-preview slot="media" src="https://view.example.com/site/" label="Home page of the site"></bk-preview>
 * </bk-card>
 * <bk-preview src="https://view.example.com/site/" viewport="390" interactive label="The site on a phone"></bk-preview>
 * ```
 *
 * - Without `interactive` it is a picture of the page: it fills its box, takes no pointer and no
 *   focus, has no scroll bar, and loads when it comes near the screen. With `label` it is an image
 *   with that name, without one it is decorative.
 * - With `interactive` it is a stage: the page can be used and scrolled. It is as wide as
 *   `viewport` and gets smaller only when the box is narrower; in a wider box it stands in the
 *   middle. `label` is the title of the frame.
 * - `src` is the address of the page, `srcdoc` its markup (a page the app made itself). `poster`
 *   is a picture that shows until the page is there. Without `src` and `srcdoc` only the picture
 *   shows: a screenshot costs less than a live page in a long list.
 * - The box needs a height: it has the ratio `--bk-preview-ratio` (16 / 10) by default. For a
 *   stage that fills its place, give the element a `block-size` and set the ratio to `auto`.
 * - `sandbox` and `referrerpolicy` go to the frame as they are. The element shows a page of
 *   another origin as the browser does: what the page may do is the frame's business.
 *
 * Content, no surface: it draws no border, no shadow and no device around the page. Put it in the
 * `media` slot of a `<bk-card>` or in a `<bk-surface>`.
 *
 * @csspart frame - The `<iframe>`.
 * @csspart poster - The picture of `poster`.
 * @cssprop --bk-preview-ratio - Width to height of the box (default 16 / 10; `auto`: the element's own `block-size`).
 * @cssprop --bk-preview-bg - Background behind the page and while it loads (default --bk-layer-sunken-bg).
 * @fires load - The page in the frame is there. Does not bubble, like the `load` of an `<iframe>`.
 *
 * @tag bk-preview
 */
export declare class BkPreview extends LitElement {
    static properties: {
        src: {};
        srcdoc: {};
        viewport: {
            type: NumberConstructor;
        };
        interactive: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        poster: {};
        sandbox: {};
        referrerpolicy: {};
        loaded: {
            state: boolean;
        };
    };
    /** Address of the page. */
    src: string | undefined;
    /** Markup of the page, instead of `src`. */
    srcdoc: string | undefined;
    /** The width in px that the page is laid out at (default 1280). */
    viewport: number;
    /** A stage: the page can be used and scrolled, and is never larger than `viewport`. */
    interactive: boolean;
    /** Accessible name: of the picture, or the title of the frame with `interactive`. */
    label: string;
    /** Address of a picture that shows until the page is there. Without `src` and `srcdoc` only the picture shows. */
    poster: string | undefined;
    /** The `sandbox` of the frame, as on an `<iframe>`. */
    sandbox: string | undefined;
    /** The `referrerpolicy` of the frame, as on an `<iframe>`. */
    referrerpolicy: string | undefined;
    private loaded;
    private internals;
    private sizer;
    private box;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues<this>): void;
    /** Scales the page to the box: a picture fills the box, a stage is never larger than the viewport. */
    private fit;
    private onLoad;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-preview": BkPreview;
    }
}
//# sourceMappingURL=bk-preview.d.ts.map