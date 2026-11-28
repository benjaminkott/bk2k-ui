import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { StateController } from "../internal/state.js";
import { base } from "../internal/styles.js";
import { BkTabsItem } from "./bk-tabs-item.js";
import { BkTabsPanel } from "./bk-tabs-panel.js";

export type TabsVariant = "underline" | "pills";
export type TabsOrientation = "horizontal" | "vertical";

let uid = 0;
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
 * The `<bk-tabs-item>` children go into the tab list, the `<bk-tabs-panel>` children below it; a tab and a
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
 * @slot - `<bk-tabs-item>` and `<bk-tabs-panel>` elements (assigned automatically; no `slot` attribute needed).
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
export class BkTabs extends LitElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, slotAssignment: "manual" };

  static properties = {
    value: { reflect: true },
    variant: { reflect: true },
    size: { reflect: true },
    orientation: { reflect: true },
    activation: {},
    label: {},
    persistKey: { attribute: "persist-key" },
  };

  /** Value of the selected tab. Defaults to the first enabled tab. */
  declare value: string;
  /** `underline` (default) or `pills`. */
  declare variant: TabsVariant;
  /** `sm`, `md` (default) or `lg`: height, padding, text and icon size of the tabs. */
  declare size: "sm" | "md" | "lg";
  /** `horizontal` (default) or `vertical` (tabs in a column beside the panels). */
  declare orientation: TabsOrientation;
  /** `automatic` (default): arrow keys select. `manual`: arrow keys only move focus, Enter/Space select. */
  declare activation: "automatic" | "manual";
  /** Accessible name of the tab list (or of the `<nav>` for link tabs). */
  declare label: string | undefined;
  /** Remembers the selected tab in the app state (entry `tabs:<persist-key>`, see `<bk-app>`). */
  declare persistKey: string | undefined;

  private tabs: BkTabsItem[] = [];
  private panels: BkTabsPanel[] = [];
  private others: Element[] = [];
  private ends: Element[] = [];
  private readonly key = `bk-tabs-${++uid}`;
  /** persist-key whose stored value was already applied. */
  private restored: string | undefined;
  /** `value` as the markup set it ("" = the first tab): back to it when the stored entry is removed. */
  private authored?: string;
  private stored = new StateController<string>(this, () => !this.linkMode && this.persistKey && `tabs:${this.persistKey}`, {
    onChange: (v) => {
      this.authored ??= this.value;
      if (v === undefined) this.value = this.authored;
      else if (typeof v === "string" && this.tabs.some((t, i) => !t.disabled && keyOf(t, i) === v)) this.value = v;
    },
  });
  private observer = new MutationObserver((records) => {
    if (records.some((r) => r.type === "childList" || (r.target as Element).parentElement === this)) this.requestUpdate();
  });

  constructor() {
    super();
    this.value = "";
    this.variant = "underline";
    this.size = "md";
    this.orientation = "horizontal";
    this.activation = "automatic";
    this.addEventListener("click", this.onClick);
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusout", this.onFocusout);
  }

  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "href", "disabled", "slot"] });
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  /** True when the tabs are links (router-driven) rather than ARIA tabs. */
  private get linkMode() {
    return this.tabs.some((t) => !!t.href);
  }

  static styles = [base, css`
    /* In a container with a height (a bk-pane) the tabs fill it and hand the rest to the selected panel; otherwise as tall as their content. */
    :host {
      display: flex; flex-direction: column; block-size: 100%; min-height: 0;
      --_panel-padding: var(--bk-space-4) 0 0;
      --_tab-indicator-inset: auto 0 0 0;
      --_tab-indicator-scale: 0.4 1;
      --_tab-h: var(--bk-tabs-tab-height-md, var(--bk-control-md));
      --_tab-px: var(--bk-tabs-tab-padding-md, var(--bk-space-3));
      --_tab-fs: var(--bk-tabs-tab-font-size-md, var(--bk-type-body));
      --_tab-icon: var(--bk-control-icon-md);
    }
    :host([size="sm"]) {
      --_tab-h: var(--bk-tabs-tab-height-sm, var(--bk-control-sm));
      --_tab-px: var(--bk-tabs-tab-padding-sm, var(--bk-space-2));
      --_tab-fs: var(--bk-tabs-tab-font-size-sm, var(--bk-type-small));
      --_tab-icon: var(--bk-control-icon-sm);
    }
    :host([size="lg"]) {
      --_tab-h: var(--bk-tabs-tab-height-lg, var(--bk-control-lg));
      --_tab-px: var(--bk-tabs-tab-padding-lg, var(--bk-space-4));
      --_tab-fs: var(--bk-tabs-tab-font-size-lg, var(--bk-type-lead));
      --_tab-icon: var(--bk-control-icon-lg);
    }
    .tabs { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
    .bar {
      display: flex; align-items: center; gap: var(--bk-space-cluster); min-width: 0;
      box-shadow: inset 0 calc(-1 * var(--bk-tabs-border-width, var(--bk-border-width))) 0 var(--bk-tabs-border, var(--bk-line));
    }
    .list {
      display: flex; flex: 1; min-width: 0; gap: var(--bk-tabs-gap, var(--bk-space-1));
      overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none;
    }
    .end { display: flex; align-items: center; gap: var(--bk-space-cluster); flex: none; }
    .panels { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
    .panels ::slotted(bk-tabs-panel) { flex: 1; min-height: 0; }

    :host([orientation="vertical"]) {
      --_panel-padding: 0 0 0 var(--bk-space-5);
      --_tab-indicator-inset: 0 0 0 auto;
      --_tab-indicator-block: auto;
      --_tab-indicator-inline: var(--bk-tabs-indicator-width, var(--bk-indicator-width));
      --_tab-indicator-scale: 1 0.4;
      --_tab-justify: flex-start;
    }
    :host([orientation="vertical"]:dir(rtl)) { --_panel-padding: 0 var(--bk-space-5) 0 0; --_tab-indicator-inset: 0 auto 0 0; }
    :host([orientation="vertical"]) .tabs { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; }
    :host([orientation="vertical"]) .bar {
      flex-direction: column; align-items: stretch; box-shadow: none;
      border-inline-end: var(--bk-tabs-border-width, var(--bk-border-width)) solid var(--bk-tabs-border, var(--bk-line));
    }
    :host([orientation="vertical"]) .list { flex-direction: column; overflow: visible; }
    :host([orientation="vertical"]) .end { flex-direction: column; align-items: stretch; }

    :host([variant="pills"]) {
      --_tab-indicator-display: none;
      --_tab-radius: var(--bk-tabs-pill-radius, var(--bk-radius-md));
      --_tab-bg-selected: var(--bk-tabs-pill-bg, var(--bk-accent-soft));
      --_tab-fg-selected: var(--bk-tabs-pill-fg, var(--bk-accent-text));
    }
    :host([variant="pills"]) .bar { box-shadow: none; border: 0; }
    :host([variant="pills"][orientation="vertical"]) { --_panel-padding: 0 0 0 var(--bk-space-4); }
    @media (forced-colors: active) {
      .bar { border-block-end: var(--bk-border-width) solid CanvasText; }
      :host([variant="pills"]) .bar { border: 0; }
    }
  `];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // Read the children (light DOM, no writes here) and settle on a valid value.
    this.tabs = [];
    this.panels = [];
    this.others = [];
    this.ends = [];
    for (const el of this.children) {
      if (el.getAttribute("slot") === "end") this.ends.push(el);
      else if (el instanceof BkTabsItem) this.tabs.push(el);
      else if (el instanceof BkTabsPanel) this.panels.push(el);
      else this.others.push(el);
    }
    const enabled = this.tabs.filter((t) => !t.disabled);
    if (this.persistKey && this.persistKey !== this.restored && this.tabs.length && !this.linkMode) {
      this.restored = this.persistKey;
      const stored = this.stored.value;
      if (typeof stored === "string" && enabled.some((t) => keyOf(t, this.tabs.indexOf(t)) === stored)) this.value = stored;
    }
    if (!this.tabs.some((t, i) => keyOf(t, i) === this.value) && enabled.length && !this.linkMode) {
      this.value = keyOf(enabled[0], this.tabs.indexOf(enabled[0]));
    }
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const root = this.renderRoot as ShadowRoot;
    root.querySelector<HTMLSlotElement>("slot[name=tab]")?.assign(...this.tabs);
    root.querySelector<HTMLSlotElement>("slot[name=panel]")?.assign(...this.panels, ...this.others);
    root.querySelector<HTMLSlotElement>("slot[name=end]")?.assign(...this.ends);

    const link = this.linkMode;
    const panelFor = new Map(this.panels.map((p, i) => [keyOf(p, i), p]));
    const tabFor = new Map<string, BkTabsItem>();
    this.tabs.forEach((tab, i) => {
      const k = keyOf(tab, i);
      const selected = k === this.value;
      tabFor.set(k, tab);
      tab.selected = selected;
      if (link) {
        for (const a of ["role", "tabindex", "aria-selected", "aria-controls", "aria-disabled"]) tab.removeAttribute(a);
        return;
      }
      if (!tab.id) tab.id = `${this.key}-tab-${i}`;
      const panel = panelFor.get(k);
      if (panel && !panel.id) panel.id = `${this.key}-panel-${i}`;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (panel) tab.setAttribute("aria-controls", panel.id);
      else tab.removeAttribute("aria-controls");
      if (tab.disabled) tab.setAttribute("aria-disabled", "true");
      else tab.removeAttribute("aria-disabled");
    });
    this.panels.forEach((panel, i) => {
      const k = keyOf(panel, i);
      const tab = tabFor.get(k);
      panel.setAttribute("role", "tabpanel");
      if (!panel.hasAttribute("tabindex")) panel.tabIndex = 0;
      if (tab && !link) panel.setAttribute("aria-labelledby", tab.id);
      else panel.removeAttribute("aria-labelledby");
      panel.hidden = k !== this.value;
    });
  }

  /** The direct-child tab an event target is in, if any. */
  private tabFrom(target: EventTarget | null) {
    const tab = (target as Element | null)?.closest?.("bk-tabs-item");
    return tab instanceof BkTabsItem && tab.parentElement === this ? tab : null;
  }

  private select(tab: BkTabsItem) {
    if (tab.disabled) return;
    const k = keyOf(tab, this.tabs.indexOf(tab));
    if (k === this.value) return;
    this.value = k;
    if (!tab.href) this.stored.set(k);
    emit(this, "change");
  }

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
      this.select(tab);
      return;
    }
    tab.focus();
    this.select(tab);
  };

  private onKeydown = (e: KeyboardEvent) => {
    const tab = this.tabFrom(e.target);
    if (!tab || this.linkMode) return;
    const vertical = this.orientation === "vertical";
    const rtl = this.matches(":dir(rtl)");
    const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const enabled = this.tabs.filter((t) => !t.disabled);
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
    for (const t of this.tabs) t.tabIndex = t === target ? 0 : -1;
    target.focus();
    if (this.activation !== "manual") this.select(target);
  };

  private onFocusout = (e: FocusEvent) => {
    // Leaving the tab list: the roving tabindex returns to the selected tab (manual activation).
    if (this.linkMode || this.tabFrom(e.relatedTarget)) return;
    this.tabs.forEach((t, i) => { if (!t.href) t.tabIndex = keyOf(t, i) === this.value ? 0 : -1; });
  };

  render() {
    const vertical = this.orientation === "vertical";
    const list = this.linkMode
      ? html`<nav class="list" part="tablist" aria-label=${ifDefined(this.label)}><slot name="tab"></slot></nav>`
      : html`<div class="list" part="tablist" role="tablist" aria-orientation=${vertical ? "vertical" : "horizontal"}
          aria-label=${ifDefined(this.label)}><slot name="tab"></slot></div>`;
    return html`<div class="tabs">
      <div class="bar" part="bar">${list}${this.ends.length ? html`<div class="end"><slot name="end"></slot></div>` : nothing}</div>
      <div class="panels" part="panels"><slot name="panel"></slot></div>
    </div>`;
  }
}

define("bk-tabs", BkTabs);

declare global {
  interface HTMLElementTagNameMap { "bk-tabs": BkTabs; }
}
