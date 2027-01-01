import { nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-nav-toc.js";
import "#bk/i18n/parts/de/components/bk-nav-toc.js";
/**
 * A table of contents for a long page ("On this page"): links to the headings of a container, with the
 * entry of the section in view marked. Role: content without a surface.
 *
 * ```html
 * <bk-nav-toc for="article" selector="h2, h3"></bk-nav-toc>
 * <article id="article"><h2 id="setup">Setup</h2>…</article>
 * ```
 *
 * - **Entries.** One link for each heading that matches `selector` (default `h2, h3`) inside the container named
 *   by `for` (an id; default: the nearest `<main>`, else the document). The component skips headings without an `id`. The
 *   level sets the indent. The component builds the list again when the content changes (headings added, removed or renamed).
 *   The component also lists the headings of a `bk-prose` (in its shadow root; `bk-prose` sets an id on each heading),
 *   including when the container is the `bk-prose` itself.
 * - **Scrollspy.** An `IntersectionObserver` reports when a heading crosses the line, and the position of the headings selects the entry.
 *   That entry has `aria-current="location"`. There is no scroll listener. The entry of the last heading above the line at a third of the viewport stays marked.
 *   At the top of the page, the first entry is marked.
 * - **Click.** A click scrolls to the heading (smooth only without reduced motion). It writes the address hash (`history`: `push` by default,
 *   `replace`, or `none` to leave the address alone, for an app with hash routing). It moves
 *   focus to the heading, so the keyboard and a screen reader continue there. A modified click (new tab) uses the
 *   native link behaviour. Inside `<bk-shell-app>`, the heading stops below the sticky header.
 *
 * `orientation="horizontal"` makes it a row for a page without a sidebar, below the title of the page. The name is at the
 * start, and the links wrap to more lines. On a narrow page the name is above the links. The current link has an
 * underline. The row shows no levels: list one level with `selector="h2"`.
 *
 * i18n key: `tableOfContents` (the name of the list; `label` overrides it).
 *
 * @csspart nav - The `<nav>` element.
 * @csspart title - The visible name above the list.
 * @csspart list - The list.
 * @csspart link - A link.
 * @cssprop --bk-nav-toc-gap - Space between the entries (default --bk-row-spacing).
 * @cssprop --bk-nav-toc-indent - Indent for each level (default --bk-space-3).
 * @cssprop --bk-nav-toc-padding - Inline padding of a link (default --bk-nav-item-padding, else --bk-row-pad-inline).
 * @cssprop --bk-nav-toc-radius - Corner radius of a link (default --bk-nav-item-radius, else --bk-row-radius).
 * @cssprop --bk-nav-toc-font-size - Link text size (default --bk-nav-item-font-size, else --bk-text-sm).
 * @cssprop --bk-nav-toc-fg - Link colour (default --bk-nav-item-fg, else --bk-text-muted).
 * @cssprop --bk-nav-toc-hover-fg - Link colour on hover (default --bk-nav-item-hover-fg, else --bk-text).
 * @cssprop --bk-nav-toc-hover-bg - Link background on hover (default --bk-nav-item-hover-bg, else --bk-hover).
 * @cssprop --bk-nav-toc-pressed-bg - Link background while pressed (default --bk-nav-item-pressed-bg, else --bk-pressed).
 * @cssprop --bk-nav-toc-current-fg - Colour of the current link (default --bk-nav-item-current-fg, else --bk-current-fg).
 * @cssprop --bk-nav-toc-current-bg - Background of the current link (default --bk-nav-item-current-bg, else --bk-current-bg).
 * @cssprop --bk-nav-toc-horizontal-indicator - Underline colour of the current link in a row (default --bk-nav-horizontal-indicator, else --bk-accent-solid).
 * @cssprop --bk-nav-toc-title-fg - Colour of the name above the list (default --bk-nav-group-label-color, else --bk-text-muted).
 * @cssprop --bk-nav-toc-title-size - Size of that name (default --bk-nav-group-label-font-size, else --bk-text-xs).
 *
 * @a11y A `<nav>` landmark with a list of links. The link of the section in view has `aria-current="location"`.
 * @tag bk-nav-toc
 */
export declare class BkNavToc extends BkElement {
    static properties: {
        label: {};
        for: {
            attribute: string;
        };
        selector: {};
        history: {};
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        entries: {
            state: boolean;
        };
        current: {
            state: boolean;
        };
    };
    /** The name of the list, shown above it (default: i18n `tableOfContents`). */
    label: string | undefined;
    /** Id of the container whose headings are listed (default: the nearest `<main>`, else the document). */
    for: string | undefined;
    /** CSS selector of the headings (default `h2, h3`). */
    selector: string;
    /** What a click does to the address: `push` writes the hash as a new entry (default), `replace` writes it without a new entry, `none` leaves the address alone (for an app with hash routing). */
    history: "push" | "replace" | "none";
    /** `vertical` (default, a list beside the text) or `horizontal` (a row below the title of the page). */
    orientation: "vertical" | "horizontal";
    private entries;
    /** Id of the entry in view. */
    private current;
    private i18n;
    private readonly key;
    private spy?;
    private mutations?;
    private frame;
    /** The `bk-prose` elements that the list waits for (see awaitProse). */
    private pending;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The element whose headings are listed. */
    private get container();
    protected willUpdate(changed: PropertyValues<this>): void;
    /** Builds the list now and whenever the container changes. */
    private watch;
    /** Builds the list again in the next frame. */
    private rebuild;
    /**
     * A `bk-prose` that is not defined yet has no shadow root. The page can load it after this element
     * (the loader of the standalone build loads both at once). The list builds again after its first render.
     */
    private awaitProse;
    private observe;
    /**
     * The headings in `root`, in order. A `bk-prose` shows its text in its shadow root. Its headings
     * come from there, and the component skips the children that the `bk-prose` copies from.
     */
    private headings;
    private build;
    /** The scroll position marks the entry; an observer reports when a heading crosses the line, so there is no scroll listener. */
    private observeHeadings;
    /** The last heading at or above the line at a third of the viewport; before the first heading, the first entry. */
    private place;
    private pick;
    private onClick;
    render(): typeof nothing | import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-nav-toc": BkNavToc;
    }
}
//# sourceMappingURL=bk-nav-toc.d.ts.map