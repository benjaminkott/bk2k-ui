import { LitElement, nothing } from "lit";
import { type FootnoteMarker, type FootnoteRef } from "../internal/footnotes.js";
import "#bk/i18n/parts/en/components/bk-footnote.js";
import "#bk/i18n/parts/de/components/bk-footnote.js";
import "#bk/i18n/parts/load/components/bk-footnote.js";
/**
 * A footnote marker: a small raised number in a line of text that links to its note. The note is a
 * `<bk-footnotes-item>` with the same `id` in a `<bk-footnotes>` list, for example at the end of the page.
 *
 * ```html
 * <p>The plan costs up to 155 €<bk-footnote note="price"></bk-footnote> a month.</p>
 * <bk-footnotes>
 *   <bk-footnotes-item id="price" href="https://example.com/prices" date="2026-11">Statistics office, price index.</bk-footnotes-item>
 * </bk-footnotes>
 * ```
 *
 * - The number comes from the page: each list numbers its notes in the order of their first marker. Several
 *   markers can refer to one note. They then show the same number, and the note has a back link to each of them.
 * - The order is the order on the screen. A marker in a slot or in the shadow root of another element counts at
 *   its place there: in a value of a `bk-stat`, in a `bk-facts-item`, in a cell of a `bk-table`.
 * - A click on the marker moves the focus to the note and marks it (`:state(target)`). The page scrolls to it.
 * - A marker whose note is not on the page shows nothing. It shows its number when the note connects.
 * - The browser numbers the markers. The HTML of a server has the link without a number.
 *
 * Inline content: it is in a line of text, like a link. Its hit area is at least `--bk-target-min`.
 *
 * @csspart marker - The raised box around the link (`<sup>`).
 * @csspart link - The `<a>` with the number.
 * @cssprop --bk-footnote-fg - Colour of the number (default --bk-link).
 * @cssprop --bk-footnote-hover-fg - Colour of the number on hover (default --bk-link-hover).
 * @cssprop --bk-footnote-font-size - Size of the number (default 0.75em, three quarters of the text around it).
 * @cssprop --bk-footnote-font-weight - Weight of the number (default --bk-weight-medium).
 * @cssprop --bk-footnote-padding-inline - Space before and after the number (default --bk-space-0).
 * @cssprop --bk-footnote-radius - Corner radius of the focus ring and of the mark of a target (default --bk-radius-xs).
 * @cssprop --bk-footnote-target-bg - Mark of the marker when a back link of its note jumped to it (default --bk-accent-soft).
 * @cssprop --bk-footnote-scroll-margin - Space above the marker when a back link scrolls to it (default the header height plus --bk-space-4).
 *
 * @tag bk-footnote
 * @keyboard Enter - Moves the focus to the note.
 * @a11y The marker is a link with the name "Footnote {number}" (i18n `footnoteN`). The visible number is part of the name. Its note has a back link to it. A marker without a note is not in the accessibility tree.
 */
export declare class BkFootnote extends LitElement implements FootnoteMarker {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        note: {};
        ref: {
            state: boolean;
        };
    };
    /** The `id` of the `<bk-footnotes-item>` of the note. */
    note: string;
    /** The place of the marker: its number and its note. The registry sets it. */
    private ref;
    private i18n;
    private internals;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The number of the note, after the page numbered the markers; `undefined` without a note. */
    get number(): number | undefined;
    /** @internal */
    setFootnoteRef(ref: FootnoteRef | undefined): void;
    /** Moves the focus to the marker, scrolls to it and marks it. A back link of the note calls it. */
    reveal(): void;
    protected willUpdate(changed: Map<PropertyKey, unknown>): void;
    protected getUpdateComplete(): Promise<boolean>;
    static styles: import("lit").CSSResult[];
    private onClick;
    render(): typeof nothing | import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-footnote": BkFootnote;
    }
}
//# sourceMappingURL=bk-footnote.d.ts.map