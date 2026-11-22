import { LitElement, type PropertyValues } from "lit";
export type TabsVariant = "underline" | "pills";
export type TabsOrientation = "horizontal" | "vertical";
/**
 * Tabs following the WAI-ARIA APG Tabs pattern, from plain markup:
 *
 * ```html
 * <bk-tabs value="a">
 *   <bk-tab value="a">Overview</bk-tab>
 *   <bk-tab value="b" icon="settings">Settings</bk-tab>
 *   <bk-tab-panel value="a">…</bk-tab-panel>
 *   <bk-tab-panel value="b">…</bk-tab-panel>
 * </bk-tabs>
 * ```
 *
 * The `<bk-tab>` children go into the tab list, the `<bk-tab-panel>` children below it; a tab and a
 * panel belong together by `value` (or by position when values are missing). Ids,
 * `aria-controls`/`aria-labelledby`, `aria-selected` and the roving `tabindex` are wired up for
 * you. Keyboard: ←/→ (↑/↓ when vertical) move between tabs and wrap, Home/End jump to the ends,
 * disabled tabs are skipped. With `activation="automatic"` (default) moving selects; with
 * `"manual"` Enter or Space selects.
 *
 * With `persist-key` the tab the user chose is kept in the app state (entry `tabs:<key>`, see
 * `<bk-app>`; persisted in localStorage by default) and selected again on load (not for link tabs, whose route decides).
 *
 * Router-driven tabs: give the tabs an `href` and leave out the panels. The list then renders as
 * a `<nav>` of real links (Tab key moves between them, the selected one gets
 * `aria-current="page"`); set `value` from your route.
 *
 * @slot - `<bk-tab>` and `<bk-tab-panel>` elements (assigned automatically; no `slot` attribute needed).
 * @slot end - Content at the end of the tab bar, e.g. a button (set `slot="end"`).
 * @csspart bar - The bar holding the tab list and the end slot.
 * @csspart tablist - The element with role="tablist" (a `<nav>` for link tabs).
 * @csspart panels - Wrapper of the panels.
 * @cssprop --bk-tabs-gap - Space between tabs (default --bk-space-1).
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
 * @cssprop --bk-tabs-panel-padding - Panel padding (default --bk-space-4 on the side facing the tabs).
 * @fires change - When the user selects another tab; read `event.target.value`.
 *
 * @tag bk-tabs
 */
export declare class BkTabs extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        value: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
        };
        size: {
            reflect: boolean;
        };
        orientation: {
            reflect: boolean;
        };
        activation: {};
        label: {};
        persistKey: {
            attribute: string;
        };
    };
    /** Value of the selected tab. Defaults to the first enabled tab. */
    value: string;
    /** `underline` (default) or `pills`. */
    variant: TabsVariant;
    /** `sm`, `md` (default) or `lg`: height, padding, text and icon size of the tabs. */
    size: "sm" | "md" | "lg";
    /** `horizontal` (default) or `vertical` (tabs in a column beside the panels). */
    orientation: TabsOrientation;
    /** `automatic` (default): arrow keys select. `manual`: arrow keys only move focus, Enter/Space select. */
    activation: "automatic" | "manual";
    /** Accessible name of the tab list (or of the `<nav>` for link tabs). */
    label: string | undefined;
    /** Remembers the selected tab in the app state (entry `tabs:<persist-key>`, see `<bk-app>`). */
    persistKey: string | undefined;
    private tabs;
    private panels;
    private others;
    private ends;
    private readonly key;
    /** persist-key whose stored value was already applied. */
    private restored;
    /** `value` as the markup set it ("" = the first tab): back to it when the stored entry is removed. */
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
    protected updated(changed: PropertyValues): void;
    /** The direct-child tab an event target is in, if any. */
    private tabFrom;
    private select;
    private onClick;
    private onKeydown;
    private onFocusout;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tabs": BkTabs;
    }
}
//# sourceMappingURL=bk-tabs.d.ts.map