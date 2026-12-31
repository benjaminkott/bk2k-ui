import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../internal/define.js";
import { containsDeep, deepActiveElement } from "../internal/anchor.js";
import { emit, emitDetail } from "../internal/events.js";
import { navigateClick, type NavigateDetail } from "../internal/link.js";
import { LocalizeController } from "../i18n.js";
import { StateController } from "../internal/state.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-tabs.js";
import { base, interactive } from "../internal/styles.js";
import { BkTabsItem } from "./bk-tabs-item.js";
import { BkTabsPanel } from "./bk-tabs-panel.js";
import type { MenuSelectDetail } from "./bk-menu.js";
import type { BkMenuItem } from "./bk-menu-item.js";
import "./bk-button.js";
import "./bk-icon.js";
import { LayoutController } from "../internal/layout.js";
import { mutationObserver, resizeObserver, lightDom } from "../internal/server.js";
import { styleMap } from "../internal/style-map.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/add.js";
import "../icons/set/more-horiz.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-tabs.js";
import "#bk/i18n/parts/de/components/bk-tabs.js";
import "#bk/i18n/parts/load/components/bk-tabs.js";
// end of texts

/** The "More" menu loads when tabs do not fit in the row (`overflow="menu"`). */
const moreParts = new LateLoad(lateParts, "bk-menu", "bk-menu-item");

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

const keyOf = (el: BkTabsItem | BkTabsPanel, i: number) => el.value || String(i);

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
 * @cssprop --bk-tabs-scroll-fade-size - With `overflow="scroll"`: width of the fade on a side that hides tabs (default --bk-space-8).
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
export class BkTabs extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, slotAssignment: "manual" };

  static properties = {
    value: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    orientation: { reflect: true, useDefault: true },
    activation: {},
    label: {},
    persistKey: { attribute: "persist-key" },
    addable: { type: Boolean, reflect: true },
    addLabel: { attribute: "add-label" },
    overflow: { reflect: true, useDefault: true },
    overflowed: { state: true },
    menuOpen: { state: true },
    autoVertical: { state: true },
  };

  /** Value of the selected tab. Defaults to the first enabled tab. */
  declare value: string;
  /** `underline` (default) or `pills`. */
  declare variant: TabsVariant;
  /** `sm`, `md` (default) or `lg`: height, padding, text and icon size of the tabs. */
  declare size: "sm" | "md" | "lg";
  /** `horizontal` (default), `vertical` (beside the panels), or `auto` (vertical when wide, horizontal when narrow). */
  declare orientation: TabsOrientation;
  /** `automatic` (default): arrow keys select. `manual`: arrow keys only move focus, Enter/Space select. */
  declare activation: "automatic" | "manual";
  /** Accessible name of the tab list (or of the `<nav>` for link tabs). */
  declare label: string | undefined;
  /** Stores the selected tab in the app state (entry `tabs:<persist-key>`, see `<bk-app-state>`). */
  declare persistKey: string | undefined;

  /** Shows an add button at the end of the tab bar that fires `add`. */
  declare addable: boolean;
  /** Name of the add button (default: i18n `tabAdd`). */
  declare addLabel: string | undefined;
  /** What happens with tabs that do not fit the row: `menu` (default) moves them into a "More" menu, `scroll` scrolls the row. */
  declare overflow: TabsOverflow;
  private declare overflowed: BkTabsItem[];
  /** The "More" menu is open: its entries stay as they are until it closes. */
  private declare menuOpen: boolean;
  /** The entries of the open "More" menu. */
  private menuTabs: BkTabsItem[] = [];
  /** The tab with the roving tabindex while the focus moves without a selection (manual activation). */
  private stopKey: string | undefined;
  /** overflow="scroll" showed the selected tab once (the first render). */
  private revealed = false;
  private readonly internals = this.attachInternals();
  private i18n = new LocalizeController(this);
  private declare autoVertical: boolean;
  private get vertical() { return this.orientation === "vertical" || this.orientation === "auto" && this.autoVertical; }
  private automaticLayout = new LayoutController(this, () => {
    const probe = this.renderRoot.querySelector<HTMLElement>(".orientation-probe");
    const vertical = !!probe && this.clientWidth >= probe.getBoundingClientRect().width;
    return () => { this.autoVertical = vertical; };
  });
  private resizer = resizeObserver(() => {
    this.measure();
    if (this.orientation === "auto") this.automaticLayout.request();
  });
  /** The sizes of the row, read when one of them changes. `willUpdate` computes `overflowed` from them. */
  private sizes?: { room: number; more: number; gap: number; widths: Map<BkTabsItem, number> };
  private tabs: BkTabsItem[] = [];
  private panels: BkTabsPanel[] = [];
  private others: Element[] = [];
  private ends: Element[] = [];
  /** persist-key whose stored value was already applied. */
  private restored: string | undefined;
  /** The `value` that the markup sets ("" = the first tab): the tabs return to it when the stored entry is removed. */
  private authored?: string;
  private stored = new StateController<string>(this, () => !this.linkMode && this.persistKey && `tabs:${this.persistKey}`, {
    onChange: (v) => {
      this.authored ??= this.value;
      if (v === undefined) this.value = this.authored;
      else if (typeof v === "string" && this.tabs.some((t, i) => !t.disabled && keyOf(t, i) === v)) this.value = v;
    },
  });
  private observer = mutationObserver((records) => {
    if (records.some((r) => r.type === "childList" || (r.target as Element).parentElement === this)) this.requestUpdate();
  });

  constructor() {
    super();
    this.value = "";
    this.variant = "underline";
    this.size = "md";
    this.orientation = "horizontal";
    this.autoVertical = false;
    this.activation = "automatic";
    this.overflowed = [];
    this.menuOpen = false;
    this.overflow = "menu";
    this.addable = false;
    this.addEventListener("remove", this.onRemove);
    this.addEventListener("click", this.onClick);
    this.addEventListener("beforematch", this.onFound);
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusout", this.onFocusout);
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "href", "disabled", "slot", "dot"] });
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    this.resizer.disconnect();
  }

  /** True when the tabs are links (router-driven) rather than ARIA tabs. */
  private get linkMode() {
    return this.tabs.some((t) => !!t.href);
  }

  static styles = [base, interactive, scrollEdgeStyles, css`
    .orientation-window { position: absolute; inline-size: 0; block-size: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
    .orientation-probe { display: block; inline-size: var(--bk-tabs-vertical-min, var(--bk-width-narrow)); block-size: 0; }
    /* In a container with a height (a bk-pane) the tabs fill it and hand the rest to the selected panel; otherwise as tall as their content. */
    :host {
      display: flex; flex-direction: column; block-size: 100%; min-height: 0;
      --_bk-tabs-panel-padding: var(--bk-space-4) 0 0;
      /* The variables of one orientation or variant start empty: tabs in a panel of other tabs do not inherit them. */
      --_bk-tab-indicator-block: initial; --_bk-tab-indicator-inline: initial; --_bk-tab-indicator-display: initial;
      --_bk-tab-justify: initial; --_bk-tab-display: initial; --_bk-tab-columns: initial; --_bk-tab-row: initial;
      --_bk-tab-col-mark: initial; --_bk-tab-col-start: initial; --_bk-tab-col-label: initial; --_bk-tab-col-end: initial;
      --_bk-tab-mark-gap: initial; --_bk-tab-column-gap: initial; --_bk-tab-dot-gap: initial;
      --_bk-tab-radius: initial; --_bk-tab-radius-es: initial; --_bk-tab-radius-ee: initial; --_bk-tab-radius-se: initial;
      --_bk-tab-bg-selected: initial; --_bk-tab-fg-selected: initial;
      --_bk-tab-indicator-inset: auto 0 0 0;
      --_bk-tab-indicator-scale: 0.4 1;
      --_bk-tab-h: var(--bk-tabs-tab-height-md, var(--bk-control-md));
      --_bk-tab-px: var(--bk-tabs-tab-padding-md, var(--bk-space-3));
      --_bk-tab-fs: var(--bk-tabs-tab-font-size-md, var(--bk-type-body));
      --_bk-tab-icon: var(--bk-control-icon-md);
    }
    :host([size="sm"]) {
      --_bk-tab-h: var(--bk-tabs-tab-height-sm, var(--bk-control-sm));
      --_bk-tab-px: var(--bk-tabs-tab-padding-sm, var(--bk-space-2));
      --_bk-tab-fs: var(--bk-tabs-tab-font-size-sm, var(--bk-type-small));
      --_bk-tab-icon: var(--bk-control-icon-sm);
    }
    :host([size="lg"]) {
      --_bk-tab-h: var(--bk-tabs-tab-height-lg, var(--bk-control-lg));
      --_bk-tab-px: var(--bk-tabs-tab-padding-lg, var(--bk-space-4));
      --_bk-tab-fs: var(--bk-tabs-tab-font-size-lg, var(--bk-type-lead));
      --_bk-tab-icon: var(--bk-control-icon-lg);
    }
    /* The basis auto (here, on the panels and on the selected panel) keeps the height of the content in a popover or a
       dialog: there WebKit 26.0 resolves the basis 0% to 0. */
    .tabs { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; }
    .bar {
      position: relative; display: flex; align-items: center; gap: var(--bk-space-cluster); min-width: 0;
      box-shadow: inset 0 calc(-1 * var(--bk-tabs-border-width, var(--bk-border-width))) 0 var(--bk-tabs-border, var(--bk-line));
    }
    .list {
      display: flex; flex: 1; min-width: 0; gap: var(--bk-tabs-gap, var(--bk-space-1));
      position: relative; overflow-x: hidden;
    }
    /* A tab that does not fit leaves the row but keeps its size, so the row can measure it. */
    /* The sizer has the width of the tabs in the "More" menu, but it can shrink to nothing. So the row still asks for
       the room of all tabs: a parent that takes the size of its content (the actions of a card) gives it, and the tabs
       come back. */
    .sizer { flex: 0 1 auto; inline-size: var(--_bk-tabs-sizer, 0px); min-width: 0; visibility: hidden; }
    /* overflow="scroll": the row scrolls sideways, without a visible scroll bar. */
    :host([overflow="scroll"]:not(:state(vertical))) .list {
      overflow-x: auto; scrollbar-width: none; overscroll-behavior-inline: contain; scroll-snap-type: inline proximity;
    }
    :host([overflow="scroll"]) ::slotted(bk-tabs-item) { scroll-snap-align: start; }
    /* Only a row that scrolls fades at its edges: the mask would clip the focus ring of a tab at the edge. */
    :host(:not([overflow="scroll"])) .list, :host(:state(vertical)) .list { mask-image: none; }
    .track {
      position: relative; display: flex; flex: 1; min-width: 0;
      --_bk-scroll-edges-size: var(--bk-tabs-scroll-fade-size, var(--bk-space-8));
    }
    :host([overflow="scroll"]) .more { display: none; }
    .more { flex: none; display: flex; align-items: center; margin-inline-start: calc(var(--bk-tabs-more-gap, var(--bk-space-cluster)) - var(--bk-space-cluster)); }
    /* Until bk-menu loads, only its trigger shows: the entries are not text in the row. */
    .more:not(:defined) > :not([slot="trigger"]) { display: none; }
    .more.off { position: absolute; inset-block-start: 0; inset-inline-end: 0; visibility: hidden; pointer-events: none; }
    :host(:state(vertical)) .more { display: none; }
    .end { display: flex; align-items: center; gap: var(--bk-space-cluster); flex: none; }
    .add {
      flex: none; display: inline-grid; place-items: center; inline-size: var(--bk-tabs-add-size, var(--_bk-tab-h)); block-size: var(--bk-tabs-add-size, var(--_bk-tab-h));
      padding: 0; margin: 0; border: 0; background: none; font: inherit; color: var(--bk-tabs-add-fg, var(--bk-text-muted));
      border-radius: var(--bk-tabs-add-radius, var(--bk-radius-sm));
      --_bk-interactive-hover: var(--bk-tabs-add-hover-bg, var(--bk-hover)); --_bk-interactive-pressed: var(--bk-tabs-tab-pressed-bg, var(--bk-pressed));
      --bk-icon-size: var(--_bk-tab-icon);
    }
    .panels { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; min-height: 0; }
    /* A tab bar (no panels) does not fill the height of its container: in a flex column it leaves the room to the view. */
    :host(:state(bar)) { block-size: auto; flex: none; }
    /* Only the selected panel takes the rest. A closed panel (hidden="until-found") stays in the flow and has no height. */
    .panels ::slotted(bk-tabs-panel:not([hidden])) { flex: 1 1 auto; min-height: 0; }

    :host(:state(vertical)) {
      --_bk-tabs-panel-padding: 0 0 0 var(--bk-space-5);
      --_bk-tab-indicator-inset: 0 0 0 auto;
      --_bk-tab-indicator-block: auto;
      --_bk-tab-indicator-inline: var(--bk-tabs-indicator-width, var(--bk-indicator-width));
      --_bk-tab-indicator-scale: 1 0.4;
      --_bk-tab-justify: flex-start;
      /* The tab is a grid: mark, start, label, end. The end column lines up in the list. */
      --_bk-tab-display: grid;
      --_bk-tab-columns: auto auto minmax(0, 1fr) auto;
      --_bk-tab-row: 1;
      --_bk-tab-col-mark: 1;
      --_bk-tab-col-start: 2;
      --_bk-tab-col-label: 3;
      --_bk-tab-col-end: 4;
      --_bk-tab-mark-gap: var(--bk-tabs-tab-gap, var(--bk-space-2));
      --_bk-tab-column-gap: 0;
    }
    :host(:state(vertical):state(dots)) {
      --_bk-tab-columns: calc(var(--bk-tabs-dot-size, var(--bk-space-2)) + var(--bk-tabs-tab-gap, var(--bk-space-2))) auto minmax(0, 1fr) auto;
      --_bk-tab-dot-gap: 0;
    }
    :host(:state(vertical):dir(rtl)) { --_bk-tabs-panel-padding: 0 var(--bk-space-5) 0 0; --_bk-tab-indicator-inset: 0 auto 0 0; }
    :host(:not([variant="pills"])) { --_bk-tab-radius-es: 0; --_bk-tab-radius-ee: 0; }
    :host(:not([variant="pills"]):state(vertical)) { --_bk-tab-radius-es: initial; --_bk-tab-radius-se: 0; }
    :host(:state(vertical)) .tabs { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; }
    :host(:state(vertical)) .bar {
      flex-direction: column; align-items: stretch; box-shadow: none;
      border-inline-end: var(--bk-tabs-border-width, var(--bk-border-width)) solid var(--bk-tabs-border, var(--bk-line));
    }
    :host(:state(vertical)) .list { flex-direction: column; overflow: visible; }
    :host(:state(vertical)) .end { flex-direction: column; align-items: stretch; }

    :host([variant="pills"]) {
      --_bk-tab-indicator-display: none;
      --_bk-tab-radius: var(--bk-tabs-pill-radius, var(--bk-radius-md));
      --_bk-tab-bg-selected: var(--bk-tabs-pill-bg, var(--bk-accent-soft));
      --_bk-tab-fg-selected: var(--bk-tabs-pill-fg, var(--bk-accent-text));
    }
    :host([variant="pills"]) .bar { box-shadow: none; border: 0; }
    :host([variant="pills"]:state(vertical)) { --_bk-tabs-panel-padding: 0 0 0 var(--bk-space-4); }
    @media (forced-colors: active) {
      .bar { border-block-end: var(--bk-border-width) solid CanvasText; }
      :host([variant="pills"]) .bar { border: 0; }
    }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.internals.states[this.vertical ? "add" : "delete"]("vertical");
    // Read the children (light DOM, no writes here) and settle on a valid value.
    this.tabs = [];
    this.panels = [];
    this.others = [];
    this.ends = [];
    for (const el of lightDom(this)?.children ?? []) {
      if (el.getAttribute("slot") === "end") this.ends.push(el);
      else if (el instanceof BkTabsItem) this.tabs.push(el);
      else if (el instanceof BkTabsPanel) this.panels.push(el);
      else this.others.push(el);
    }
    // Tabs without panels are a tab bar: the app shows the view itself. The bar is as tall as its tabs.
    if (lightDom(this)) this.internals.states[this.panels.length ? "delete" : "add"]("bar");
    // A vertical list with a dotted tab reserves the column of the dot in every tab (labels start at one x).
    this.internals.states[this.tabs.some((t) => t.dot || t.hasAttribute("dot")) ? "add" : "delete"]("dots");
    const enabled = this.tabs.filter((t) => !t.disabled);
    if (this.persistKey && this.persistKey !== this.restored && this.tabs.length && !this.linkMode) {
      this.restored = this.persistKey;
      const stored = this.stored.value;
      if (typeof stored === "string" && enabled.some((t) => keyOf(t, this.tabs.indexOf(t)) === stored)) this.value = stored;
    }
    if (!this.tabs.some((t, i) => keyOf(t, i) === this.value) && enabled.length && !this.linkMode) {
      this.value = keyOf(enabled[0], this.tabs.indexOf(enabled[0]));
    }
    const hidden = this.overflowFor();
    if (hidden.length !== this.overflowed.length || hidden.some((t, i) => t !== this.overflowed[i])) this.overflowed = hidden;
    if (this.overflowed.length) void moreParts.start();
  }

  /** `updateComplete` includes the load of the "More" menu while tabs do not fit. */
  protected override async settling() {
    await this.automaticLayout.done;
    if (this.overflowed.length) await moreParts.start();
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const root = this.renderRoot as ShadowRoot;
    root.querySelector<HTMLSlotElement>("slot[name=tab]")?.assign(...this.tabs);
    root.querySelector<HTMLSlotElement>("slot[name=panel]")?.assign(...this.panels, ...this.others);
    root.querySelector<HTMLSlotElement>("slot[name=end]")?.assign(...this.ends);

    const bar = root.querySelector<HTMLElement>(".bar");
    // The observer reports each new element once, so a new tab or a new end region gets a measure.
    for (const el of [this, root.querySelector(".orientation-probe"), bar, root.querySelector<HTMLElement>(".more"), root.querySelector<HTMLElement>(".end"), ...this.tabs]) {
      if (el) this.resizer.observe(el);
    }
    if (this.orientation === "auto") this.automaticLayout.request();
    this.syncTabs();

    const link = this.linkMode;
    const tabFor = new Map(this.tabs.map((t, i) => [keyOf(t, i), t]));
    this.panels.forEach((panel, i) => {
      const k = keyOf(panel, i);
      panel.setTab(link ? null : tabFor.get(k) ?? null);
      if (!panel.hasAttribute("tabindex")) panel.tabIndex = 0;
      // `hidden="until-found"`: find in page and #fragment links reach the text of a closed panel (`beforematch`).
      if (k === this.value) panel.removeAttribute("hidden");
      else if (panel.getAttribute("hidden") !== "until-found") panel.setAttribute("hidden", "until-found");
    });
    // The first render shows the selected tab without motion; a selection scrolls to it.
    const first = !this.revealed;
    const reoriented = changed.has("autoVertical") || changed.has("orientation");
    if (first || reoriented || changed.has("value") || changed.has("overflow")) this.revealSelected(first || reoriented);
  }

  /** Gives each tab its state: selected, Tab stop, its panel, in the "More" menu. */
  private syncTabs() {
    const link = this.linkMode;
    const hidden = new Set(this.overflowed);
    const panelFor = new Map(this.panels.map((p, i) => [keyOf(p, i), p]));
    const stop = this.stopKey ?? this.value;
    this.tabs.forEach((tab, i) => {
      const k = keyOf(tab, i);
      tab.setTabState({
        tab: !link,
        selected: k === this.value,
        tabStop: !link && k === stop,
        controls: link ? null : panelFor.get(k) ?? null,
        overflow: hidden.has(tab),
      });
    });
  }

  /** overflow="scroll": scrolls the row so that the selected tab is in view. Runs on the first render, a selection and an orientation change. */
  private revealSelected(first: boolean) {
    if (this.overflow !== "scroll" || this.vertical) return;
    const tab = this.tabs.find((t, i) => keyOf(t, i) === this.value);
    if (!tab) return;
    this.revealed = true;
    // The tabs render after the list: wait for them, then read the layout once.
    Promise.all(this.tabs.map((t) => t.updateComplete)).then(() => {
      const list = this.renderRoot?.querySelector<HTMLElement>(".list");
      if (this.vertical || !list || !tab.isConnected || list.scrollWidth <= list.clientWidth) return;
      // The scroll padding keeps the tab out of the fades at the edges.
      const style = getComputedStyle(list);
      const box = list.getBoundingClientRect();
      const left = box.left + (Number.parseFloat(style.scrollPaddingLeft) || 0);
      const right = box.right - (Number.parseFloat(style.scrollPaddingRight) || 0);
      const r = tab.getBoundingClientRect();
      // A scroll by dx shows the whole tab when dx is between lo and hi. The row snaps the start edge of a tab to its own
      // start edge: take the snap point in that range that is nearest, so the snap does not move the tab into a fade.
      const lo = r.right - right, hi = r.left - left;
      if (lo <= 0 && hi >= 0) return;
      const rtl = this.matches(":dir(rtl)");
      const snaps = this.tabs.map((t) => { const b = t.getBoundingClientRect(); return rtl ? b.right - right : b.left - left; })
        .filter((d) => d >= lo && d <= hi);
      const fallback = hi < 0 ? hi : lo;
      const dx = snaps.length ? snaps.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a)) : fallback;
      if (!dx) return;
      const still = first || matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.scrollBy({ left: dx, behavior: still ? "instant" : "smooth" });
    });
  }

  /** The direct-child tab an event target is in, if any. */
  private tabFrom(target: EventTarget | null) {
    const tab = (target as Element | null)?.closest?.("bk-tabs-item");
    return tab instanceof BkTabsItem && tab.parentElement === this ? tab : null;
  }

  /** Selects a tab after the cancelable `select`. Returns false when a listener cancelled it. */
  private select(tab: BkTabsItem) {
    if (tab.disabled) return true;
    const k = keyOf(tab, this.tabs.indexOf(tab));
    if (k === this.value) return true;
    if (!emitDetail<TabSelectDetail>(this, "select", { value: k, previous: this.value }, true)) return false;
    this.value = k;
    this.stopKey = undefined;
    if (!tab.href) this.stored.set(k);
    emit(this, "change");
    return true;
  }

  /** Find-in-page or a #fragment found text in a closed panel: the component selects its tab (fires `change`). */
  private onFound = (e: Event) => {
    const panel = e.target;
    if (!(panel instanceof BkTabsPanel) || panel.parentElement !== this) return;
    const i = this.panels.indexOf(panel);
    const k = keyOf(panel, i);
    const tab = this.tabs.find((t, j) => keyOf(t, j) === k);
    if (tab) this.select(tab);
  };

  private onClick = (e: MouseEvent) => {
    const tab = this.tabFrom(e.target);
    if (!tab) return;
    if (tab.disabled) {
      e.preventDefault();
      return;
    }
    if (tab.href) {
      // Let the browser (or a router) follow the link; a modified click opens elsewhere.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (!this.select(tab)) e.preventDefault(); // a cancelled select stops the link
      navigateClick(tab, e); // after select: a cancelled select fires no navigate
      return;
    }
    tab.focus();
    this.select(tab);
  };

  private onKeydown = (e: KeyboardEvent) => {
    const tab = this.tabFrom(e.target);
    if (!tab || this.linkMode) return;
    const vertical = this.vertical;
    const rtl = this.matches(":dir(rtl)");
    const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    if (e.key === "Delete" && tab.removable) {
      e.preventDefault();
      tab.requestRemove();
      return;
    }
    const hidden = new Set(this.overflowed);
    const enabled = this.tabs.filter((t) => !t.disabled && !hidden.has(t));
    if (!enabled.length) return;
    let target: BkTabsItem | undefined;
    const at = enabled.indexOf(tab);
    switch (e.key) {
      case prev: target = enabled[(at - 1 + enabled.length) % enabled.length]; break;
      case next: target = enabled[(at + 1) % enabled.length]; break;
      case "Home": target = enabled[0]; break;
      case "End": target = enabled[enabled.length - 1]; break;
      case "Enter":
      case " ":
        e.preventDefault();
        this.select(tab);
        return;
      default: return;
    }
    e.preventDefault();
    this.stopKey = keyOf(target, this.tabs.indexOf(target));
    this.syncTabs();
    target.focus();
    if (this.activation !== "manual") this.select(target);
  };

  private onFocusout = (e: FocusEvent) => {
    // Leaving the tab list: the roving tabindex returns to the selected tab (manual activation).
    if (this.linkMode || this.tabFrom(e.relatedTarget) || this.stopKey === undefined) return;
    this.stopKey = undefined;
    this.syncTabs();
  };

  /** Reads the sizes of the row (in the callback of the resize observer, not during an update). */
  private measure() {
    const root = this.renderRoot as ShadowRoot | undefined;
    const bar = root?.querySelector<HTMLElement>(".bar");
    const list = root?.querySelector<HTMLElement>(".list");
    const more = root?.querySelector<HTMLElement>(".more");
    if (!bar || !list || !more) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const barGap = parseFloat(getComputedStyle(bar).columnGap) || 0;
    const end = root!.querySelector<HTMLElement>(".end");
    // Fractions of a pixel: rounded widths can say that a row does not fit when it fits.
    const width = (e: Element) => e.getBoundingClientRect().width;
    const barWidth = width(bar);
    const room = barWidth > 0 ? barWidth - (end ? width(end) + barGap : 0) : 0;
    const widths = new Map(this.tabs.map((t) => [t, width(t)]));
    const old = this.sizes;
    const same = old && old.room === room && old.more === width(more) + barGap && old.gap === gap && old.widths.size === widths.size
      && [...widths].every(([t, w]) => old.widths.get(t) === w);
    this.sizes = { room, more: width(more) + barGap, gap, widths };
    if (same) return;
    // Another width mostly hides the same tabs, and then nothing on the screen changes.
    const hidden = this.overflowFor(), grew = this.overflowed.some((t) => old?.widths.get(t) !== widths.get(t));
    if (grew || hidden.length !== this.overflowed.length || hidden.some((t, i) => t !== this.overflowed[i])) this.requestUpdate();
  }

  /** The tabs that do not fit the row and go into the "More" menu. The selected tab stays in the row. */
  private overflowFor(): BkTabsItem[] {
    const sizes = this.sizes;
    if (!sizes || sizes.room <= 0 || this.vertical || this.overflow === "scroll" || this.tabs.length < 2) return [];
    const widths = this.tabs.map((t) => sizes.widths.get(t) ?? 0);
    const total = widths.reduce((a, b) => a + b, 0) + sizes.gap * (widths.length - 1);
    // The layout rounds to fractions of a pixel: a row that has the width of its tabs can measure a little less.
    if (total <= sizes.room + 0.5) return [];
    const avail = sizes.room - sizes.more;
    const selected = this.tabs.findIndex((t, i) => keyOf(t, i) === this.value);
    const shown = new Set<number>();
    let used = 0;
    if (selected >= 0) {
      shown.add(selected);
      used = widths[selected];
    }
    for (let i = 0; i < this.tabs.length; i++) {
      if (shown.has(i)) continue;
      const next = used + (shown.size ? sizes.gap : 0) + widths[i];
      if (next > avail + 0.5) break;
      shown.add(i);
      used = next;
    }
    return this.tabs.filter((_, i) => !shown.has(i));
  }

  /** The width of the tabs in the "More" menu, with their gaps: the row asks for this room in addition. */
  private overflowWidth() {
    const sizes = this.sizes;
    if (!sizes) return 0;
    return this.overflowed.reduce((sum, t) => sum + (sizes.widths.get(t) ?? 0) + sizes.gap, 0);
  }

  /** The tab of an entry of the "More" menu. */
  private tabOfEntry(e: Event) {
    const entry = e.composedPath().find((n): n is BkMenuItem => n instanceof Element && n.localName === "bk-menu-item");
    return entry ? this.tabs.find((t, i) => keyOf(t, i) === entry.value) : undefined;
  }

  /**
   * A click on the link of an entry (capture phase, before the link fires `navigate`): a plain click selects the tab
   * first, as in the row. A cancelled `select` stops the link. A modified click opens the link elsewhere and selects nothing.
   */
  private onMoreClick = (e: MouseEvent) => {
    const tab = this.tabOfEntry(e);
    if (!tab?.href || tab.disabled) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!this.select(tab)) e.preventDefault();
  };

  /** The link of an entry fires `navigate`: the tabs fire it on the tab, as a click in the row does. */
  private onMoreNavigate = (e: CustomEvent<NavigateDetail>) => {
    const tab = this.tabOfEntry(e);
    if (!tab) return;
    e.stopPropagation();
    if (!emitDetail<NavigateDetail>(tab, "navigate", e.detail, true)) e.preventDefault();
  };

  private onMoreSelect = (e: CustomEvent<MenuSelectDetail>) => {
    e.stopPropagation(); // a choice in the tabs, not a command for the page
    const tab = this.tabs.find((t, i) => keyOf(t, i) === e.detail.value);
    if (!tab) return;
    // A link tab: the click on its link selected it (or opened the link elsewhere).
    if (tab.href ? keyOf(tab, this.tabs.indexOf(tab)) !== this.value : !this.select(tab)) return;
    // The tab takes its place in the row after the update; focus follows it.
    this.updateComplete.then(() => requestAnimationFrame(() => tab.focus()));
  };

  /** The open menu keeps its entries: a click on an entry ends on the element (and the link) that the user chose. */
  private onMoreOpen = () => {
    this.menuTabs = this.overflowed;
    this.menuOpen = true;
  };

  /** After the click that closed the menu (and the link that it follows), the entries follow the row again. */
  private onMoreClose = () => {
    setTimeout(() => { this.menuOpen = false; });
  };

  private onRemove = (e: Event) => {
    const tab = this.tabFrom(e.target);
    if (!tab) return;
    // Listeners further up can cancel: they run after this one.
    queueMicrotask(() => {
      if (!e.defaultPrevented) this.removeTab(tab);
    });
  };

  /** Removes a tab and its panel. When the removed tab was selected, its neighbour becomes selected. */
  private removeTab(tab: BkTabsItem) {
    const i = this.tabs.indexOf(tab);
    if (i < 0) return;
    const k = keyOf(tab, i);
    const panel = this.panels.find((p, j) => keyOf(p, j) === k);
    const hadFocus = containsDeep(tab, deepActiveElement());
    const selected = k === this.value;
    const others = this.tabs.map((t, j) => ({ t, j })).filter(({ t }) => t !== tab && !t.disabled);
    const next = others.find(({ j }) => j > i) ?? others.at(-1);
    const nextKey = next ? next.t.value || String(next.j > i ? next.j - 1 : next.j) : "";
    tab.remove();
    panel?.remove();
    if (selected) {
      this.value = nextKey;
      if (next) emit(this, "change");
    }
    if (hadFocus && next) this.updateComplete.then(() => next.t.focus());
  }

  render() {
    const vertical = this.vertical;
    const sizer = this.overflowed.length ? html`<span class="sizer" aria-hidden="true" style=${styleMap({ "--_bk-tabs-sizer": `${this.overflowWidth()}px` })}></span>` : nothing;
    const list = this.linkMode
      ? html`<nav class="list bk-edges-viewport" part="tablist" aria-label=${ifDefined(this.label)}><slot name="tab"></slot>${sizer}</nav>`
      : html`<div class="list bk-edges-viewport" part="tablist" role="tablist" aria-orientation=${vertical ? "vertical" : "horizontal"}
          aria-label=${ifDefined(this.label)}><slot name="tab"></slot>${sizer}</div>`;
    // A row that scrolls fades out on each side that hides tabs: the frame around the row names the scroll timelines.
    const track = this.overflow === "scroll" && !vertical ? html`<div class="track bk-edges">${list}${scrollEdges("inline")}</div>` : list;
    const entries = this.menuOpen ? this.menuTabs : this.overflowed;
    const more = html`<bk-menu class="more ${entries.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onMoreSelect}
        @click=${{ handleEvent: this.onMoreClick, capture: true }} @navigate=${this.onMoreNavigate} @open=${this.onMoreOpen} @close=${this.onMoreClose}>
      <bk-button slot="trigger" variant="ghost" size=${this.size} icon="more-horiz" label=${this.i18n.t("more")}></bk-button>
      ${repeat(entries, (t) => t, (t) => html`<bk-menu-item value=${keyOf(t, this.tabs.indexOf(t))} icon=${ifDefined(t.icon)} ?disabled=${t.disabled}
        href=${ifDefined(t.href)} target=${ifDefined(t.target)} rel=${ifDefined(t.rel)} download=${ifDefined(t.download)}>${t.text}</bk-menu-item>`)}
    </bk-menu>`;
    const add = this.addable
      ? html`<button class="add interactive" part="add" type="button" title=${this.addLabel || this.i18n.t("tabAdd")}
          aria-label=${this.addLabel || this.i18n.t("tabAdd")} @click=${() => emit(this, "add")}><bk-icon name="add"></bk-icon></button>`
      : nothing;
    return html`${this.orientation === "auto" ? html`<span class="orientation-window" aria-hidden="true"><span class="orientation-probe"></span></span>` : nothing}<div class="tabs">
      <div class="bar" part="bar">${track}${more}${this.ends.length || this.addable ? html`<div class="end">${add}<slot name="end"></slot></div>` : nothing}</div>
      <div class="panels" part="panels"><slot name="panel"></slot></div>
    </div>`;
  }
}

define("bk-tabs", BkTabs);

declare global {
  interface HTMLElementTagNameMap { "bk-tabs": BkTabs; }
}
