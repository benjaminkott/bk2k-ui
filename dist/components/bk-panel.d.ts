import { LitElement, type PropertyValues } from "lit";
import "./bk-button.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-up.js";
import "../icons/set/sidebar-collapse.js";
import "../icons/set/sidebar-expand.js";
/**
 * The frame of one pane in a workspace layout (a column of `<bk-split>`, `<bk-columns>` or an app
 * shell): a header with heading, description and actions, an optional toolbar row, a body that
 * scrolls on its own and a footer that stays in view. Empty slots take no space.
 *
 * ```html
 * <bk-split sizes="22 50 28">
 *   <bk-panel heading="Pages" description="12 items" collapsible>
 *     <bk-button variant="ghost" slot="actions" icon="add" label="New page"></bk-button>
 *     …
 *   </bk-panel>
 *   <bk-panel heading="Preview">…</bk-panel>
 * </bk-split>
 * ```
 *
 * - **Scrolling**: the body scrolls by itself (`overscroll-behavior: contain`, stable scrollbar
 *   gutter). Give the panel a height (it fills its parent with `block-size: 100%`). While the
 *   content overflows, the body is a focusable `role="region"` named after the heading, so keyboard
 *   users can scroll it.
 * - **Collapsing**: with `collapsible` the header gets a toggle button; `collapsed` hides
 *   everything but a narrow strip with the heading written vertically (or only the header when the
 *   panel sits in a vertical or stacked `<bk-split>`). Inside a horizontal `<bk-split>` the panel
 *   resizes its track to the strip itself (through the split's public `sizes`) and gives the room
 *   to its neighbour; dragging the divider of a collapsed panel open expands it again. As a column of
 *   a flex box or of `<bk-columns>` it becomes as narrow as the strip; in a grid of your own,
 *   size its track `auto`. `side="end"` mirrors the toggle icon for a panel at the end.
 * - **Giving way**: in a `<bk-split>` a collapsible panel collapses by itself while the minimum
 *   sizes (`data-min`) of the open panes do not fit the split, the first collapsible panel first.
 *   It opens again when they fit, the last one first. A panel the user opens stays open: the
 *   next panel gives way to it. A panel the user collapses stays collapsed. The panel does not keep this state
 *   with `persist-key`. A split with `float-below` or a stacked one gives way in its own manner:
 *   there the panels stay as they are.
 * - **Filling content**: a `<bk-split>`, `<bk-columns>`, `<bk-pane>`, `<bk-split-grid>` or `<bk-message-list>` in the body, or a child with
 *   `flex: 1`, fills the body edge to edge instead of scrolling: no body padding, no scrollbar gutter. A
 *   `<bk-message-list>` takes the padding of the body inside its scroller.
 *   It scrolls inside (a conversation log, an editor next to a preview).
 * - **Tone**: `tone` tints the header (and the collapsed strip) with the soft colour of the tone,
 *   for a panel whose meaning is in its head: a task that waits for an answer, a failed job.
 * - **Persistence**: with `persist-key` the panel keeps the collapsed state that the user chose in the app state
 *   (entry `panel:<key>`, see `<bk-app-state>`; localStorage by default). It restores the state on load.
 *
 * i18n keys: `collapsePanel`, `expandPanel` (toggle button names); override per instance with
 * `collapse-label` / `expand-label`.
 *
 * @slot - The body (scrolls).
 * @slot header - Custom header content instead of `heading` / `description` (actions stay).
 * @slot actions - Buttons at the end of the header.
 * @slot toolbar - A row under the header (filters, tabs, a search field). A field (`bk-input-*`, `bk-select`, `bk-combobox`) fills the free width of the row; buttons keep their size.
 * @slot footer - A row under the body that stays in view: actions sit at the end; block content
 *   (`div`, `p`, `bk-stack`, `bk-bar`, `bk-composer`) fills the row. Something at the start and actions at the
 *   end: `<bk-bar slot="footer">`.
 * @csspart base - The panel box.
 * @csspart busy - The veil of a `busy` panel.
 * @csspart header - The header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart actions - The actions container.
 * @csspart toggle - The collapse / expand button.
 * @csspart toolbar - The toolbar row.
 * @csspart body - The scrolling body.
 * @csspart footer - The footer row.
 * @cssprop --bk-panel-bg - Background (default --bk-layer-raised-bg).
 * @cssprop --bk-panel-fg - Text colour (default --bk-text).
 * @cssprop --bk-panel-border - Border around the panel (default none).
 * @cssprop --bk-panel-radius - Corner radius (default 0).
 * @cssprop --bk-panel-header-bg - Header and strip background (default --bk-panel-bg).
 * @cssprop --bk-panel-tone-bg - Tint over the header background with `tone` (default --bk-{tone}-soft).
 * @cssprop --bk-panel-shadow - Shadow of the panel box (default none; for example --bk-layer-raised-shadow for a floating panel).
 * @cssprop --bk-panel-header-height - Minimum header height (default --bk-control-md + --bk-space-4, 52px; compact --bk-control-lg, 44px; comfortable --bk-control-md + --bk-space-6, 60px).
 * @cssprop --bk-panel-header-padding - Inline padding of header, toolbar and footer (default --bk-space-4; --bk-space-3 compact).
 * @cssprop --bk-panel-row-padding - Vertical padding of header, toolbar and footer (default --bk-row-pad).
 * @cssprop --bk-panel-heading-size - Heading size (default --bk-type-body; --bk-type-small compact).
 * @cssprop --bk-panel-heading-weight - Heading weight (default --bk-weight-semibold).
 * @cssprop --bk-panel-description-color - Description colour (default --bk-text-muted).
 * @cssprop --bk-panel-divider - Lines under header and toolbar and above the footer (default 1px solid --bk-line).
 * @cssprop --bk-panel-padding - Body padding (default --bk-space-4; --bk-space-3 compact; --bk-space-5 comfortable).
 * @cssprop --bk-panel-footer-bg - Footer background (default --bk-panel-bg).
 * @cssprop --bk-panel-strip-width - Width of the collapsed strip (default --bk-control-lg, 44px).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` after the user collapsed (`newState: "closed"`) or expanded (`newState: "open"`) the panel. Does not bubble.
 *
 * @cssprop --bk-busy-bg - Veil of a `busy` panel (default --bk-layer-base-bg at 60 %).
 * @cssprop --bk-busy-fg - Spinner colour of the veil (default --bk-text-muted).
 *
 * @tag bk-panel
 */
export declare class BkPanel extends LitElement {
    static properties: {
        heading: {};
        description: {};
        level: {
            type: NumberConstructor;
        };
        collapsible: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        collapsed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        side: {
            reflect: boolean;
            useDefault: boolean;
        };
        tone: {
            reflect: boolean;
        };
        collapseLabel: {
            attribute: string;
        };
        expandLabel: {
            attribute: string;
        };
        persistKey: {
            attribute: string;
        };
        busy: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        busyLabel: {
            attribute: string;
        };
        scrollable: {
            state: boolean;
        };
        strip: {
            state: boolean;
        };
    };
    heading: string;
    /** The content reloads: a veil with a spinner covers the panel and it is inert. The veil waits for `--bk-loading-delay` (200ms) and stays `--bk-loading-min` (400ms). The component sets `aria-busy` at once. */
    busy: boolean;
    /** Text announced when the veil shows (default: i18n `loading`). */
    busyLabel: string | undefined;
    /** Secondary line under the heading (counts, status, path). */
    description: string;
    /** Heading level (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Shows a collapse / expand button in the header. */
    collapsible: boolean;
    /** Collapsed to a strip (or to the header in vertical layouts). */
    collapsed: boolean;
    /** Where the panel sits: `start` (default, collapses to the start) or `end` (collapses to the end). */
    side: "start" | "end";
    /** Accessible name of the collapse button (default: i18n `collapsePanel`). */
    collapseLabel: string;
    /** Accessible name of the expand button (default: i18n `expandPanel`). */
    expandLabel: string;
    /** Tints the header. Unset (default): no tint. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention" | undefined;
    /** Remembers the collapsed state in the app state (entry `panel:<persist-key>`, see `<bk-app-state>`). */
    persistKey: string | undefined;
    private scrollable;
    /** Collapsed horizontally (vertical strip) rather than to the header only. */
    private strip;
    private i18n;
    private slots;
    private busyState;
    /** The `collapsed` value that the markup sets: the panel goes back to it when the stored entry goes away. */
    private authored?;
    private stored;
    private internals;
    private split;
    /** Fraction the panel had in the split before collapsing, and the data-min it had. */
    private restoreFr;
    private savedMin;
    /** Expanded by dragging: keep the size the user dragged to. */
    private keepSize;
    /** Collapsed because the minimums of the open panes did not fit the split: it opens again when they fit. */
    private yielded;
    /** Opened by the user while the minimums did not fit: it stays open until they fit again. */
    private held;
    private roomWatch;
    private overflow;
    private sizer;
    private splitWatch;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The body element that scrolls (use it for scrollTo or as an IntersectionObserver root). */
    get scroller(): HTMLElement | null;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Collapses or expands the panel (as the toggle button does, firing `toggle`). */
    toggle(force?: boolean): void;
    /** The other panels of the split decide again, with the room this one left or took. */
    private nudge;
    private t;
    /** Parent split and its orientation decide the collapsed form. */
    private syncContext;
    private setState;
    protected firstUpdated(): void;
    private observeBody;
    /** A filler (split, columns, pane, or a child with flex: 1) runs edge to edge: no padding, no gutter. */
    private checkFill;
    protected updated(changed: PropertyValues<this>): void;
    private measureOverflow;
    private panesOf;
    private get axisVertical();
    /** Size the collapsed panel needs along the split's axis: the strip width or the header height. */
    private collapsedSize;
    private onSplitChange;
    /** Applies the collapsed state to a parent split: shrink to the strip, or (`expand`) give the room back. */
    private syncSplit;
    private restoreMin;
    /** Keeps a collapsed panel's track at the strip size (on collapse and when the split resizes). */
    private fitSplit;
    /** The minimum of a pane along the split's axis in px, as the split reads it. A collapsed panel needs its strip. */
    private minPx;
    /** The room the panes of the split share and the room their minimums need, in px (`open`: as if this panel was open). */
    private roomOf;
    /**
     * Gives way to the other panes: collapses while the minimums of the open panes do not fit the split, opens again when
     * they fit. The first collapsible panel goes first and comes back last, so the panels do not all move at once.
     */
    private giveWay;
    /** Collapses or opens the panel for the room of the split. The user did not choose it, so the panel does not keep it in the app state. */
    private yieldTo;
    private expandInSplit;
    private onHeaderClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-panel": BkPanel;
    }
}
//# sourceMappingURL=bk-panel.d.ts.map