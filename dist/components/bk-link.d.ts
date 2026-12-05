import { LitElement } from "lit";
import { type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * A text link: a real `<a>` in the text's size, for a link at the end of a row ("Open in the editor")
 * or inside running text ("See all usage").
 *
 * ```html
 * <bk-item>Source<bk-link slot="end" href="https://example.com/editor" target="_blank">Open in the editor</bk-link></bk-item>
 * <bk-text variant="small" muted>412 requests at API prices. <bk-link variant="inline" href="#/usage">See all usage</bk-link></bk-text>
 * ```
 *
 * - `variant="standalone"` (default): in the accent text colour with a faint underline that is
 *   full on hover. For a link that stands on its own, at the end of a row or under a block. The
 *   underline marks it as a link also where the accent has no hue.
 * - `variant="inline"`: in the colour of the text around it, always underlined. For a link inside
 *   a sentence, where the underline marks it.
 * - `variant="quiet"`: in the muted text colour without an underline; hover gives it the text
 *   colour and the underline. For a list of links whose place marks them as links (the link
 *   columns of a footer, a sitemap). Each link is at least `--bk-space-6` tall, and its hit area is at least `--bk-target-min`. Do not use it
 *   inside a sentence.
 * - `variant="title"`: the text of a heading is the link (a teaser, an entry of a list of articles).
 *   It takes the colour, the size and the weight of the heading, wraps like it and shows the
 *   underline on hover. Put it in the heading: `<bk-text variant="h3" level="3"><bk-link variant="title">`.
 *
 * It takes the font size of the text around it and does not wrap inside (a `title` link wraps). With `target="_blank"` it
 * sets `rel="noopener noreferrer"` unless `rel` is set. Keyboard focus shows the focus ring.
 *
 * @slot - The link text.
 * @csspart link - The `<a>`.
 * @cssprop --bk-link-fg - Colour of a standalone link (default --bk-accent-text).
 * @cssprop --bk-link-hover-fg - Colour of a standalone link on hover (default --bk-link-fg).
 * @cssprop --bk-link-inline-fg - Colour of an inline link (default the colour of the text around it).
 * @cssprop --bk-link-quiet-fg - Colour of a quiet link (default --bk-text-muted).
 * @cssprop --bk-link-quiet-hover-fg - Colour of a quiet link on hover (default --bk-text).
 * @cssprop --bk-link-title-fg - Colour of a title link (default the colour of the heading).
 * @cssprop --bk-link-title-hover-fg - Colour of a title link on hover (default the colour of the heading).
 * @cssprop --bk-link-underline - Underline colour of a standalone link at rest (default the link colour at 35 %).
 * @cssprop --bk-link-underline-offset - Space between the text and its underline (default 0.15em).
 * @cssprop --bk-link-radius - Corner radius of the focus ring (default --bk-radius-sm).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. Bubbles, composed; cancelable: `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-link
 * @a11y A native `<a>`: it keeps the keyboard and the context menu of a link. A link that opens a popup takes `aria-haspopup`, `aria-expanded` and `aria-controls` through `setTriggerAria()`.
 */
export declare class BkLink extends LitElement implements AriaForwarding {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        href: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        target: {};
        rel: {};
        download: {};
    };
    /** Where the link goes. */
    href: string | undefined;
    /**
     * `standalone` (default): accent colour, faint underline, full on hover. `inline`: the text's colour, underlined.
     * `quiet`: muted, no underline at rest. `title`: the text of a heading, underline on hover.
     */
    variant: "standalone" | "inline" | "quiet" | "title";
    /** Link target, passed to the inner `<a>` when `href` is set. */
    target: string | undefined;
    /** Link `rel`, passed to the inner `<a>` when `href` is set. */
    rel: string | undefined;
    /** File name for a download, passed to the inner `<a>` when `href` is set. */
    download: string | undefined;
    private forwarded;
    private links;
    constructor();
    /** Trigger ARIA of a popover or tooltip goes on the inner `<a>` (see setTriggerAria). */
    forwardAria(aria: TriggerAria): void;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-link": BkLink;
    }
}
//# sourceMappingURL=bk-link.d.ts.map