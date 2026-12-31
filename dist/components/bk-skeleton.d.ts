import { BkElement } from "../internal/element.js";
/**
 * A placeholder in the shape of content that is still loading: lines of text, a block (an image,
 * a chart, a field) or a circle (an avatar). A soft shimmer runs over it; with reduced motion it
 * is static.
 *
 * ```html
 * <section aria-busy="true">
 *   <span role="status" class="sr-only">Loading projects…</span>
 *   <bk-skeleton variant="circle"></bk-skeleton>
 *   <bk-skeleton lines="3"></bk-skeleton>
 * </section>
 * ```
 *
 * - `variant="text"` (default) draws `lines` lines (default 1) at the line height of the text
 *   around it; with more than one line, the last one is shorter. `size` sets the text size
 *   (`sm`, `md`, `lg`); without it the lines follow the inherited font size.
 * - `variant="block"` fills the width; `size` sets the height: `sm` a control, `md` (default) a
 *   thumbnail or chart, `lg` a media area.
 * - `variant="circle"` is as big as a `<bk-avatar>` of the same `size` (default `md`).
 *
 * A skeleton that the app removes before `--bk-loading-delay` (200ms) never shows. It keeps its room but is
 * invisible until then, so a fast answer does not flash. Set the token to 0 to show it at once.
 *
 * Width and height come from `--bk-skeleton-width` and `--bk-skeleton-height`. A block can also
 * keep the aspect ratio of the media that it represents (`--bk-skeleton-aspect-ratio`).
 *
 * Accessibility: a skeleton is decorative and hidden from assistive technology. The region that loads
 * must say so: set `aria-busy="true"` on it while it loads, and put one status text in it (a visually
 * hidden `role="status"` element with "Loading…", or a `<bk-spinner label>`). Remove `aria-busy`
 * and the status when the content loads. Never announce each skeleton.
 *
 * @csspart line - One line (`text`), or the shape (`block`, `circle`).
 * @cssprop --bk-skeleton-bg - Colour of the shape (default --bk-track).
 * @cssprop --bk-skeleton-shine - Colour of the moving highlight (default --bk-hover).
 * @cssprop --bk-skeleton-radius - Corner radius of lines and blocks (default --bk-radius-xs for lines, --bk-radius-md for blocks).
 * @cssprop --bk-skeleton-width - Width (default 100%; for `circle` its size).
 * @cssprop --bk-skeleton-height - Height of a block, or the diameter of a circle (default from `size`).
 * @cssprop --bk-skeleton-aspect-ratio - Aspect ratio of a block, for example `16 / 9`; set --bk-skeleton-height to `auto` with it (default auto).
 * @cssprop --bk-skeleton-line-height - Height of one text line with its gap (default --bk-line-height-body: one line of body text in whole pixels).
 * @cssprop --bk-skeleton-line-thickness - Height of the bar in a text line (default 0.7em).
 * @cssprop --bk-skeleton-last-line-width - Width of the last of several lines (default 60%).
 * @cssprop --bk-skeleton-duration - One pass of the shimmer (default 1.6s, scaled by --bk-motion).
 *
 * @tag bk-skeleton
 * @a11y Hidden from assistive technology. Mark the region that loads with `aria-busy="true"` and say the state in a `status`.
 */
export declare class BkSkeleton extends BkElement {
    static properties: {
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        lines: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
        };
    };
    /** Shape: `text` (default), `block` or `circle`. */
    variant: "text" | "block" | "circle";
    /** Number of text lines (`text` only, default 1). */
    lines: number;
    /** `sm`, `md`, `lg`: text size (`text`), height (`block`) or diameter (`circle`). */
    size: "sm" | "md" | "lg" | undefined;
    private readonly internals;
    private loader;
    constructor();
    protected willUpdate(): void;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-skeleton": BkSkeleton;
    }
}
//# sourceMappingURL=bk-skeleton.d.ts.map