import { LitElement } from "lit";
/**
 * A row with a start and an end. Its content is at the start, anything in the `end` slot is at the end, and both wrap onto the next line when there is no room.
 *
 * Use it for section headers (title at the start, actions at the end), toolbars and split action rows. Container regions
 * (`header`, `actions`, `footer`) already lay out their content. Use a bar where there is no such region, or inside a footer that needs something at its start.
 *
 * ```html
 * <bk-bar>
 *   <h2>Projects</h2>
 *   <bk-button slot="end" variant="solid" tone="accent">New project</bk-button>
 * </bk-bar>
 * ```
 *
 * **Start.** Content of `slot="start"` stands at the start and keeps its own width. The default content then fills the space between `start` and `end`.
 * Use it for a row such as previous button, field, next button.
 *
 * ```html
 * <bk-bar>
 *   <bk-button slot="start" icon="chevron-left" label="Previous"></bk-button>
 *   <bk-input-number label="Time"></bk-input-number>
 *   <bk-button slot="end" icon="chevron-right" label="Next"></bk-button>
 * </bk-bar>
 * ```
 *
 * **Priority.** Nothing in a bar has to wrap while another element can hide. Elements in the bar with `data-bar-priority` hide before the end wraps under the start:
 * the bar sets `hidden` on them, the lowest number first (no value counts as 1; among equals the last one first), and removes it again when there is room.
 * The attribute works at any depth (the label of a chip, the words beside an icon). Make the hidden element reachable another way, for example in a menu.
 * An element whose CSS sets a `display` needs `[hidden] { display: none }` beside it, or `hidden` does not hide it.
 * An element that the app hid itself stays hidden. The start shrinks to its minimum first (--bk-bar-start-min), so a title that ends with an ellipsis keeps that much room.
 *
 * Text that must stay whole gets `data-bar-uncut`. While it must end in an ellipsis (its content is wider than its box), the priority items hide as if the bar wrapped.
 * An example is a name in a row whose path can be cut.
 * Content and priority changes are fitted again even when the bar keeps its size. Items hidden by
 * the app stay hidden; the bar only restores items that it hid itself.
 *
 * ```html
 * <bk-bar>
 *   <h2>Document</h2>
 *   <bk-button variant="ghost" slot="end" data-bar-priority icon="history" label="History"></bk-button>
 *   <bk-menu slot="end">…</bk-menu>
 * </bk-bar>
 * ```
 *
 * @slot - Start content. With a `start` slot, it fills the space between `start` and `end`.
 * @slot start - Leading content that keeps its own width, before the default content.
 * @slot end - Trailing content, at the end.
 * @csspart start - Wrapper of the start content.
 * @csspart start-slot - Wrapper of the content of the `start` slot.
 * @csspart end - Wrapper of the trailing content.
 * @cssprop --bk-bar-gap - Gap between items and between start and end (default --bk-space-cluster).
 * @cssprop --bk-bar-start-min - Narrowest width of the start before the end wraps below it (default --bk-measure-min).
 *
 * @tag bk-bar
 */
export declare class BkBar extends LitElement {
    private slots;
    /** Elements that gave way (the bar set `hidden` on them). */
    private gaveWay;
    private sizes;
    private observed;
    private fitComplete?;
    private finishFit?;
    private content;
    /** A font that arrives later changes how wide the text is, not the bar: it fits again. */
    private onFonts;
    /** Coalesce content, slot, font and resize notifications into one fit before paint. */
    private scheduleFit;
    /** The bars that fit in the next frame. */
    private static queue;
    /**
     * All bars of a frame fit together, in rounds: first each bar reads the layout, then each bar that is too narrow hides
     * an item. So the browser calculates the layout once for each round and not once for each bar.
     */
    private static fitAll;
    private endFit;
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
    /** Each fit starts with all items shown, so an item comes back as soon as there is room. Returns the items that can give way. */
    private showAll;
    private giveWay;
    protected getUpdateComplete(): Promise<boolean>;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-bar": BkBar;
    }
}
//# sourceMappingURL=bk-bar.d.ts.map