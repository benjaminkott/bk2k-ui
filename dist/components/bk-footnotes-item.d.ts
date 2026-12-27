import { LitElement } from "lit";
import { type FootnoteMarker, type FootnoteNote } from "../internal/footnotes.js";
import "./bk-icon.js";
import "../icons/set/arrow-up.js";
import "#bk/i18n/parts/en/components/bk-footnotes-item.js";
import "#bk/i18n/parts/de/components/bk-footnotes-item.js";
import "#bk/i18n/parts/load/components/bk-footnotes-item.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * One note in a `<bk-footnotes>` list: the source text, an optional link and an optional date. Its `id` is the
 * id that the markers (`<bk-footnote note="…">`) name.
 *
 * ```html
 * <bk-footnotes-item id="cpi" href="https://example.com/cpi" date="2026-11">Statistics office, consumer price index.</bk-footnotes-item>
 * ```
 *
 * - The number comes from the first marker of the note on the page. The list shows the notes in the order of their
 *   numbers.
 * - After the text, the note shows a back link to each marker. One marker: the arrow is the back link. Several
 *   markers: an arrow and then the letters a, b, …, and each letter is a back link. A back link moves the focus to its marker.
 * - `href` adds a link to the source. Its text is the host of the address ("example.com"). Write a link with
 *   another text in the content.
 * - `date` is the date of the data, as `YYYY`, `YYYY-MM` or `YYYY-MM-DD`. The note shows "As of {date}" (i18n
 *   `footnoteAsOf`), formatted in the language of the page.
 * - A marker that jumps to the note marks it (`:state(target)`), as `:target` does for a fragment.
 *
 * @slot - The text of the note.
 * @csspart number - The number.
 * @csspart body - The text, the link, the date and the back links. It receives the focus from a marker.
 * @csspart source - The link to the source.
 * @csspart date - The date.
 * @csspart back - Each back link.
 * @cssprop --bk-footnotes-item-number-fg - Colour of the number (default --bk-text-muted).
 * @cssprop --bk-footnotes-item-link-fg - Colour of the source link and of the back links (default --bk-link).
 * @cssprop --bk-footnotes-item-link-hover-fg - Colour of the source link and of the back links on hover (default --bk-link-hover).
 * @cssprop --bk-footnotes-item-target-bg - Mark of the note when a marker jumped to it (default --bk-accent-soft).
 * @cssprop --bk-footnotes-item-radius - Corner radius of the mark and of the focus ring (default --bk-radius-xs).
 * @cssprop --bk-footnotes-item-separator-gap - Space around the dot between the text, the link and the date (default --bk-space-1).
 * @cssprop --bk-footnotes-item-scroll-margin - Space above the note when a marker scrolls to it (default the header height plus --bk-space-4).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the source link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. The event bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-footnotes-item
 * @keyboard Enter - On a back link: moves the focus to the marker.
 * @a11y The note is a `listitem`. A marker moves the focus to it (the body has `tabindex="-1"`). Each back link has the name "Go back to reference {number}" (i18n `footnoteBack`), with the letter of the marker when the note has several markers ("1a").
 */
export declare class BkFootnotesItem extends LitElement implements FootnoteNote {
    static properties: {
        href: {};
        target: {};
        rel: {};
        date: {};
        number: {
            state: boolean;
        };
        markers: {
            state: boolean;
        };
    };
    /** Address of the source. */
    href: string | undefined;
    /** `target` of the source link. */
    target: string | undefined;
    /** `rel` of the source link. */
    rel: string | undefined;
    /** Date of the data: `YYYY`, `YYYY-MM` or `YYYY-MM-DD`. */
    date: string | undefined;
    /** The number of the note, after the page numbered the notes. The registry sets it. */
    number: number | undefined;
    /** The markers of the note, in the order of the page. */
    private markers;
    private i18n;
    private links;
    private internals;
    /** The `id` is the name of the note: a new id numbers the page again. */
    private ids;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** @internal */
    setFootnoteState(number: number | undefined, markers: FootnoteMarker[]): void;
    /** Moves the focus to the note, scrolls to it and marks it. A marker calls it. */
    reveal(): void;
    protected updated(): void;
    protected getUpdateComplete(): Promise<boolean>;
    static styles: import("lit").CSSResult[];
    private onBack;
    private renderBacks;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-footnotes-item": BkFootnotesItem;
    }
}
//# sourceMappingURL=bk-footnotes-item.d.ts.map