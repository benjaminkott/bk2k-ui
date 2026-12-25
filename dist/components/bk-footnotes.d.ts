import { LitElement } from "lit";
import "./bk-footnotes-item.js";
import "#bk/i18n/parts/en/components/bk-footnotes.js";
import "#bk/i18n/parts/de/components/bk-footnotes.js";
import "#bk/i18n/parts/load/components/bk-footnotes.js";
/**
 * The list of the notes of a page or of a part of it: the sources and the remarks that the markers
 * (`<bk-footnote>`) in the text refer to. Put it at the end of the content, in a `bk-page-section` or in the footer
 * of the page, under a heading of the app ("Sources", "Notes").
 *
 * ```html
 * <p>Prices rose by 2.1 %<bk-footnote note="cpi"></bk-footnote> in a year.</p>
 * <bk-footnotes>
 *   <bk-footnotes-item id="cpi" href="https://example.com/cpi" date="2026-11">Statistics office, consumer price index.</bk-footnotes-item>
 * </bk-footnotes>
 * ```
 *
 * - Each list numbers its own notes from 1, in the order of their first marker on the page. A note without a marker
 *   gets a number after them. A second list (the notes of a table) starts again at 1.
 * - The list shows the notes in the order of their numbers. Write them in this order too: screen readers and the
 *   Tab key follow the order of the markup.
 * - The notes are smaller than the body text and muted.
 *
 * Content, no surface.
 *
 * @slot - The `<bk-footnotes-item>` elements.
 * @cssprop --bk-footnotes-fg - Colour of the text of the notes (default --bk-text-muted).
 * @cssprop --bk-footnotes-font-size - Text size of the notes (default --bk-type-small).
 * @cssprop --bk-footnotes-gap - Space between the number and the text (default --bk-space-2).
 * @cssprop --bk-footnotes-row-gap - Space between the notes (default --bk-space-1-5).
 *
 * @tag bk-footnotes
 * @a11y The list is a `list` with the name "Footnotes" (i18n `footnotes`; `label` sets another name). Each note is a `listitem`.
 */
export declare class BkFootnotes extends LitElement {
    static properties: {
        label: {};
    };
    /** Accessible name of the list (default: "Footnotes", i18n `footnotes`). */
    label: string | undefined;
    private i18n;
    private internals;
    constructor();
    connectedCallback(): void;
    protected willUpdate(): void;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-footnotes": BkFootnotes;
    }
}
//# sourceMappingURL=bk-footnotes.d.ts.map