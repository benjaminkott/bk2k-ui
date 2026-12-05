import { LitElement } from "lit";
/**
 * A row with a start and an end: its content sits at the start, anything in the `end` slot at the
 * end, and both wrap onto the next line when there is no room.
 *
 * For section headers (title left, actions right), toolbars and split action rows. Container regions
 * (`header`, `actions`, `footer`) already lay out their content; use a bar where there is no such
 * region, or inside a footer that needs something at its start.
 *
 * ```html
 * <bk-bar>
 *   <h2>Projects</h2>
 *   <bk-button slot="end" variant="solid" tone="accent">New project</bk-button>
 * </bk-bar>
 * ```
 *
 * **Priority.** Nothing in a bar has to wrap while something else can give way. Elements in the
 * bar with `data-bar-priority` give way before the end wraps under the start: the bar sets
 * `hidden` on them, the lowest number first (no value counts as 1; among equals the last one
 * first), and removes it again when there is room. The attribute works at any depth (the label of
 * a chip, the words beside an icon). Make what gives way reachable another way, for example in a menu.
 * An element whose CSS sets a `display` needs `[hidden] { display: none }` beside it, or `hidden`
 * does not hide it.
 * An element that the app hid itself stays hidden. The start gives way to its minimum first
 * (--bk-bar-start-min), so a title that ends with an ellipsis keeps that much room.
 *
 * Text that must stay whole while anything can give way gets `data-bar-uncut`: as long as it
 * has to end in an ellipsis (its content is wider than its box), the priority items give way as
 * if the bar wrapped. A name in a row whose path can be cut, for example.
 *
 * ```html
 * <bk-bar>
 *   <h2>Document</h2>
 *   <bk-button variant="ghost" slot="end" data-bar-priority icon="history" label="History"></bk-button>
 *   <bk-menu slot="end">…</bk-menu>
 * </bk-bar>
 * ```
 *
 * @slot - Start content.
 * @slot end - Trailing content, pushed to the end.
 * @csspart start - Wrapper of the start content.
 * @csspart end - Wrapper of the trailing content.
 * @cssprop --bk-bar-gap - Gap between items and between start and end (default --bk-space-cluster).
 * @cssprop --bk-bar-start-min - Narrowest the start gets before the end wraps below it (default --bk-measure-min).
 *
 * @tag bk-bar
 */
export declare class BkBar extends LitElement {
    private slots;
    /** Elements that gave way (the bar set `hidden` on them). */
    private gaveWay;
    private sizes;
    /** A font that arrives later changes how wide the text is, not the bar: it fits again. */
    private onFonts;
    connectedCallback(): void;
    protected firstUpdated(): void;
    disconnectedCallback(): void;
    /** `data-bar-priority` elements of this bar (not of a bar inside it), in the order they give way. */
    private get priorityItems();
    /**
     * Whether the content runs onto a second line: an item starts below the bottom of the shortest
     * item (the items of one line share their centre). Absolutely positioned items do not count.
     * Layout read: only on resize and slot changes.
     */
    private wrapped;
    /** Whether text marked `data-bar-uncut` is cut short now (its content is wider than its box). */
    private cut;
    /** Each fit starts with all items shown, so an item comes back as soon as there is room. */
    private fit;
    static styles: import("lit").CSSResult;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-bar": BkBar;
    }
}
//# sourceMappingURL=bk-bar.d.ts.map