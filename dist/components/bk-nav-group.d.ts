import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "../icons/set/chevron-down.js";
import "../icons/set/group.js";
import "../icons/set/label.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * A labelled section of a `<bk-nav>`, holding `<bk-nav-item>`s.
 *
 * ```html
 * <bk-nav-group label="Projects" icon="folder" collapsible open>
 *   <bk-nav-item href="/p/alpha">Alpha</bk-nav-item>
 * </bk-nav-group>
 * ```
 *
 * Without `collapsible` the label is a plain section heading. With it, the label becomes a
 * disclosure button (`aria-expanded`, chevron) that shows and hides the items; `open` is the state.
 * With an `icon` the heading looks like a nav item and the group indents the items one level under it,
 * with a guide line (a tree); without one, items line up with the other items.
 *
 * In the collapsed rail:
 * - A group without an icon is a section: its heading turns into a thin divider and its items show
 *   as icons with tooltips.
 * - A group with an icon becomes one rail button. Its items open in a flyout beside it, with the
 *   group's name on top: after the pointer rests on the button a moment, when keyboard focus
 *   reaches it, or on click/tap. The flyout closes when the pointer leaves (with a short grace to
 *   cross the gap), when keyboard focus leaves, on Esc (focus returns to the button), and after the
 *   user follows a link in it (until the pointer has left). Tab moves from the button into the
 *   flyout's links. The button looks current when one of its items is.
 *
 * Styled by the `--bk-nav-*` tokens documented on `<bk-nav>`.
 *
 * In a horizontal nav the group is a dropdown: a button (label, chevron, `aria-expanded`) opens a
 * panel with its items below it, the APG disclosure-navigation pattern. The panel opens when the pointer
 * rests on the button. A click, Enter or Space toggles it. A click right after the hover opened it keeps it
 * open. ArrowDown opens it and moves focus to its first link. Esc (focus returns to the button), a press
 * outside, Tab out of it or following a link closes it. The button shows the mark of the current item when
 * one of its items is current. With `href` the name is a link to the group's page, a normal tab stop, and a
 * separate chevron button after it opens the panel.
 *
 * With `href` the heading is a link to the group's own page (`current` marks it, like an item).
 * A collapsible group then gets a separate chevron button for its items. A click on the name goes
 * to the page and the chevron only opens and closes. `count` or the `end` slot show after the name (a
 * status dot, a count): the app decides what a closed group summarises. In the rail a count shows as
 * a dot on the rail button. The `actions` slot holds small buttons (rename, delete) that show while
 * the pointer is on the heading or focus is in it, and always on touch screens.
 *
 * Groups nest: a `<bk-nav-group>` inside another one is a sub-tree, indented one more level under
 * a parent with an icon. A nested collapsible group is always a row of that tree: its heading
 * looks like a nav item and, without an icon, its chevron leads in the icon column, with or
 * without `href`, so all groups of one tree line up. Its items line up under its heading: their icons
 * (a status dot, say) in the chevron's column, their names under the group's name. In the collapsed rail the outer group with an icon is one rail button, and
 * its flyout shows the whole tree (nested groups open and close in it as usual).
 *
 * **Rename in place:** set `editing` and put a `<bk-input-inline editing>` in the `label` slot; the
 * heading is plain content meanwhile (no link, no button), the chevron and the items stay.
 *
 * **Drag and drop:** rows drag as links do; the app reads the drag and sets `drop` (`into`,
 * `before`, `after`) on the group or item the pointer is over, which shows where it lands.
 *
 * **Mega menu:** in a horizontal nav, content in the `panel` slot (a `<bk-grid>` of `<bk-item>` links, a
 * featured card, an image) replaces the plain list of links with a wide panel. The panel opens when the
 * pointer rests on the button (or on click, Enter or Space) and follows the APG disclosure-navigation
 * model: Esc closes it and returns focus to the button, Tab walks through its links. While one panel is
 * open, moving to another button opens that panel at once and closes the first (one panel is open at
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
 * With `persist-key` the group keeps the open state that the user chose in the app state (entry `nav-group:<key>`,
 * see `<bk-app-state>`; localStorage by default).
 *
 * @slot - `<bk-nav-item>` and nested `<bk-nav-group>` elements.
 * @slot panel - Rich content of the dropdown panel in a horizontal nav (a mega menu); a sub-tree in a drawer. Used together with or instead of the items.
 * @slot label - Rich label instead of the `label` attribute.
 * @slot end - Trailing content of the heading (a status dot, a count); `count` is a shorthand for a count badge here.
 * @slot actions - Small buttons for the group (rename, delete), shown on hover and focus of the heading.
 * @csspart heading - The heading (a `<button>` when collapsible or in the rail).
 * @csspart items - The list of items.
 * @csspart toggle - The chevron button of a group with `href` (collapsible, or in a horizontal nav).
 * @csspart count - The count badge.
 * @csspart flyout - The flyout panel in the collapsed rail, or the dropdown panel in a horizontal nav.
 * @csspart panel - The wrapper of the `panel` slot.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes a collapsible group. Does not bubble, like the native `toggle` of `<details>`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. Bubbles, composed; cancelable: `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-nav-group
 * @keyboard Enter, Space - Open or close the dropdown of a group in a horizontal nav (on the button or the chevron).
 * @keyboard ArrowDown - Open the dropdown of a group in a horizontal nav and move focus to its first link.
 * @keyboard Escape - Close the flyout or the dropdown and return focus to its button.
 */
export declare class BkNavGroup extends LitElement {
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
     * The heading is being renamed: it is no link or button meanwhile, so the `label` slot can hold a
     * field (a `<bk-input-inline editing>`). The chevron and the items stay.
     */
    editing: boolean;
    /** Where a dragged thing would land on this group while the app's drag is over it: `into`, `before` or `after`. */
    drop: "into" | "before" | "after" | undefined;
    /** Leading icon of the heading; indents the items one level under it, and makes the group one button with a flyout in the rail. */
    icon: string | undefined;
    /** Makes the heading a disclosure button that shows and hides the items. */
    collapsible: boolean;
    /** Whether a collapsible group shows its items; like `<details>`, closed unless set. Groups that aren't collapsible always show them. */
    open: boolean;
    /** Rail look. Set by `<bk-nav>`; don't set it yourself. */
    collapsed: boolean;
    /** Dropdown look in a horizontal nav. Set by `<bk-nav>`; don't set it yourself. */
    horizontal: boolean;
    /** Inside another group. Set by the group itself; don't set it yourself. */
    nested: boolean;
    /** Remembers `open` of a collapsible group in the app state (entry `nav-group:<persist-key>`, see `<bk-app-state>`). */
    persistKey: string | undefined;
    /** Link of the heading: the group's own page. A collapsible group gets a separate chevron button. */
    href: string | undefined;
    /** Link target of the heading (`_blank` opens a new tab). */
    target: string | undefined;
    /** Link relation of the heading; defaults to `noopener noreferrer` with `target="_blank"`. */
    rel: string | undefined;
    /** The group's own page is the one you are on (`aria-current="page"` and the selected style). Needs `href`. */
    current: boolean;
    /** Small count badge after the heading; a dot on the rail button. */
    count: string | number | undefined;
    /** Accessible name of the chevron button of a linked group (default: i18n `navGroupToggle`, "{label} items"). */
    toggleLabel: string | undefined;
    /** The rail flyout / dropdown panel is showing. */
    private flyout;
    private readonly key;
    private timer?;
    /** The user followed a link in the flyout (or pressed Esc): it stays closed until the pointer has left. */
    private held;
    /** Focus inside came from the keyboard (a click focuses too, but shouldn't keep the flyout open). */
    private keyboard;
    private hasCurrent;
    private hasEnd;
    private hasActions;
    private hasPanel;
    private hasItems;
    /** The pointer opened the panel (hover intent): the click that follows in the same pointer visit keeps it open. */
    private hoverOpened;
    private i18n;
    private stopAnchor?;
    /** Re-renders when an item becomes current, so the rail button can show it. */
    private observer;
    /** The `open` value that the markup sets: the group goes back to it when the stored entry goes away. */
    private authored?;
    private stored;
    private links;
    /** The role `listitem` and the states `collapsed`, `horizontal` and `nested`: the host keeps only the attributes of the app. */
    private internals;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    /** Rail button with a flyout instead of the heading and items. */
    private get rail();
    /** Button plus floating panel: the rail flyout or the horizontal dropdown. */
    private get popup();
    private get hasCount();
    private get labelText();
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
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
    private get relValue();
    render(): import("lit-html").TemplateResult<1>;
    private onSlot;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-nav-group": BkNavGroup;
    }
}
//# sourceMappingURL=bk-nav-group.d.ts.map