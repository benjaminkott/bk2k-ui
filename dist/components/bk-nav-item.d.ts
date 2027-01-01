import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type TriggerAria } from "../internal/anchor.js";
import "./bk-icon.js";
import "./bk-tooltip.js";
import "../icons/set/description.js";
import "../icons/set/external.js";
import "../icons/set/label.js";
import "#bk/i18n/parts/en/components/bk-nav-item.js";
import "#bk/i18n/parts/de/components/bk-nav-item.js";
export type { NavigateDetail } from "../internal/link.js";
/** The visuals that are centred beside two lines of text. */
export declare const MEDIA = "bk-avatar, bk-logo, bk-badge, bk-icon-tile, bk-picture, img";
/**
 * How an item or group inside a `<bk-nav>` looks. `collapsed` (rail look) applies inside a collapsed nav,
 * except anywhere inside a group with an icon or a visual (that group is one rail button, and its flyout lists its items and
 * groups). `horizontal` (tab-row look) applies directly in a horizontal nav, not inside a group.
 */
/**
 * Where a dragged item goes on a nav row (`drop` on `<bk-nav-item>` and `<bk-nav-group>`):
 * `into` outlines it, `before` and `after` draw a line on its top or bottom edge. The app handles
 * the drag itself (dataTransfer, dropEffect) and sets `drop` while the pointer is over a target.
 */
export declare const navDrop: import("lit").CSSResult;
export declare function navLook(el: Element): {
    collapsed: boolean;
    horizontal: boolean;
    stacked: boolean;
};
/** A group with an icon or a visual in `start`: one button in the rail, with its items in a flyout. */
export declare function isRailButton(group: Element): boolean;
/**
 * One entry of a `<bk-nav>`.
 *
 * With `href` it is a real `<a>`, so middle-click, "open in new tab", prefetching and routers
 * that intercept link clicks all work as usual.
 *
 * ```html
 * <bk-nav-item href="/inbox" icon="inbox" count="12" current>Inbox</bk-nav-item>
 * ```
 *
 * `current` marks the current page (`aria-current="page"` plus the selected style); set it from
 * the route of the app. In a horizontal nav the item is a tab-row link with an underline when current.
 * Inside a collapsed `<bk-shell-app>` the nav becomes an icon rail: the item shows only its icon,
 * the label becomes a tooltip and the count becomes a dot. The accessible name stays the label (plus the
 * count), so screen readers lose no information.
 *
 * `count` and `total` are different things. `count` is something new that waits for the user (unread items): a badge,
 * and a dot in the rail (with `rail-count`: the number). `total` is the size of what the item contains (entries in a collection): a quiet number at the
 * end, in tabular figures, formatted for the locale. The rail does not show it, and no dot replaces it; a screen reader
 * still reads it. An item without an icon shows the first letter of
 * its label in the rail, in the size and colour of an icon. Give each item an icon, because two labels can
 * start with the same letter. When the sidebar cuts a label with an ellipsis, a tooltip on hover and
 * keyboard focus shows the whole name.
 *
 * An item without `href` can open a panel beside the nav, for example a section of an editor. `panel` is the `id` of that panel, and `expanded` says that it is open: the item
 * then looks as the current one. The app changes both on `click`: a click on the item of the open panel closes it.
 *
 * ```html
 * <bk-nav-item icon="folder" panel="files" expanded>Files</bk-nav-item>
 * ```
 *
 * Styled by the `--bk-nav-*` tokens documented on `<bk-nav>`.
 *
 * `description` (or the `description` slot) is a second, quieter line under the label, for example what a
 * project is about. The component cuts only the second line when it does not fit.
 *
 * `hint` is a short extra text, for example what a tool does ("Text to image"). It is the accessible description of
 * the item, so a screen reader announces it. A tooltip shows it on hover and on keyboard focus; in the rail the
 * tooltip shows it under the label. A tooltip never shows on a touch screen. Put information that the user needs
 * into `description`, which is always visible.
 *
 * A link with `target="_blank"` shows the `external` icon after the label, and a screen reader hears
 * "(opens in a new tab)" (i18n `opensInNewTab`). To hide the icon, set `bk-nav-item::part(new-tab) { display: none }`.
 * The rail shows only the icon of the item; the text stays.
 *
 * @slot - Label.
 * @slot description - Second line under the label instead of `description`.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here. In a two-line item, an
 *   icon is on the first line. A `<bk-avatar>`, `<bk-logo>`, `<bk-badge>`, `<bk-icon-tile>`, `<bk-picture>` or `<img>` is centred over both lines.
 * @slot end - Trailing content (a visual is centred over two lines too); the `count` attribute is a shorthand for a count badge here,
 *   and `total` for a quiet number.
 *   The collapsed rail does not show this slot: only a screen reader reads it there. Only `count` shows in the
 *   rail, as a dot.
 * @slot actions - Small buttons for the item (rename, remove), beside the link. They show while the
 *   pointer is on the row or focus is in it (always on touch screens) and replace `end`.
 *   Hidden in the collapsed rail.
 * @csspart link - The `<a>`.
 * @csspart count - The count badge.
 * @csspart total - The quiet number of `total`.
 * @csspart initial - The first letter of the label that an item without an icon shows in the rail.
 * @csspart new-tab - The icon after the label of a link with `target="_blank"`.
 * @csspart hint - The hint in the tooltip.
 * @cssprop --bk-nav-item-font - Font family of the label (default: the font of the app).
 * @cssprop --bk-nav-item-transform - Text transform of the label, for example `uppercase` (default none).
 * @cssprop --bk-nav-item-tracking - Letter spacing of the label (default normal).
 * @cssprop --bk-nav-item-new-tab-size - Size of the icon of a link with `target="_blank"` (default --bk-icon-xs).
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-nav-item
 * @a11y A link (`<a>`) with `href`, else a button. `current` sets `aria-current="page"`. In the rail the label is the accessible name, with the count. `hint` is the accessible description. A link with `target="_blank"` adds "(opens in a new tab)" to its name.
 */
export declare class BkNavItem extends BkElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        forwarded: {
            state: boolean;
        };
        truncated: {
            state: boolean;
        };
        href: {};
        target: {};
        rel: {};
        icon: {};
        count: {};
        railCount: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
        total: {};
        description: {};
        hint: {};
        current: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        panel: {};
        expanded: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        collapsed: {
            type: BooleanConstructor;
        };
        horizontal: {
            type: BooleanConstructor;
        };
        stacked: {
            type: BooleanConstructor;
        };
        drop: {
            reflect: boolean;
        };
    };
    /** Where a dragged item goes on this row while the drag of the app is over it: `into`, `before` or `after`. */
    drop: "into" | "before" | "after" | undefined;
    /** Link target URL. */
    href: string | undefined;
    /** Link target (`_blank` opens a new tab). */
    target: string | undefined;
    /** Link relation; defaults to `noopener noreferrer` with `target="_blank"`. */
    rel: string | undefined;
    /**
     * Leading icon name. Give every item an icon if the nav can collapse to a rail. Without an icon, the rail
     * shows the first letter of the label, and `<bk-nav>` warns in the console.
     */
    icon: string | undefined;
    /** Small count badge after the label, for example unread items. A dot in the collapsed rail. */
    count: string | number | undefined;
    /** The rail shows the number of `count` at the corner of the visual, not a dot: for what waits for the user, beside visuals with a status dot of their own. */
    railCount: boolean;
    /** How many things the item contains, for example the entries of a collection: a quiet number at the end. Not shown in the rail. */
    total: string | number | undefined;
    /** Second line under the label. */
    description: string | undefined;
    /** Short extra text: a tooltip on hover and keyboard focus, and the accessible description. */
    hint: string | undefined;
    /** The page you are on: `aria-current="page"` and the selected style. */
    current: boolean;
    /** For an item without `href`: the `id` of the panel that it opens and closes. */
    panel: string | undefined;
    /** The `panel` is open: `aria-expanded` and the look of the current item. */
    expanded: boolean;
    /** Not navigable; skipped by the Tab key. */
    disabled: boolean;
    /** Icon-only rail look. Set by `<bk-nav>` (from `<bk-shell-app sidebar-collapsed>`); do not set it yourself. */
    collapsed: boolean;
    /** Tab-row look (underline when current). Set by `<bk-nav orientation="horizontal">`; do not set it yourself. */
    horizontal: boolean;
    /** The label is below the icon. Set by `<bk-nav stacked>`; do not set it yourself. */
    stacked: boolean;
    /** Trigger ARIA set by the shell or a popover; rendered onto the inner control. */
    private forwarded;
    private text;
    private hasStart;
    /** The first letter of the label: the mark of an item without an icon in the rail. */
    private initial;
    private hasEnd;
    private hasActions;
    private hasDescription;
    /** The label is cut with an ellipsis: a tooltip shows the whole name. */
    private truncated;
    private labelEl?;
    /** The box of the lead visual, watched: a visual wider than an icon (an avatar) is centred on the icon column. */
    private startEl?;
    private links;
    private i18n;
    /** The states `collapsed` and `horizontal`: the host has only the attributes of the app. */
    private internals;
    private popups;
    constructor();
    disconnectedCallback(): void;
    /** Watches the size of the label of one line: a label that does not fit has a tooltip with the whole name. */
    protected updated(changed: PropertyValues): void;
    /**
     * In the expanded nav, a lead visual wider than the icon column (an avatar, a logo) moves half its extra width into the
     * padding. Its centre is then the centre of the icons, as in the rail. A large one (a picture) keeps off the edge of the row.
     */
    private readStart;
    private readLabel;
    private startLayout;
    private labelLayout;
    protected settling(): Promise<void>;
    /** Called by `setTriggerAria()`: the component replaces the inner control when the rail look changes. */
    forwardAria(aria: TriggerAria): void;
    /** The item stands in the list of a `bk-nav` or a `bk-nav-group`: it is a list item there, and only there. */
    private listed;
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get hasCount();
    /** `total` as text: a number in the format of the locale, other text as it is. */
    private get totalText();
    protected willUpdate(changed: PropertyValues): void;
    private children$;
    private onLabelSlot;
    render(): import("lit-html").TemplateResult<1>;
    private renderContent;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-nav-item": BkNavItem;
    }
}
//# sourceMappingURL=bk-nav-item.d.ts.map