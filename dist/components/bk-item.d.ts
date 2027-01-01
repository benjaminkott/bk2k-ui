import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-item.js";
import "#bk/i18n/parts/de/components/bk-item.js";
export type { NavigateDetail } from "../internal/link.js";
import "../icons/set/check.js";
import "../icons/set/description.js";
/**
 * A row of content: a leading visual, a title with an optional description, and trailing meta or
 * actions.
 *
 * The building block for settings rows, lists of people, files, payment methods or integrations.
 * It is content without a surface. Put items in a `<bk-item-group>` for list semantics and dividers,
 * and in a `<bk-card>`/`<bk-surface>` for a frame.
 * Put rows in a `<bk-item-group>`, not in a `<bk-stack>` or `<bk-lines>`. A row has its own block padding, and the gap of the
 * stack adds to it. The item shows a warning in the console when it finds such rows.
 * In a `<bk-card>` with a `start` visual, the visual of the item has the width of that column and is centred in it. Its
 * text then starts at the same position as the heading of the card.
 *
 * ```html
 * <bk-item icon="lock" description="Two-factor authentication is on">
 *   Security
 *   <bk-button slot="end" size="sm">Manage</bk-button>
 * </bk-item>
 * ```
 *
 * With `href` the title becomes a link whose hit area covers the whole row (hover and focus ring on
 * the row). Controls in `end` stay clickable on their own. Only a linked row has inline padding. A row
 * without `href` has no hover background, so its text aligns with the text around it.
 *
 * With too little room, `end` moves to a line of its own below the text, at the end of the row. This depends on the width of the
 * row, not of the window: the app writes no media query. The text beside `end` is at least --bk-item-text-min wide, the `start`
 * visual not included. So a chip or an icon button stays beside the text on a phone, and a group of controls moves. Controls
 * that are wider than the row wrap. With `overflow="ellipsis"`, `end` stays beside the text.
 *
 * `end-description` is a second line of text under `end`, for example a time and the model of a task. The two lines are on the
 * baselines of the title and of the first line of the description, at the end of the row. They do not wrap. With
 * `align="start"` they stay at the top beside a long title or description.
 *
 * ```html
 * <bk-item align="start" description="Checks the links of all pages">
 *   Link check
 *   <span slot="end">4 min</span><span slot="end-description">Nightly</span>
 * </bk-item>
 * ```
 *
 * A title or a description on several lines leaves no single word on its last line. In a cell of a `<bk-grid>` beside a taller
 * neighbour, the row is in the middle of the cell. With `align="start"` it stays at the top.
 *
 * In a `<bk-item-group selection="single|multiple">` the item is a row of a grid that the user
 * selects (`aria-selected`). It has the hover, pressed and selected looks, and a check at the
 * end when selected (`hide-check` on the group removes it). `value` is the value that the group reports.
 *
 * An `<img>` or a `<bk-picture>` in `start` has a fixed box: as high as --bk-item-media-size, as wide as
 * --bk-item-media-ratio sets (default square). The image fills the box and keeps its own aspect ratio. The
 * box crops the part that does not fit. So every row has the same thumbnail size, whatever the size of the image. Set the
 * ratio of the pictures of a list on the group: `bk-item-group { --bk-item-media-ratio: 4 / 3; }`. A
 * `<bk-picture>` uses the ratio of the box and fills it. It needs no `ratio` of its own.
 *
 * ```html
 * <bk-item description="Release 2"><img slot="start" src="/plate.jpg" alt="">Plate A</bk-item>
 * ```
 *
 * `unread` marks a new item (a notification): a dot before the title, a tint, and the hidden text "Unread"
 * in the name of the row.
 *
 * **Swipe actions (touch).** Controls in `swipe-end` (and `swipe-start`) are behind the row. A finger swipe
 * moves the row aside and shows them. The row scrolls sideways only on touch screens (`pointer: coarse`).
 * With a mouse or the keyboard it does not scroll. A swipe is never the only way. Offer each action also in a
 * `<bk-menu-context>` around the row or a `<bk-menu>` in `end`, so the keyboard can use it.
 * Hidden actions are `inert`. `openSwipe()` and `closeSwipe()` open and close the row from code. Escape closes it.
 *
 * ```html
 * <bk-menu-context><bk-item slot="target">Report.pdf
 *   <bk-button slot="swipe-end" tone="danger" variant="solid" label="Delete Report.pdf">Delete</bk-button>
 * </bk-item>…</bk-menu-context>
 * ```
 *
 * @slot - The title.
 * @slot start - Leading visual: `<bk-avatar>`, `<bk-logo>`, `<bk-icon>`, `<bk-spinner>` (as large as an icon), `<bk-icon-tile>`, an `<img>` or a `<bk-picture>` (a thumbnail of a fixed size; instead of `icon`).
 * @slot description - Rich secondary line instead of the `description` attribute.
 * @slot end - Trailing content: meta text, a `<bk-chip>`, buttons, a switch.
 * @slot end-description - A second line of text under `end`, level with the description. `end` then contains text too.
 * @slot swipe-end - Actions that a swipe towards the start reveals at the inline end of the row (touch only). Buttons with a `label`.
 * @slot swipe-start - Actions that a swipe towards the end reveals at the inline start of the row (touch only).
 * @slot handle - A drag handle (`data-sortable-handle`) that is visible while the group is `editing`.
 * @csspart base - The row.
 * @csspart start - The leading visual wrapper.
 * @csspart title - The title (the `<a>` with `href`).
 * @csspart description - The secondary line.
 * @csspart end - The trailing wrapper.
 * @csspart end-description - The second line of the end.
 * @csspart swipe-end - The wrapper of the `swipe-end` actions.
 * @csspart swipe-start - The wrapper of the `swipe-start` actions.
 * @csspart box - The checkbox of a row in an `editing` group.
 * @csspart handle - The wrapper of the `handle` slot.
 * @csspart check - The check of a selected row in a selectable group.
 * @cssprop --bk-item-pad-block - Block padding (default --bk-row-pad).
 * @cssprop --bk-item-pad-inline - Inline padding (default 0, so the text aligns with the content around it;
 *   --bk-space-3 with `href`, space for the hover background; 0 in a `divided` group, where the hover fills the row between the lines).
 * @cssprop --bk-item-gap - Space between start, text and end (default --bk-space-3). Under the start visual of a `<bk-card>`,
 *   the space between the visual and the text is the gap of the card header (--bk-space-cluster).
 * @cssprop --bk-item-text-min - Minimum width of the text (without the `start` visual) before `end` moves below it (default --bk-measure-min; three quarters of it beside a `start` visual).
 * @cssprop --bk-item-text-gap - Space between title and description (default --bk-space-0).
 * @cssprop --bk-item-radius - Corner radius of hover and focus (default --bk-radius-md).
 * @cssprop --bk-item-fg - Title colour (default --bk-text).
 * @cssprop --bk-item-font-weight - Title weight (default --bk-weight-medium).
 * @cssprop --bk-item-font-size - Title size (default --bk-type-body).
 * @cssprop --bk-item-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-item-description-font-size - Description size (default --bk-type-small).
 * @cssprop --bk-item-media-size - Height of an `<img>` or `<bk-picture>` in `start` (default --bk-control-md, the size of a `<bk-icon-tile>`).
 * @cssprop --bk-item-media-ratio - Aspect ratio of the box of the image, width / height (default 1). The image fills the box.
 * @cssprop --bk-item-media-radius - Corner radius of the image (default --bk-radius-md).
 * @cssprop --bk-item-media-bg - Background of the box while the image loads (default --bk-layer-sunken-bg).
 * @cssprop --bk-item-icon-color - Colour of the `icon` (default --bk-text-muted).
 * @cssprop --bk-item-hover-bg - Hover background of a linked or selectable row (default --bk-hover).
 * @cssprop --bk-item-pressed-bg - Pressed background of a linked or selectable row (default --bk-pressed).
 * @cssprop --bk-item-selected-bg - Background of a selected row in a selectable group (default --bk-selected).
 * @cssprop --bk-item-selected-fg - Title and check colour of a selected row (default --bk-accent-text).
 * @cssprop --bk-item-unread-bg - Background of an `unread` row (default --bk-accent-soft).
 * @cssprop --bk-item-unread-dot - Colour of the dot of an `unread` row (default --bk-accent-solid).
 * @cssprop --bk-item-unread-dot-size - Diameter of the dot (default --bk-space-2).
 * @cssprop --bk-item-swipe-action-width - Width of each swipe action (default --bk-control-lg times 2).
 * @cssprop --bk-item-edit-gap - Space between the checkbox, the row and the handle in an `editing` group (default --bk-space-3).
 * @cssprop --bk-item-edit-box-size - Size of the checkbox in an `editing` group (default --bk-icon-md).
 * @cssprop --bk-item-edit-box-border - Border of the checkbox (default --bk-line-strong).
 * @cssprop --bk-item-edit-box-checked-bg - Background of the checked checkbox (default --bk-accent-solid).
 * @cssprop --bk-item-edit-box-checked-fg - Check colour of the checked checkbox (default --bk-on-accent).
 * @fires {ToggleEvent} toggle - The element fires a `ToggleEvent` (`newState` `open` or `closed`) after a swipe opens or closes the actions. It does not bubble.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. The event bubbles, is composed and is cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-item
 * @keyboard Escape - Close the open swipe actions.
 * @a11y In a `<bk-item-group>` the row is a `listitem`. A selectable row is a `row` with `aria-selected`. With `href` the title is a native link whose target covers the row. The controls in the row stay separate stops.
 */
export declare class BkItem extends BkElement {
    static properties: {
        icon: {};
        description: {};
        href: {};
        overflow: {
            reflect: boolean;
        };
        align: {
            reflect: boolean;
        };
        target: {};
        rel: {};
        download: {};
        value: {};
        unread: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        swipe: {
            state: boolean;
        };
        editing: {
            state: boolean;
        };
        selectable: {
            state: boolean;
        };
        selected: {
            state: boolean;
        };
        hideCheck: {
            state: boolean;
        };
    };
    /** Leading icon name (shorthand for a `<bk-icon>` in `start`). */
    icon: string | undefined;
    /** Secondary line under the title. */
    description: string;
    /** Makes the row a link. */
    href: string | undefined;
    /** `ellipsis`: title and description stay on one line each. Text that does not fit ends with an ellipsis. Same name and value as `bk-text`. */
    overflow: "ellipsis" | undefined;
    /** `start`: the leading visual and the end are on the first line, for rows with long text. Unset (default): centred. */
    align: "start" | undefined;
    /** Link target. The item passes it to the inner `<a>` when `href` is set. */
    target: string | undefined;
    /** Link `rel`. The item passes it to the inner `<a>` when `href` is set. */
    rel: string | undefined;
    /** File name for a download. The item passes it to the inner `<a>` when `href` is set. */
    download: string | undefined;
    /** The value that a selectable `<bk-item-group>` reports for this row (default: the title text). */
    value: string | undefined;
    /** Marks the item as new: a dot, a tint and the hidden text "Unread". */
    unread: boolean;
    /** Which swipe side is open: `start`, `end` or null. */
    private swipe;
    /** The group is in edit mode: a checkbox shows at the start and the `handle` slot at the end. Set by `<bk-item-group>`. */
    private editing;
    /** In a selectable group: the row is one row of a grid. Set by `<bk-item-group>`. */
    private selectable;
    /** In a selectable group: the row is selected. Set by `<bk-item-group>`. */
    private selected;
    /** In a selectable group with `hide-check`: the row has no check. Set by `<bk-item-group>`. */
    private hideCheck;
    private slots;
    private i18n;
    private internals;
    private links;
    constructor();
    connectedCallback(): void;
    /** Rows in a stack have the gap of the stack in addition to their padding. They belong in a `<bk-item-group>`. */
    private warnSpaced;
    /** The value of the row: `value`, otherwise the title text. */
    get itemValue(): string;
    /**
     * Makes the item a row of a selectable grid (`state`) or a list item again (null). `<bk-item-group>`
     * calls this method.
     */
    setSelectState(state: {
        selected: boolean;
        hideCheck?: boolean;
    } | null): void;
    /** Moves the focus to the row: to its link (`href`), or to the row itself in a selectable group. A plain row takes no focus. */
    focus(options?: FocusOptions): void;
    /** Opens the swipe actions of `side` (default `end`), as a swipe does. */
    openSwipe(side?: "start" | "end"): void;
    /** Closes the swipe actions. */
    closeSwipe(): void;
    /** @internal `start`: the width of the start panel, already read. */
    closeSwipe(start?: number): void;
    private startWidth;
    /** The row is between the panels. The swipe state follows the scroll position. */
    private onSwipeScroll;
    private onSwipeKey;
    protected updated(changed: PropertyValues): void;
    private swipeReady;
    /** `<bk-item-group>` calls this method while it is `editing`. */
    setEditing(on: boolean): void;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-item": BkItem;
    }
}
//# sourceMappingURL=bk-item.d.ts.map