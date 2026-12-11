import { LitElement, type PropertyValues } from "lit";
import "./bk-button.js";
import "./bk-icon.js";
import "../icons/set/add.js";
import "../icons/set/more-horiz.js";
import "#bk/i18n/parts/en/components/bk-tabs.js";
import "#bk/i18n/parts/de/components/bk-tabs.js";
import "#bk/i18n/parts/load/components/bk-tabs.js";
export type { TabRemoveDetail } from "./bk-tabs-item.js";
/** Detail of the `select` event: the tab the user asks for and the tab that is selected now. */
export interface TabSelectDetail {
    /** The `value` of the tab that the user chose. */
    value: string;
    /** The `value` of the tab that is selected now. */
    previous: string;
}
export type TabsVariant = "underline" | "pills";
export type TabsOrientation = "horizontal" | "vertical" | "auto";
export type TabsOverflow = "menu" | "scroll";
/**
 * Tabs with panels, following the WAI-ARIA APG Tabs pattern.
 *
 * Write them as plain markup:
 *
 * ```html
 * <bk-tabs value="a">
 *   <bk-tabs-item value="a">Overview</bk-tabs-item>
 *   <bk-tabs-item value="b" icon="settings">Settings</bk-tabs-item>
 *   <bk-tabs-panel value="a">…</bk-tabs-panel>
 *   <bk-tabs-panel value="b">…</bk-tabs-panel>
 * </bk-tabs>
 * ```
 *
 * The `<bk-tabs-item>` children are in the tab list, and the `<bk-tabs-panel>` children are below it. A tab and a
 * panel match by `value` (or by position when values are missing). The component gives each tab its state:
 * selected, the roving `tabindex`, the panel that it controls. The tab renders them inside its shadow root.
 * The component writes no attributes on the tabs. On a panel it writes `hidden` and, when the panel has none, `tabindex`.
 * Tabs without panels are a tab bar: the app shows the view of the selected tab itself (`change`). A tab bar is as tall
 * as its tabs, also in a flex column. Tabs with panels fill the height of a container that has one.
 * Keyboard: ←/→ (↑/↓ when vertical) move between tabs and wrap. Home/End move to the first and last tab.
 * The keys skip disabled tabs. With `activation="automatic"` (default), moving selects the tab. With
 * `"manual"`, Enter or Space selects it.
 *
 * `orientation="auto"` places the tabs beside the panels when the element is at least --bk-width-narrow wide,
 * and above them below that width. The keyboard model and ARIA orientation follow the visible layout.
 * Explicit `horizontal` and `vertical` keep their layout at every width.
 *
 * With `orientation="vertical"` the tabs fill the width of the list. Each tab is a grid: a `dot` is
 * first, then the icon, then the label. When one tab has a `dot`, every tab of the list reserves the column of the dot, so all labels start at the same position. The `count` is at the end of the row, so the counts are in one column.
 *
 * **Events of a switch.** When the user selects another tab (a click, the keys, the More menu), the tabs fire `select`
 * first. It is cancelable: `preventDefault()` leaves the current tab selected, for example while a form has unsaved changes.
 * Then the tabs switch and fire `change`, which is not cancelable. Setting `value` from code fires neither event.
 *
 * Tabs in a panel of other tabs keep their own look. Their `select` and `change` bubble through the outer tabs, as the
 * `change` of a field does. A listener on the outer tabs checks `event.target === event.currentTarget`.
 *
 * With `persist-key` the tabs store the tab that the user chooses in the app state (entry `tabs:<key>`, see
 * `<bk-app-state>`; persisted in localStorage by default) and select it again on load (not for link tabs, whose route decides).
 *
 * Router-driven tabs: set an `href` on the tabs and leave out the panels. The list then renders as
 * a `<nav>` of real links (the Tab key moves between them, and the selected one has
 * `aria-current="page"`). Set `value` from the route of the app.
 *
 * **Overflow**: tabs that do not fit the row (horizontal tabs) move into a "More" menu at the end of the row,
 * in order (`overflow="menu"`, the default). Choosing one selects it, and it moves into the row. The selected tab always stays in the row.
 * Arrow keys move along the tabs in the row. The More button is the next Tab stop. i18n key: `more`.
 * The entries of link tabs are links: a middle click and "Open in new tab" work, and a plain click fires `select`
 * and `navigate` on the tab, as a click in the row does.
 * With `overflow="scroll"` the row scrolls sideways instead (a swipe on a touch screen, no visible scroll bar).
 * A soft shadow is on each side that hides tabs.
 * The row scrolls the selected tab into view on the first render and on each selection. Use it on a narrow screen.
 *
 * **Closable tabs**: a `<bk-tabs-item removable>` shows a close button and fires `remove` (also on Delete). Unless a
 * listener cancels it, the tabs remove the tab and its panel and select the next tab.
 *
 * **Add button**: `addable` shows a plus button at the end of the tab bar. It fires `add` (bubbles, composed) and
 * does nothing else: the app asks for a name (a dialog), then appends a `<bk-tabs-item>` and selects it. Use it for
 * saved views of a list or documents the user opens. The button has the name from `add-label` (i18n `tabAdd`).
 *
 * @slot - `<bk-tabs-item>` and `<bk-tabs-panel>` elements (assigned automatically; no `slot` attribute needed).
 * @slot end - Content at the end of the tab bar, for example a button (set `slot="end"`).
 * @csspart bar - The bar that contains the tab list and the end slot.
 * @csspart tablist - The element with role="tablist" (a `<nav>` for link tabs).
 * @csspart more - The "More" menu of the tabs that do not fit.
 * @csspart panels - Wrapper of the panels.
 * @cssprop --bk-tabs-gap - Space between tabs (default --bk-space-1).
 * @cssprop --bk-tabs-scroll-shadow-size - With `overflow="scroll"`: width of the shadow on a side that hides tabs (default --bk-space-4).
 * @cssprop --bk-tabs-scroll-shadow-color - With `overflow="scroll"`: colour of that shadow (default --bk-shadow-edge).
 * @cssprop --bk-tabs-more-gap - Space between the tabs and the "More" menu (default --bk-space-cluster).
 * @csspart add - The add button of `addable` tabs.
 * @cssprop --bk-tabs-add-size - Size of the add button (default the tab height of the size).
 * @cssprop --bk-tabs-add-fg - Colour of the add icon (default --bk-text-muted).
 * @cssprop --bk-tabs-add-hover-bg - Background of the add button on hover (default --bk-hover).
 * @cssprop --bk-tabs-add-radius - Corner radius of the add button (default --bk-radius-sm).
 * @cssprop --bk-tabs-close-* - Close button of a removable tab, see `<bk-tabs-item>`.
 * @cssprop --bk-tabs-border - Colour of the line under (beside, when vertical) the tabs in the underline variant (default --bk-line).
 * @cssprop --bk-tabs-border-width - Width of that line (default --bk-border-width).
 * @cssprop --bk-tabs-indicator - Colour of the selected tab's bar (default --bk-accent-solid).
 * @cssprop --bk-tabs-indicator-width - Thickness of that bar (default --bk-indicator-width).
 * @cssprop --bk-tabs-tab-height-{sm|md|lg} - Tab height per size (default --bk-control-sm / --bk-control-md / --bk-control-lg).
 * @cssprop --bk-tabs-tab-padding-{sm|md|lg} - Inline padding of a tab per size (default --bk-space-2 / --bk-space-3 / --bk-space-4).
 * @cssprop --bk-tabs-tab-font-size-{sm|md|lg} - Tab text size per size (default --bk-type-small / --bk-type-body / --bk-type-lead).
 * @cssprop --bk-tabs-tab-gap - Space between icon, label and count (default --bk-space-2).
 * @cssprop --bk-tabs-tab-font-weight - Tab text weight (default --bk-control-weight, else --bk-weight-medium).
 * @cssprop --bk-tabs-tab-radius - Tab corner radius in the underline variant (default --bk-radius-sm).
 * @cssprop --bk-tabs-tab-fg - Tab text colour (default --bk-text-muted).
 * @cssprop --bk-tabs-tab-icon-color - Tab icon colour (default: the text colour).
 * @cssprop --bk-tabs-tab-hover-fg - Tab text colour on hover (default --bk-text).
 * @cssprop --bk-tabs-tab-hover-bg - Tab hover background (default --bk-hover).
 * @cssprop --bk-tabs-tab-pressed-bg - Tab background while pressed (default --bk-pressed).
 * @cssprop --bk-tabs-tab-selected-fg - Selected tab text colour in the underline variant (default --bk-text).
 * @cssprop --bk-tabs-pill-bg - Selected tab background in the pills variant (default --bk-accent-soft).
 * @cssprop --bk-tabs-pill-fg - Selected tab text colour in the pills variant (default --bk-accent-text).
 * @cssprop --bk-tabs-pill-radius - Tab corner radius in the pills variant (default --bk-radius-md).
 * @cssprop --bk-tabs-count-bg - Count badge background (default --bk-count-bg).
 * @cssprop --bk-tabs-count-fg - Count badge text colour (default --bk-count-fg).
 * @cssprop --bk-tabs-count-selected-bg - Count badge background on the selected tab (default --bk-count-selected-bg).
 * @cssprop --bk-tabs-count-selected-fg - Count badge text colour on the selected tab (default --bk-count-selected-fg).
 * @cssprop --bk-tabs-vertical-min - Minimum element width for vertical tabs with orientation="auto" (default --bk-width-narrow).
 * @cssprop --bk-tabs-panel-padding - Panel padding (default --bk-space-4 on the side facing the tabs).
 * @fires {CustomEvent<TabSelectDetail>} select - Before the user selects another tab (click or keys); `detail` is `{ value, previous }`. Bubbles, composed, cancelable: `preventDefault()` leaves the current tab selected, for example to confirm unsaved changes first.
 * @fires {Event} change - After the user selects another tab (or the selected tab is removed and a neighbour becomes selected); read `event.target.value`. Not cancelable: cancel `select` to leave the current tab selected.
 * @fires {Event} add - The user presses the add button of `addable` tabs. Bubbles, composed.
 * @fires {CustomEvent<TabRemoveDetail>} remove - From a `removable` tab, see `<bk-tabs-item>`. Bubbles, composed, cancelable.
 *
 * @keyboard ←, → - Move to the previous or next tab (↑, ↓ when vertical); wraps.
 * @keyboard Home, End - Move to the first or last tab.
 * @keyboard Enter, Space - Select the focused tab (`activation="manual"`).
 * @keyboard Tab - Move from the tab list into the panel.
 * @keyboard Delete - Remove a `removable` tab (fires a cancelable `remove`).
 * @a11y WAI-ARIA APG tabs: a `tablist` of `tab` elements with a roving `tabindex`; each tab controls its `tabpanel` (`aria-controls`, `aria-labelledby`). Link tabs are a `<nav>` of links with `aria-current="page"`.
 * @tag bk-tabs
 */
export declare class BkTabs extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        value: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        activation: {};
        label: {};
        persistKey: {
            attribute: string;
        };
        addable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        addLabel: {
            attribute: string;
        };
        overflow: {
            reflect: boolean;
            useDefault: boolean;
        };
        overflowed: {
            state: boolean;
        };
        menuOpen: {
            state: boolean;
        };
        autoVertical: {
            state: boolean;
        };
    };
    /** Value of the selected tab. Defaults to the first enabled tab. */
    value: string;
    /** `underline` (default) or `pills`. */
    variant: TabsVariant;
    /** `sm`, `md` (default) or `lg`: height, padding, text and icon size of the tabs. */
    size: "sm" | "md" | "lg";
    /** `horizontal` (default), `vertical` (beside the panels), or `auto` (vertical when wide, horizontal when narrow). */
    orientation: TabsOrientation;
    /** `automatic` (default): arrow keys select. `manual`: arrow keys only move focus, Enter/Space select. */
    activation: "automatic" | "manual";
    /** Accessible name of the tab list (or of the `<nav>` for link tabs). */
    label: string | undefined;
    /** Stores the selected tab in the app state (entry `tabs:<persist-key>`, see `<bk-app-state>`). */
    persistKey: string | undefined;
    /** Shows an add button at the end of the tab bar that fires `add`. */
    addable: boolean;
    /** Name of the add button (default: i18n `tabAdd`). */
    addLabel: string | undefined;
    /** What happens with tabs that do not fit the row: `menu` (default) moves them into a "More" menu, `scroll` scrolls the row. */
    overflow: TabsOverflow;
    private overflowed;
    /** The "More" menu is open: its entries stay as they are until it closes. */
    private menuOpen;
    /** The entries of the open "More" menu. */
    private menuTabs;
    /** The tab with the roving tabindex while the focus moves without a selection (manual activation). */
    private stopKey;
    /** overflow="scroll" showed the selected tab once (the first render). */
    private revealed;
    private readonly internals;
    private i18n;
    private autoVertical;
    private get vertical();
    private automaticLayout;
    private resizer;
    /** The sizes of the row, read when one of them changes. `willUpdate` computes `overflowed` from them. */
    private sizes?;
    private tabs;
    private panels;
    private others;
    private ends;
    /** persist-key whose stored value was already applied. */
    private restored;
    /** The `value` that the markup sets ("" = the first tab): the tabs return to it when the stored entry is removed. */
    private authored?;
    private stored;
    private observer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** True when the tabs are links (router-driven) rather than ARIA tabs. */
    private get linkMode();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** `updateComplete` includes the load of the "More" menu while tabs do not fit. */
    protected getUpdateComplete(): Promise<boolean>;
    protected updated(changed: PropertyValues): void;
    /** Gives each tab its state: selected, Tab stop, its panel, in the "More" menu. */
    private syncTabs;
    /** overflow="scroll": scrolls the row so that the selected tab is in view. Runs on the first render, a selection and an orientation change. */
    private revealSelected;
    /** The direct-child tab an event target is in, if any. */
    private tabFrom;
    /** Selects a tab after the cancelable `select`. Returns false when a listener cancelled it. */
    private select;
    /** Find-in-page or a #fragment found text in a closed panel: the component selects its tab (fires `change`). */
    private onFound;
    private onClick;
    private onKeydown;
    private onFocusout;
    /** Reads the sizes of the row (in the callback of the resize observer, not during an update). */
    private measure;
    /** The tabs that do not fit the row and go into the "More" menu. The selected tab stays in the row. */
    private overflowFor;
    /** The width of the tabs in the "More" menu, with their gaps: the row asks for this room in addition. */
    private overflowWidth;
    /** The tab of an entry of the "More" menu. */
    private tabOfEntry;
    /**
     * A click on the link of an entry (capture phase, before the link fires `navigate`): a plain click selects the tab
     * first, as in the row. A cancelled `select` stops the link. A modified click opens the link elsewhere and selects nothing.
     */
    private onMoreClick;
    /** The link of an entry fires `navigate`: the tabs fire it on the tab, as a click in the row does. */
    private onMoreNavigate;
    private onMoreSelect;
    /** The open menu keeps its entries: a click on an entry ends on the element (and the link) that the user chose. */
    private onMoreOpen;
    /** After the click that closed the menu (and the link that it follows), the entries follow the row again. */
    private onMoreClose;
    private onRemove;
    /** Removes a tab and its panel. When the removed tab was selected, its neighbour becomes selected. */
    private removeTab;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tabs": BkTabs;
    }
}
//# sourceMappingURL=bk-tabs.d.ts.map