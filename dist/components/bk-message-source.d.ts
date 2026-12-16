import { LitElement } from "lit";
import "#bk/i18n/parts/en/components/bk-message-source.js";
import "#bk/i18n/parts/de/components/bk-message-source.js";
import "#bk/i18n/parts/load/components/bk-message-source.js";
export type { NavigateDetail } from "../internal/link.js";
export { sourceHost } from "../internal/link.js";
/**
 * A source of an answer: a page, a file, a search result. It is a real link.
 *
 * ```html
 * <bk-message-source index="1" href="https://example.com/notes" heading="Release notes 2.4"></bk-message-source>
 * <bk-message-source variant="row" index="2" href="https://example.com/guide" heading="Migration guide">
 *   The old option names are gone. Use the new names.
 * </bk-message-source>
 * ```
 *
 * - `variant="chip"` (default): a small pill with the number and the host, for a row of sources
 *   under an answer. `variant="row"`: the number, the heading, the host and an excerpt (the
 *   content), for a list of sources or retrieved context.
 * - `index` is the number that the citation markers in the text (`<bk-message-citation>`) show.
 *   `host` defaults to the host of `href` ("example.com"). `heading` is the name of the source. The
 *   chip shows it as the tooltip text and uses it in its accessible name.
 * - The `start` slot accepts an icon or a site icon before the text.
 * - The element passes `target`, `rel` and `download` to the link.
 * - In a parent with `role="list"`, it is a list item. Put a list of sources under a heading
 *   ("Sources (3)"). A list of sources is not live.
 *
 * Content, no surface: the chip is a control box (like a chip). The row has no box of its own.
 *
 * @slot - An excerpt of the source (`row`).
 * @slot start - An icon before the text.
 * @csspart link - The `<a>`.
 * @csspart index - The number.
 * @csspart heading - The name of the source (`row`).
 * @csspart host - The host.
 * @csspart excerpt - The excerpt (`row`).
 * @cssprop --bk-message-source-bg - Background of the chip (default --bk-chip-neutral-bg, else --bk-surface-3).
 * @cssprop --bk-message-source-fg - Text colour of the chip and of the host (default --bk-text-muted).
 * @cssprop --bk-message-source-hover-bg - Background of the chip and the row on hover (default --bk-hover).
 * @cssprop --bk-message-source-radius - Corner radius of the chip (default --bk-chip-radius, else --bk-radius-chip, else --bk-radius-sm); of the row: --bk-radius-row, else --bk-radius-sm.
 * @cssprop --bk-message-source-height - Height of the chip (default --bk-target-min).
 * @cssprop --bk-message-source-padding-inline - Inline padding of the chip (default --bk-space-2) and of the row (default --bk-space-2).
 * @cssprop --bk-message-source-padding-block - Block padding of the row (default --bk-space-1-5).
 * @cssprop --bk-message-source-gap - Space between number, icon and text (default --bk-space-1-5).
 * @cssprop --bk-message-source-font-size - Text size of the chip (default --bk-text-xs).
 * @cssprop --bk-message-source-heading-fg - Colour of the heading of a row (default --bk-accent-text).
 * @cssprop --bk-message-source-excerpt-fg - Colour of the excerpt of a row (default --bk-text-muted).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. The event bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-message-source
 * @a11y The source is a link with the name "Source {index}: {name}" (i18n `sourceN`), or the name alone without `index`. Screen readers do not read the visible number and host. In a parent with `role="list"`, the source is a `listitem`.
 */
export declare class BkMessageSource extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        href: {};
        heading: {};
        host: {};
        index: {
            type: NumberConstructor;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        target: {};
        rel: {};
        download: {};
    };
    /** Address of the source. */
    href: string;
    /** Name of the source ("Release notes 2.4"). */
    heading: string;
    /** Host that shows for the source (default: the host of `href`). */
    host: string | undefined;
    /** Number of the source, as the citation markers show it. */
    index: number | undefined;
    /** `chip` (default): a small pill with number and host. `row`: number, heading, host and excerpt. */
    variant: "chip" | "row";
    /** `target` of the link. */
    target: string | undefined;
    /** `rel` of the link. */
    rel: string | undefined;
    /** `download` of the link. */
    download: string | undefined;
    private i18n;
    private slots;
    private internals;
    private links;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-source": BkMessageSource;
    }
}
//# sourceMappingURL=bk-message-source.d.ts.map