import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/chevron-down.js";
import "../icons/set/label.js";
import "#bk/i18n/parts/en/components/bk-nav-group.js";
import "#bk/i18n/parts/de/components/bk-nav-group.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * A labelled section of a `<bk-nav>`, containing `<bk-nav-item>` elements.
 *
 * ```html
 * <bk-nav-group label="Projects" icon="folder" collapsible open>
 *   <bk-nav-item href="/p/alpha">Alpha</bk-nav-item>
 * </bk-nav-group>
 * ```
 *
 * Without `collapsible` the label is a plain section heading. With it, the label becomes a
 * disclosure button (`aria-expanded`, chevron) that shows and hides the items; `open` is the state.
 * With an `icon`, the heading looks like a nav item and the group indents the items one level under it,
 * with a guide line (a tree). Without an icon, the items are in line with the other items.
 *
 * In the collapsed rail:
 * - A group without an icon is a section: its heading turns into a thin divider and its items show
 *   as icons with tooltips.
 * - A group with an icon becomes one rail button. Its items open in a flyout beside it, with the
 *   name of the group at the top. The flyout opens when the pointer rests on the button for a moment,
 *   when keyboard focus moves to it, or on click or tap. The flyout closes when the pointer leaves
 *   (after a short delay, so the pointer can cross the gap), when keyboard focus leaves, on Esc (focus
 *   returns to the button), and after the user follows a link in it (until the pointer has left). Tab
 *   moves from the button into the links of the flyout. The button looks current when one of its items is current.
 *
 * Styled by the `--bk-nav-*` tokens documented on `<bk-nav>`.
 *
 * In a horizontal nav the group is a dropdown, the APG disclosure-navigation pattern. A button (label,
 * chevron, `aria-expanded`) opens a panel with its items below it. The panel opens when the pointer
 * rests on the button. A click, Enter or Space toggles the panel. A click right after the hover opened the
 * panel does not close it. ArrowDown opens it and moves focus to its first link. Esc (focus returns to the
 * button), a press outside, Tab out of the panel or following a link closes it. The button shows the mark
 * of the current item when one of its items is current. With `href`, the name is a link to the page of the
 * group and a normal tab stop. A separate chevron button after it opens the panel.
 *
 * With `href`, the heading is a link to the own page of the group (`current` marks it, like an item).
 * A collapsible group then has a separate chevron button for its items. A click on the name
 * opens the page, and the chevron only opens and closes the items. `count` or the `end` slot show after the name (a
 * status dot, a count): the app decides what a closed group summarises. In the rail, a count shows as
 * a dot on the rail button. The `actions` slot contains small buttons (rename, delete). They show while
 * the pointer is on the heading or focus is in it, and always on touch screens.
 *
 * **A group with a picture and a second line:** a visual in the `start` slot (a `<bk-logo>`, a `<bk-avatar>`) stands in
 * the icon column, and `description` is a second, quieter line under the name, for example the state of the whole
 * group. The heading then looks like a two-line `<bk-nav-item>`, the chevron is at the end, and the items are in line
 * under the name, without a guide line. Without `collapsible` the row has no chevron: a group with nothing to unfold.
 * In the rail, such a group is one button with its visual. With `href` a click on it opens the page of the group, and
 * the flyout (on hover and on keyboard focus) shows the name, the second line and the items.
 *
 * ```html
 * <bk-nav-group label="Website" description="2 working" href="/g/website" collapsible>
 *   <bk-logo slot="start" name="Website"></bk-logo>
 *   <bk-nav-item href="/s/1">Header</bk-nav-item>
 * </bk-nav-group>
 * ```
 *
 * Groups nest: a `<bk-nav-group>` inside another one is a sub-tree, indented one more level under
 * a parent with an icon. A nested collapsible group is always a row of that tree. Its heading
 * looks like a nav item. Without an icon, its chevron is in the icon column, with or
 * without `href`, so all groups of one tree are in line. Its items are in line under its heading: their icons
 * (for example a status dot) are in the column of the chevron, and their names are under the name of the group.
 * In the collapsed rail, the outer group with an icon is one rail button, and
 * its flyout shows the whole tree (nested groups open and close in it as usual).
 *
 * **Rename in place:** set `editing` and put a `<bk-input-inline editing>` in the `label` slot. The
 * heading is plain content meanwhile (no link, no button). The chevron and the items stay.
 *
 * **Drag and drop:** rows drag as links do. The app reads the drag and sets `drop` (`into`,
 * `before`, `after`) on the group or item under the pointer. This shows where the dragged item goes.
 *
 * **Mega menu:** in a horizontal nav, content in the `panel` slot (a `<bk-grid>` of `<bk-item>` links, a
 * featured card, an image) replaces the plain list of links with a wide panel. The panel opens when the
 * pointer rests on the button (or on click, Enter or Space) and follows the APG disclosure-navigation
 * model. Esc closes it and returns focus to the button. Tab moves through its links. While one panel is
 * open, moving to another button opens that panel at once and closes the first (only one panel is open at
 * a time). In the drawer (and in a vertical nav) the panel content shows as the sub-tree of the group.
 *
 * ```html
 * <bk-nav orientation="horizontal" label="Site">
 *   <bk-nav-group label="Products">
 *     <bk-grid slot="panel">
 *       <bk-item href="/forms" heading="Forms" description="Fields and validation"></bk-item>
 *     </bk-grid>
 *   </bk-nav-group>
 * </bk-nav>
 * ```
 *
 * With `persist-key` the group stores the open state that the user chooses in the app state (entry `nav-group:<key>`,
 * see `<bk-app-state>`; localStorage by default).
 *
 * @slot - `<bk-nav-item>` and nested `<bk-nav-group>` elements.
 * @slot panel - Rich content of the dropdown panel in a horizontal nav (a mega menu); a sub-tree in a drawer. Used together with or instead of the items.
 * @slot label - Rich label instead of the `label` attribute.
 * @slot start - Leading visual of the heading (a logo, an avatar) instead of `icon`; centred over two lines.
 * @slot description - Second line of the heading instead of `description`.
 * @slot end - Trailing content of the heading (a status dot, a count); `count` is a shorthand for a count badge here.
 * @slot actions - Small buttons for the group (rename, delete), shown on hover and focus of the heading.
 * @csspart heading - The heading (a `<button>` when collapsible or in the rail).
 * @csspart items - The list of items.
 * @csspart toggle - The chevron button of a group with `href` (collapsible, or in a horizontal nav).
 * @csspart count - The count badge.
 * @csspart description - The second line of the heading.
 * @csspart flyout - The flyout panel in the collapsed rail, or the dropdown panel in a horizontal nav.
 * @csspart panel - The wrapper of the `panel` slot.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes a collapsible group. Does not bubble, like the native `toggle` of `<details>`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-nav-group
 * @keyboard Enter, Space - Open or close the dropdown of a group in a horizontal nav (on the button or the chevron).
 * @keyboard ArrowDown - Open the dropdown of a group in a horizontal nav and move focus to its first link.
 * @keyboard Escape - Close the flyout or the dropdown and return focus to its button.
 */
export declare class BkNavGroup extends BkElement {
    static properties: {
        label: {};
        icon: {
            reflect: boolean;
        };
        collapsible: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        collapsed: {
            type: BooleanConstructor;
        };
        horizontal: {
            type: BooleanConstructor;
        };
        nested: {
            type: BooleanConstructor;
        };
        persistKey: {
            attribute: string;
        };
        href: {};
        target: {};
        rel: {};
        current: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        count: {};
        railCount: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
        description: {};
        toggleLabel: {
            attribute: string;
        };
        editing: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        drop: {
            reflect: boolean;
        };
        flyout: {
            state: boolean;
        };
    };
    /** Heading text. */
    label: string;
    /**
     * The heading is being renamed. It is not a link or a button meanwhile, so the `label` slot can contain a
     * field (a `<bk-input-inline editing>`). The chevron and the items stay.
     */
    editing: boolean;
    /** Where a dragged item goes on this group while the drag of the app is over it: `into`, `before` or `after`. */
    drop: "into" | "before" | "after" | undefined;
    /** Leading icon of the heading; indents the items one level under it, and makes the group one button with a flyout in the rail. */
    icon: string | undefined;
    /** Makes the heading a disclosure button that shows and hides the items. */
    collapsible: boolean;
    /** Whether a collapsible group shows its items; like `<details>`, closed unless set. Groups that are not collapsible always show them. */
    open: boolean;
    /** Rail look. Set by `<bk-nav>`; do not set it yourself. */
    collapsed: boolean;
    /** Dropdown look in a horizontal nav. Set by `<bk-nav>`; do not set it yourself. */
    horizontal: boolean;
    /** Inside another group. Set by the group itself; do not set it yourself. */
    nested: boolean;
    /** Stores `open` of a collapsible group in the app state (entry `nav-group:<persist-key>`, see `<bk-app-state>`). */
    persistKey: string | undefined;
    /** Link of the heading: the own page of the group. A collapsible group then has a separate chevron button. */
    href: string | undefined;
    /** Link target of the heading (`_blank` opens a new tab). */
    target: string | undefined;
    /** Link relation of the heading; defaults to `noopener noreferrer` with `target="_blank"`. */
    rel: string | undefined;
    /** The own page of the group is the current page (`aria-current="page"` and the selected style). Needs `href`. */
    current: boolean;
    /** Small count badge after the heading; a dot on the rail button. */
    count: string | number | undefined;
    /** The rail shows the number of `count` at the corner of the button, not a dot, as on `<bk-nav-item>`. */
    railCount: boolean;
    /** Second line of the heading, for example the state of the whole group. Not shown in a horizontal nav. */
    description: string | undefined;
    /** Accessible name of the chevron button of a linked group (default: i18n `navGroupToggle`, "{label} items"). */
    toggleLabel: string | undefined;
    /** The rail flyout or dropdown panel shows. */
    private flyout;
    private readonly key;
    private timer?;
    /** The user followed a link in the flyout (or pressed Esc): the flyout stays closed until the pointer leaves. */
    private held;
    /** Focus inside comes from the keyboard (a click also moves focus, but must not keep the flyout open). */
    private keyboard;
    private hasCurrent;
    private hasEnd;
    /** A visual in `start`: the group is a row with a picture. */
    private hasStart;
    private hasDescription;
    /** The visual, watched: the names of the items start under the name of the group, also beside a wide visual. */
    private startEl?;
    /** The group was one button of the rail at the last update. */
    private wasButton;
    private hasActions;
    private hasPanel;
    private hasItems;
    /** The pointer opened the panel (hover intent): the click that follows in the same pointer visit does not close it. */
    private hoverOpened;
    private i18n;
    private stopAnchor?;
    /** Re-renders when an item becomes current, so the rail button can show it. */
    private observer;
    /** The `open` value that the markup sets: the group returns to it when the stored entry is removed. */
    private authored?;
    private stored;
    private links;
    /** The role `listitem` and the states `collapsed`, `horizontal` and `nested`: the host has only the attributes of the app. */
    private internals;
    private popups;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    /** Rail button with a flyout instead of the heading and items. */
    private get rail();
    /** The own row of the group while the nav shows no row for its items: they are folded, or in the flyout of the rail. Else null. @internal */
    get standIn(): HTMLElement | null;
    /** The row of the group itself, without its items. @internal */
    get ownRow(): HTMLElement | null;
    /** Button plus floating panel: the rail flyout or the horizontal dropdown. */
    private get popup();
    private get hasCount();
    private get labelText();
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Half the extra width of a visual wider than the icon column goes into the padding, as in a nav item. */
    private readStart;
    private writeShift;
    /** Moves the focus to the heading: its link or its button, also as the button of the rail. A plain section heading takes no focus. */
    focus(options?: FocusOptions): void;
    /** Closes the dropdown (another group opened). */
    closeDropdown(): void;
    private onToggle;
    private later;
    /** A press outside the button and the panel closes it (light dismiss). */
    private onDocPointerDown;
    private get hovers();
    private onEnter;
    private onLeave;
    private onFocusIn;
    private onFocusOut;
    private onRailClick;
    private onButtonClick;
    /** The first element in the dropdown that can take focus, also inside open shadow roots. */
    private firstFocusable;
    private onKeydown;
    private renderPopup;
    private renderDescription;
    private get relValue();
    render(): import("lit-html").TemplateResult<1>;
    private children$;
    private onSlot;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-nav-group": BkNavGroup;
    }
}
//# sourceMappingURL=bk-nav-group.d.ts.map