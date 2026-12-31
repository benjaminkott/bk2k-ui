import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-pane.js";
import "#bk/i18n/parts/de/components/bk-pane.js";
/**
 * Vertical layout that fills its container: a `header` and a `footer` region keep their height, and the
 * content between them uses the rest of the height and scrolls on its own.
 *
 * The surface-less counterpart of `<bk-panel>`, for a view whose head stays put while its body
 * scrolls or fills: a page in a workspace shell, a conversation log above its composer, a preview
 * under its toolbar.
 *
 * ```html
 * <bk-pane>
 *   <bk-page-header slot="header" heading="Concept paper"></bk-page-header>
 *   <bk-split>…</bk-split>
 * </bk-pane>
 * ```
 *
 * Like `<bk-columns>` and `<bk-split>`, the pane is `block-size: 100%`: give its container a
 * height (in a workspace `<bk-shell-app>`, a pane directly in the main content is the page and
 * fills it). In a container without a height it is as tall as its content.
 *
 * **Content width.** With `--bk-pane-content-width` the header, the content and the footer stay in
 * that width in the middle of a wider pane, so a page in a wide window does not run to its edges.
 * The page pane of a workspace shell does this with the page width. The scroll bar stays at the
 * pane's edge.
 *
 * **Scroll area.** The header and the footer are in the scroll area of the content. They stay at its top and bottom
 * edge (sticky), on the background `--bk-pane-header-bg` (default: the ground). A swipe on the header scrolls the
 * pane too, also on a phone. With content that fills the pane (see below, also `<bk-tabs>`) nothing scrolls in the
 * pane: the header and the footer are outside of the content, and the content takes the height between them. Your own
 * filling element needs `flex: 1` (not only `block-size: 100%`), so the pane can tell. A custom element can have it in
 * its own styles (`:host`): the pane checks again when the element is defined.
 *
 * **Filling content.** The content area is a flex column with a height: a child with `flex: 1`
 * (and `min-height: 0`) or `block-size: 100%` fills it exactly instead of scrolling. Examples: another
 * `<bk-pane>`, `<bk-split>`, `<bk-columns>`, `<bk-tabs>` (whose selected panel then has the height
 * for a pane of its own), your own scroll area. A `<bk-split-grid>` and a `<bk-message-list>` fill it
 * without CSS of their own. Other content keeps its height and scrolls. Wrap
 * running text in one element, for example a `<bk-stack>`: flex items do not collapse margins. While it
 * overflows, the content area is focusable and named (a region, `label`), so the keyboard can
 * scroll it.
 *
 * @slot - The content: scrolls, or fills the pane.
 * @slot header - Region above the content that stays in view: a page header, a toolbar, tabs.
 * @slot footer - Region under the content that stays in view: actions are at the end; block
 *   content (`div`, `p`, `section`, `nav`, lists, `bk-stack`, `bk-lines`, `bk-grid`, `bk-bar`, `bk-composer`) fills the row.
 * @csspart header - The header region.
 * @csspart body - The content area (the scroll container).
 * @csspart footer - The footer region.
 * @csspart busy - The veil of a `busy` pane.
 * @cssprop --bk-pane-gap - Space between header, content and footer (default --bk-space-flow;
 *   --bk-app-page-gap for the page pane of a workspace shell).
 * @cssprop --bk-pane-padding - Space between the pane's edges and its header, content and footer
 *   (default 0; the page padding for the page pane of a workspace shell). It is inside the scroll
 *   area, so the scroll bar of the content is at the pane's edge.
 * @cssprop --bk-pane-stack-gap - Gap of a `<bk-stack>` directly in the content (default the stack's
 *   own; --bk-app-page-gap for the page pane of a workspace shell, like a stack in a page).
 * @cssprop --bk-pane-header-divider - Line under the header region, edge to edge (a border value; default none).
 * @cssprop --bk-pane-footer-divider - Line over the footer region, edge to edge (a border value; default none): a
 *   composer under its log.
 * @cssprop --bk-pane-header-padding - Space inside the header region, on top of the pane padding (default 0).
 * @cssprop --bk-pane-footer-padding - Space inside the footer region, on top of the pane padding (default 0).
 * @cssprop --bk-pane-content-width - Greatest width of the header, the content and the footer; they are in
 *   the middle (default none; --bk-width-page for the page pane of a workspace shell). Content that
 *   fills the pane (`<bk-split>`, `<bk-columns>`, `<bk-pane>`, `<bk-split-grid>`, `<bk-message-list>`, `<bk-stage>`, or any child with `flex: 1`: a tool
 *   view, a preview) runs edge to edge, and so do the header and footer beside it.
 * @cssprop --bk-pane-region-width - Greatest width of the content of the header and the footer beside content that fills
 *   the pane; it is in the middle. Their padding is added (default none: edge to edge). Use it for a log that centres its own
 *   column (`--bk-message-list-max-width`): the composer under it stays in that column.
 * @cssprop --bk-pane-header-bg - Background of the sticky header and footer (default --bk-ground: the background of the
 *   container).
 * @cssprop --bk-busy-bg - Veil of a `busy` pane (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-busy-fg - Spinner colour of the veil (default --bk-text-muted).
 *
 * @tag bk-pane
 * @a11y With `busy` the pane sets `aria-busy` at once; after the delay its regions are inert. While the body scrolls, it is a focusable region (`label`, i18n `content`), so keyboard users can scroll it.
 */
export declare class BkPane extends BkElement {
    static properties: {
        label: {};
        busy: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        busyLabel: {
            attribute: string;
        };
        fills: {
            state: boolean;
        };
        scrolling: {
            state: boolean;
        };
    };
    /** Accessible name of the content area while it scrolls (default: i18n `content`). */
    label: string | undefined;
    /** The content reloads: a veil with a spinner covers the pane, and the pane is inert. The veil waits for `--bk-loading-delay` (200ms) and shows for at least `--bk-loading-min` (400ms). The component sets `aria-busy` at once. */
    busy: boolean;
    /** Text announced when the veil shows (default: i18n `loading`). */
    busyLabel: string | undefined;
    /** Content takes the height of the pane: the header and the footer are outside of the content. */
    private fills;
    /** A child with `flex: 1` fills too: only the browser can tell (the computed style). */
    private flexFills;
    private edge;
    private scrolling;
    private i18n;
    private slots;
    private internals;
    private busyState;
    private observed;
    /** The tags of content that is not defined yet: the pane waits for each tag once. */
    private waiting;
    /** The content area and the slotted content: either changing size can start or end overflow. */
    private sizes;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected firstUpdated(): void;
    protected updated(changed: PropertyValues): void;
    private onSlotChange;
    /** What the content does: `edge` runs edge to edge, `height` takes the height of the pane. */
    private shape;
    private observe;
    /** A filler (split, columns, pane, or a child with flex: 1) runs edge to edge: no content width. */
    private fill;
    private measure;
    /**
     * Content that takes the height of the pane (a filler, tabs, a child with flex: 1) has the regions outside of it.
     * A filler also runs edge to edge (the state `fills`: no content width).
     */
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-pane": BkPane;
    }
}
//# sourceMappingURL=bk-pane.d.ts.map