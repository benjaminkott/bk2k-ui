import { LitElement, type PropertyValues } from "lit";
import "./bk-menu-context.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import "./bk-button.js";
import "../icons/set/arrows-outward.js";
import "../icons/set/chevron-left.js";
import "../icons/set/dock-to-bottom.js";
import "../icons/set/dock-to-left.js";
import "../icons/set/dock-to-right.js";
import "../icons/set/dock-to-top.js";
import "../icons/set/grid.js";
import "../icons/set/horizontal-align-center.js";
import "../icons/set/restart-alt.js";
import "../icons/set/splitscreen-landscape.js";
import "../icons/set/splitscreen-portrait.js";
import "../icons/set/unfold-less.js";
import "../icons/set/unfold-more.js";
import "#bk/i18n/parts/en/components/bk-split.js";
import "#bk/i18n/parts/de/components/bk-split.js";
import "#bk/i18n/parts/load/components/bk-split.js";
export type SplitOrientation = "horizontal" | "vertical" | "auto";
/** Detail of the `resize` and `change` events. */
export interface SplitEventDetail {
    /** Size of every pane as a fraction of the room the panes share (they add up to 1). */
    sizes: number[];
    /** `change` only: the pane that shows now, when `show` is set. */
    show?: SplitShow;
}
/** The pane a stacked split shows: the first (`list`) or the last (`detail`). */
export type SplitShow = "list" | "detail";
/**
 * Parses the `sizes` attribute: numbers separated by spaces or commas, each optionally with a
 * `%` or `fr` unit ("30 70", "30% 70%", "1fr 2fr", "0.25, 0.75"). Only the ratio counts.
 */
export declare function parseSizes(value: string | null): number[];
/**
 * Resizable panes: the children of `<bk-split>` are side by side (or stacked with
 * `orientation="vertical"`), with a draggable divider between each pair.
 *
 * ```html
 * <bk-split sizes="25 50 25" persist-key="editor-layout" stack-below="md">
 *   <aside data-min="xs" data-collapsible>Files</aside>
 *   <main data-min="30%">Editor</main>
 *   <section data-min="xs">Preview</section>
 * </bk-split>
 * ```
 *
 * - **Sizes** are fractions of the room the panes share. Set them with `sizes` (attribute: any
 *   numbers, `%` or `fr`; only the ratio counts) or the `sizes` property (an array). After the
 *   user resizes, `sizes` contains the current fractions (adding up to 1).
 * - **Minimum size** per pane: `data-min`, a step of the width scale (`2xs`, `xs`, `sm`, `md`, `lg`, `xl`: `--bk-width-*`)
 *   or a percent of the room (`"20%"`).
 *   Dragging only moves the border between the two neighbouring panes; all others keep their size.
 * - **Maximum size** per pane: `data-max`, a step of the width scale or a percent, like `data-min`.
 * - **Panes that keep their size** (`data-keep-size`): while the split grows or shrinks, the pane
 *   keeps its size in px and the other panes absorb the change (a sidebar or a terminal beside a
 *   conversation). With `persist-key` the split saves its size in px too, one for each direction.
 *   `data-size` (a step of the width scale) is the start size while no size is known.
 * - **Collapsible** panes (`data-collapsible`) snap to 0 when dragged below half their minimum;
 *   double-click or Enter on the divider restores them. A collapsed pane has `inert` and
 *   `data-collapsed` (a hook for your own styles).
 *   `toggle(pane)` does the same from a button (a side pane that a header button shows or hides).
 *   With `data-collapsible="toggle"` a collapsed pane at an end opens only through `toggle()`:
 *   its divider is hidden while the pane is closed, so nothing remains at the edge.
 * - **Snap points**: a dragged divider jumps to its start position (`sizes`) and to half and half
 *   when it is within 12px; hold Alt to place it freely.
 * - **Double-click** a divider to restore a collapsed neighbour, otherwise to reset all panes to
 *   `sizes` (animated unless the user prefers reduced motion).
 * - **Keyboard** (WAI-ARIA window splitter): dividers are focusable `role="separator"` with
 *   `aria-valuenow` (the size of the pane before them in percent) and `aria-controls` (that pane). ←/→ (↑/↓ when vertical) move by
 *   1%, with Shift by 10%. Home/End move to the minimum/maximum. Enter collapses or restores a
 *   collapsible neighbour. Escape cancels a drag.
 * - **Menu (no dragging needed).** A click or tap on a divider (no movement, one click: a double click still resets),
 *   or the ContextMenu key or Shift+F10 on a focused divider, opens a menu. It offers 25 %,
 *   50 % or 75 % of the room of the two panes for the pane before the divider, Collapse or Restore (when a pane
 *   beside it is collapsible), and Reset size. The component disables sizes that the minimums or maximums do not allow. The component saves the choice like a drag.
 * - `persist-key` saves the sizes in the app state (entry `split:<persist-key>`, see `<bk-app-state>`;
 *   localStorage by default). A change of the stored sizes from elsewhere applies at once.
 * - Below `stack-below` px of width the panes stack in one column without dividers.
 * - **One pane at a time (list and detail)**: with `show="list"` or `show="detail"`, the stacked split shows only
 *   the first pane (the list) or the last one (the detail) instead of all of them. A "Back" button above the
 *   detail shows the list: it sets `show="list"`, fires `change` (`detail.show`) and moves the focus to the list.
 *   The app sets `show="detail"` when the user opens an entry (and the focus moves to the detail). When the split is wide, both panes
 *   show and `show` changes nothing. With `persist-key`, the split saves `show` too.
 *   The shown pane fills the height of the split and scrolls inside, like the panes side by side: in a workspace
 *   of `<bk-shell-app>` it fills the screen. A split without a fixed height has the height of the pane.
 *
 *   ```html
 *   <bk-split stack-below="md" show="detail">
 *     <nav aria-label="Messages">…list…</nav>
 *     <article>…detail…</article>
 *   </bk-split>
 *   ```
 * - `orientation="auto"` puts the panes side by side or on top of each other, whichever leaves more
 *   area for the panes after the first while every pane keeps its minimum: a terminal beside a
 *   conversation in a wide pane, under it in a tall one. Set the minimums per direction with
 *   `data-min-inline` and `data-min-block` (steps of the width scale; `data-min` for both). The property `axis` shows the
 *   direction in use. The split sets the attribute `axis="vertical"` when the panes are on top of each other.
 * - Below the width of `float-below` (a step of the breakpoint scale) (side by side only) a collapsible pane at either end floats:
 *   it releases its room to its neighbour and is over the neighbour at the edge, like the aside of an app
 *   shell (a details column beside a conversation). It starts closed there and opens again as a
 *   column when the split is wide again, unless the app called `toggle()` for it: then it keeps that state, also when
 *   `toggle(pane, force)` changed nothing (`release(pane)` makes it follow the width again). An open floating pane closes on Escape and
 *   on a press in the rest of the split, like an overlay. If the focus was in it, the focus returns
 *   to the element that opened it with `toggle()`.
 *
 * Panes scroll (`overflow: auto`) and can shrink to 0 by default; style them as you like. A pane
 * that scrolls but contains nothing focusable needs `tabindex="0"` and a name (`role="region"`
 * `aria-label="…"`) so keyboard users can scroll it; it then shows the focus ring inside its edge.
 *
 * i18n keys: `resizePane` (divider name, `{index}` = number of the pane before it); override per
 * instance with `resize-label`. `splitBack` (name of the back button; `back-label` overrides it).
 *
 * @slot - The panes: two or more elements (assigned automatically, no `slot` attribute needed).
 * @csspart divider - Each divider (the focusable separator).
 * @csspart back - The back button above the detail pane of a stacked split with `show`.
 * @csspart back-row - The row that contains the back button.
 * @cssprop --bk-split-divider-size - Grab area of a divider, across it (default 8px; it overlaps the panes). The keyboard focus ring outlines it.
 * @cssprop --bk-split-divider-width - Thickness of the visible line (default 1px).
 * @cssprop --bk-split-divider-active-width - Thickness of the line while hovered, focused or dragged (default 3px).
 * @cssprop --bk-split-divider-color - Line colour (default --bk-line).
 * @cssprop --bk-split-divider-hover - Line colour while hovered, focused or dragged (default --bk-accent-solid).
 * @cssprop --bk-split-gap - Space between two panes; the line is in its middle (default 0, at least the line).
 * @cssprop --bk-split-stack-gap - Space between the panes when stacked below `stack-below` (default --bk-space-4).
 * @cssprop --bk-split-back-padding - Space above the back button of a stacked split with `show` (default --bk-space-2).
 * @cssprop --bk-split-back-padding-inline - Space before the icon of that button (default --bk-space-3). Give it the padding of the detail pane, so the icon is in line with the content of the pane.
 * @cssprop --bk-split-float-width - Width of a floating pane (default --bk-width-panel; at most the split minus --bk-split-float-gap).
 * @cssprop --bk-split-float-gap - Room a floating pane leaves free beside it (default --bk-space-8).
 * @cssprop --bk-split-float-bg - Background of a floating pane (default --bk-layer-overlay-bg).
 * @cssprop --bk-split-float-border - Border colour of a floating pane on its open side (default --bk-layer-overlay-border).
 * @cssprop --bk-split-float-shadow - Shadow of a floating pane (default --bk-layer-overlay-shadow).
 * @fires {CustomEvent<SplitEventDetail>} resize - While the user drags a divider (once per frame) or moves it by keyboard, and when the split
 *   starts or stops floating (a pane can close or open by itself then); `detail.sizes`.
 * @fires {CustomEvent<SplitEventDetail>} change - When the user finishes resizing, collapsing, restoring or resetting (`detail.sizes`), and when the back button shows the list (`detail.show`).
 *
 * @tag bk-split
 * @keyboard ←, → - On a divider: move it by 1% (with Shift: 10%); ↑ and ↓ in a vertical split. The arrows follow the writing direction.
 * @keyboard Home, End - On a divider: move it to the minimum or the maximum.
 * @keyboard Enter - On a divider: collapse or restore a collapsible neighbour.
 * @keyboard ContextMenu, Shift + F10 - On a divider: open the menu of sizes.
 * @keyboard Escape - Cancel a drag; close an open floating pane.
 * @a11y WAI-ARIA APG window splitter: each divider is a focusable `separator` with `aria-valuenow` (the size of the pane before it in percent) and `aria-controls`.
 */
export declare class BkSplit extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        sizes: {
            converter: {
                fromAttribute: typeof parseSizes;
                toAttribute: (v: number[]) => string;
            };
        };
        persistKey: {
            attribute: string;
        };
        stackBelow: {
            attribute: string;
        };
        floatBelow: {
            attribute: string;
        };
        resizeLabel: {
            attribute: string;
        };
        show: {
            reflect: boolean;
        };
        backLabel: {
            attribute: string;
        };
        moves: {
            state: boolean;
        };
    };
    /** `horizontal` (default: panes side by side), `vertical` (panes on top of each other) or `auto` (the one with more room). */
    orientation: SplitOrientation;
    /** Pane sizes as fractions. The attribute takes any ratio ("30 70", "1fr 2fr"). Missing: equal sizes. */
    sizes: number[];
    /** Saves the sizes in the app state (entry `split:<persist-key>`, see `<bk-app-state>`) and restores them. */
    persistKey: string | undefined;
    /** The panes stack in one column without dividers below this width, a step of the breakpoint scale: `sm`, `md`, `lg`, `xl` (`--bk-breakpoint-*`). */
    stackBelow: "sm" | "md" | "lg" | "xl" | undefined;
    /** A collapsible pane at an end floats over its neighbour below this width, a step of the breakpoint scale. */
    floatBelow: "sm" | "md" | "lg" | "xl" | undefined;
    /** Accessible name of the dividers; `{index}` is replaced with the number of the pane before it. */
    resizeLabel: string | undefined;
    /** In a stacked split: the pane to show, `list` (the first) or `detail` (the last). Unset: all panes. */
    show: SplitShow | undefined;
    /** Name of the back button (default: i18n `splitBack`). */
    backLabel: string | undefined;
    /** The entries of the divider menu, set when it opens. */
    private moves;
    private menuName;
    /** Where the last press on a divider started: a click that moved is the end of a drag. */
    private pressAt;
    private i18n;
    /** Direction `auto` chose from the measured size. */
    private autoAxis;
    private panes;
    /** Live sizes; written to the grid directly while dragging, without a Lit update. */
    private fr;
    /** Sizes a double-click resets to: the `sizes` the page set, else equal. */
    private defaults;
    /** Size a collapsed pane had before, to restore to. */
    private restore;
    /** Panes the user opened or closed with `toggle()`: they keep that state when they start or stop floating. */
    private chosen;
    /** The element that had the focus when `toggle()` opened a pane: it gets the focus back when the user dismisses the pane. */
    private openers;
    /** The px size of each `data-keep-size` pane, per direction, while it was open. */
    private kept;
    /** The direction the room was measured in last. */
    private measuredAxis;
    /** The panes that floated last, to open them again when the split gets wide. */
    private lastFloats;
    /** Panes this element made inert (so a page's own `inert` stays untouched). */
    private inerted;
    /** Main-axis px the panes share and the px of one divider track, from the ResizeObserver. */
    private room;
    private track;
    private width;
    private dragging;
    /** The grid is under the ResizeObserver. */
    private observed;
    private ownSizes;
    /** The sizes the page gave, kept apart from the read-back `sizes`: panes that come later still get them. */
    private authored;
    private loaded;
    /** The sizes in the app state; the component applies sizes stored from elsewhere like a new `sizes`. */
    private stored;
    /** The `show` value that the markup sets: the split goes back to it when the stored entry goes away. */
    private authoredShow?;
    private showSeen;
    private storedShow;
    /** The px sizes of the `data-keep-size` panes in the app state (entry `split:<persist-key>:px`). */
    private storedPx;
    private mutations;
    private sizer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The floating pane that is open, if any. */
    private openFloat;
    /** A press in the rest of the split closes an open floating pane. */
    private onPress;
    /** Escape closes an open floating pane, unless something inside handled it (a menu, a dialog). */
    private onEscape;
    private dismiss;
    static styles: import("lit").CSSResult[];
    /** The direction the panes run in: `orientation`, or with `auto` the one that has more room. */
    get axis(): "horizontal" | "vertical";
    /**
     * A size of a pane: a step of the width scale in px, or a percent as a fraction of the room. `undefined` for no value.
     * A component in a pane (a collapsed `bk-panel`) can set the property `splitMin` (px): the split reads it before `data-min`.
     */
    private paneSize;
    /** The minimum of pane i across a direction: `splitMin`, data-min-inline / data-min-block, else data-min. */
    private paneMin;
    /** Minimum of pane i in px across a direction (a percent counts as 0 here). */
    private minPx;
    /** `stack-below` and `float-below` in px, resolved from the tokens of the breakpoint scale. */
    private stackPx;
    private floatPx;
    /** The steps of the width scale in px, read once for each resize (a drag reads the minimums often). */
    private stepPx;
    private readScale;
    /** With `auto`: side by side when the panes after the first get more area that way, else on top of each other. */
    private updateAxis;
    private reflectAxis;
    /** True while the panes are stacked because the element is narrower than `stack-below`. */
    get stacked(): boolean;
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(changed: PropertyValues<this>): void;
    private observeGrid;
    private get grid();
    /** `show` changed: keep it in the app state and move focus to the pane that shows now (stacked only). */
    private onShow;
    private onBack;
    private updateStacked;
    /** Minimum size of pane i as a fraction of the room (px need the room measured first). */
    private minOf;
    /** Maximum size of pane i as a fraction of the room: data-max, a step of the width scale or a percent (none: 1). */
    private maxOf;
    private collapsible;
    /** A collapsible pane that opens only through `toggle()`: no divider while it is closed. */
    private toggleOnly;
    private keepsSize;
    /** The px a `data-keep-size` pane had in the current direction: measured here, else from the app state. */
    private keptPx;
    /** Remembers the px of the open `data-keep-size` panes in the current direction. */
    private rememberSizes;
    /**
     * The open `data-keep-size` panes keep their px: from the room `from` to the current one, or (from 0) the px they had
     * in this direction. The other panes share the rest in their ratio.
     */
    private keepSizes;
    /** Raises panes below their minimum, taking the room from the panes with the most to spare; lowers panes above their maximum. */
    private fit;
    /** The bounds of the border after pane i, as the size of pane i: [min, max] within the pair. */
    private pairBounds;
    /** Puts the border after pane i so pane i gets `size` (clamped); the other panes keep theirs. */
    private setBorder;
    /**
     * Snap points of a dragged divider: where the pair started out (the `sizes` of the markup) and
     * half and half. Near one (SNAP_PX), the border jumps to it.
     */
    private magnet;
    private template;
    /** True while a collapsible end pane floats because the element is narrower than `float-below`. */
    get floating(): boolean;
    /** Indexes of the panes that float: collapsible panes at either end, while floating. */
    private floats;
    private updateFloating;
    /** Closes the floating panes nobody opened or closed with `toggle()` in `list`, into their neighbour. */
    private closeFloats;
    /** Marks floating panes (`data-floating="start|end"`) for their styles. */
    private syncFloating;
    /** The only per-frame DOM write: the grid tracks as a custom property on the inner grid. */
    private applyTemplate;
    /** Moves to `next` with a short track animation (none with reduced motion). */
    private animateTo;
    /** The split hides divider i beside a floating pane and beside a closed pane that opens only through `toggle()`. */
    private dividerHidden;
    private syncDividers;
    /** Collapsed panes (size 0) are inert and marked data-collapsed, so focus and screen readers skip them; all show when stacked. */
    private syncInert;
    /** Stored sizes for `n` panes, if there are any. */
    private load;
    private save;
    private emitResize;
    /** Ends a user change: remember collapsed sizes, persist, reflect into `sizes`, fire `change`. */
    private commit;
    private onPointerDown;
    private onKeydown;
    /**
     * Collapses a collapsible pane (`data-collapsible`), or restores it when collapsed, like the
     * divider does; `force` only opens (true) or only closes (false). For a button that shows or hides
     * a side pane. Returns whether the pane is open. Stacked panes always show.
     * With `float-below`, the pane keeps this state when the split starts or stops floating, until `release(pane)`.
     * This applies also when `force` is the state that the pane already has: then no size changes and no `change` fires.
     */
    toggle(pane: Element, force?: boolean): boolean;
    /**
     * Forgets that `toggle()` opened or closed the pane: it follows the width again (open as a column, closed while it
     * floats), as if nobody had toggled it. Fires no `change`, because the user did not do it.
     */
    release(pane: Element): void;
    /** Collapses the collapsible neighbour of divider i, or restores it when collapsed. */
    private toggleAt;
    /** The size pane k opens to: its px for a `data-keep-size` pane, else the size it had, else its default. */
    private openSize;
    /** Collapses pane k into its neighbour `other`, or restores it from there. */
    private flip;
    private onDblclick;
    /** Pane i gets the share `p` of the two panes beside divider i. */
    private setShare;
    /** Back to `sizes`. */
    private resetSizes;
    private movesOf;
    private openMenu;
    /** A click on a divider that did not move (one click: a double click resets) opens the menu. Keyboard clicks have `detail` 0. */
    private onClick;
    private label;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-split": BkSplit;
    }
}
//# sourceMappingURL=bk-split.d.ts.map