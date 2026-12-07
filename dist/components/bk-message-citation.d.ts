import { LitElement } from "lit";
import "./bk-tooltip.js";
import "#bk/i18n/parts/en/components/bk-message-citation.js";
import "#bk/i18n/parts/de/components/bk-message-citation.js";
import "#bk/i18n/parts/load/components/bk-message-citation.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * A citation marker in the text of an answer: a small number that links to its source. It shows
 * the source on hover and on keyboard focus.
 *
 * ```html
 * <p>Pagination gives way in steps<bk-message-citation index="1" href="https://example.com/notes" heading="Release notes 2.4"></bk-message-citation>.</p>
 * ```
 *
 * - The marker is a link named "Source 1: Release notes 2.4" (i18n `sourceN`). Enter follows the link.
 * - Hover or focus shows the heading and the host of the source in a tooltip. Esc closes the tooltip, and the
 *   pointer can move onto it (WCAG 1.4.13). The preview is text only: the link is the action.
 * - Without `href`, the marker is a plain number with the same name, for a source that has no address.
 * - `<bk-prose>` turns a link with `data-citation="1"` into a marker. It uses the `href` of the link and its `title` as
 *   the heading.
 * - List the sources under the answer with `<bk-message-source>` and the same `index`.
 *
 * Inline content: it is in a line of text, like a link. Inline links have no minimum target
 * size (WCAG 2.5.8, inline exception).
 *
 * @csspart marker - The `<a>` (or `<span>` without `href`).
 * @cssprop --bk-message-citation-bg - Background of the marker (default --bk-accent-soft).
 * @cssprop --bk-message-citation-fg - Text colour of the marker (default --bk-accent-text).
 * @cssprop --bk-message-citation-hover-bg - Background of the marker on hover (default --bk-accent-soft mixed with --bk-hover).
 * @cssprop --bk-message-citation-size - Height and minimum width of the marker (default 1.4em of the text).
 * @cssprop --bk-message-citation-font-size - Text size of the number (default --bk-text-2xs).
 * @cssprop --bk-message-citation-radius - Corner radius of the marker (default --bk-radius-full).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. The event bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-message-citation
 * @a11y With `href`, the marker is a link. Otherwise it is an `img`. Both have the name "Source {index}: {name}" (i18n `sourceN`). The tooltip of a link shows the heading and the host.
 */
export declare class BkMessageCitation extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        index: {
            type: NumberConstructor;
        };
        href: {};
        heading: {};
        host: {};
        target: {};
        rel: {};
    };
    /** The number of the source. */
    index: number;
    /** Address of the source. */
    href: string;
    /** Name of the source. It is in the accessible name and in the preview. */
    heading: string;
    /** Host that shows in the preview (default: the host of `href`). */
    host: string | undefined;
    /** `target` of the link. */
    target: string | undefined;
    /** `rel` of the link. */
    rel: string | undefined;
    private i18n;
    private links;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-citation": BkMessageCitation;
    }
}
//# sourceMappingURL=bk-message-citation.d.ts.map