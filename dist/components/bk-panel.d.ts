import { LitElement, type PropertyValues } from "lit";
import "./bk-icon-button.js";
export declare class BkPanel extends LitElement {
    static properties: {
        heading: {};
        description: {};
        level: {
            type: NumberConstructor;
        };
        density: {
            reflect: boolean;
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
        scrollable: {
            state: boolean;
        };
        strip: {
            state: boolean;
        };
    };
    heading: string;
    /** Secondary line under the heading (counts, status, path). */
    description: string;
    /** Heading level (default 2). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Row spacing: `compact` (44px header, tighter padding), `default` or `comfortable`. */
    density: "compact" | "default" | "comfortable";
    /** Shows a collapse / expand button in the header. */
    collapsible: boolean;
    /** Collapsed to a strip (or to the header in vertical layouts). */
    collapsed: boolean;
    /** Where the panel sits: `start` (default, collapses to the left) or `end` (collapses to the right). */
    side: "start" | "end";
    /** Accessible name of the collapse button (default: i18n `collapsePanel`). */
    collapseLabel: string;
    /** Accessible name of the expand button (default: i18n `expandPanel`). */
    expandLabel: string;
    /** Tints the header. Unset (default): no tint. */
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention" | undefined;
    /** Remembers the collapsed state in the app state (entry `panel:<persist-key>`, see `<bk-app>`). */
    persistKey: string | undefined;
    private scrollable;
    /** Collapsed horizontally (vertical strip) rather than to the header only. */
    private strip;
    private i18n;
    private slots;
    /** `collapsed` as the markup set it: back to it when the stored entry is removed. */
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
    /** Collapses or opens the panel for the room of the split. The user did not choose it: it is not kept in the app state. */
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