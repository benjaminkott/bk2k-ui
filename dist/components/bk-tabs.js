import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { repeat } from "lit/directives/repeat.js";
import { define } from "../internal/define.js";
import { containsDeep, deepActiveElement } from "../internal/anchor.js";
import { emit, emitDetail } from "../internal/events.js";
import { navigateClick } from "../internal/link.js";
import { LocalizeController } from "../i18n.js";
import { StateController } from "../internal/state.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-tabs.js";
import { base, interactive } from "../internal/styles.js";
import { BkTabsItem } from "./bk-tabs-item.js";
import { BkTabsPanel } from "./bk-tabs-panel.js";
import "./bk-button.js";
import "./bk-icon.js";
import { LayoutController } from "../internal/layout.js";
import { mutationObserver, resizeObserver, lightDom } from "../internal/server.js";
import { styleMap } from "../internal/style-map.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
import "../icons/set/add.js";
import "../icons/set/more-horiz.js";
import "#bk/i18n/parts/en/components/bk-tabs.js";
import "#bk/i18n/parts/de/components/bk-tabs.js";
import "#bk/i18n/parts/load/components/bk-tabs.js";
const moreParts = new LateLoad(lateParts, "bk-menu", "bk-menu-item");
const keyOf = (el, i) => el.value || String(i);
class BkTabs extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, slotAssignment: "manual" };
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
    autoVertical: { state: true }
  };
  /** The entries of the open "More" menu. */
  menuTabs = [];
  /** The tab with the roving tabindex while the focus moves without a selection (manual activation). */
  stopKey;
  /** overflow="scroll" showed the selected tab once (the first render). */
  revealed = false;
  internals = this.attachInternals();
  i18n = new LocalizeController(this);
  get vertical() {
    return this.orientation === "vertical" || this.orientation === "auto" && this.autoVertical;
  }
  automaticLayout = new LayoutController(this, () => {
    const probe = this.renderRoot.querySelector(".orientation-probe");
    const vertical = !!probe && this.clientWidth >= probe.getBoundingClientRect().width;
    return () => {
      this.autoVertical = vertical;
    };
  });
  resizer = resizeObserver(() => {
    this.measure();
    if (this.orientation === "auto")
      this.automaticLayout.request();
  });
  /** The sizes of the row, read when one of them changes. `willUpdate` computes `overflowed` from them. */
  sizes;
  tabs = [];
  panels = [];
  others = [];
  ends = [];
  /** persist-key whose stored value was already applied. */
  restored;
  /** The `value` that the markup sets ("" = the first tab): the tabs return to it when the stored entry is removed. */
  authored;
  stored = new StateController(this, () => !this.linkMode && this.persistKey && `tabs:${this.persistKey}`, {
    onChange: (v) => {
      this.authored ??= this.value;
      if (v === void 0)
        this.value = this.authored;
      else if (typeof v === "string" && this.tabs.some((t, i) => !t.disabled && keyOf(t, i) === v))
        this.value = v;
    }
  });
  observer = mutationObserver((records) => {
    if (records.some((r) => r.type === "childList" || r.target.parentElement === this))
      this.requestUpdate();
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
  get linkMode() {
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
  willUpdate(changed) {
    super.willUpdate(changed);
    this.internals.states[this.vertical ? "add" : "delete"]("vertical");
    this.tabs = [];
    this.panels = [];
    this.others = [];
    this.ends = [];
    for (const el of lightDom(this)?.children ?? []) {
      if (el.getAttribute("slot") === "end")
        this.ends.push(el);
      else if (el instanceof BkTabsItem)
        this.tabs.push(el);
      else if (el instanceof BkTabsPanel)
        this.panels.push(el);
      else
        this.others.push(el);
    }
    if (lightDom(this))
      this.internals.states[this.panels.length ? "delete" : "add"]("bar");
    this.internals.states[this.tabs.some((t) => t.dot || t.hasAttribute("dot")) ? "add" : "delete"]("dots");
    const enabled = this.tabs.filter((t) => !t.disabled);
    if (this.persistKey && this.persistKey !== this.restored && this.tabs.length && !this.linkMode) {
      this.restored = this.persistKey;
      const stored = this.stored.value;
      if (typeof stored === "string" && enabled.some((t) => keyOf(t, this.tabs.indexOf(t)) === stored))
        this.value = stored;
    }
    if (!this.tabs.some((t, i) => keyOf(t, i) === this.value) && enabled.length && !this.linkMode) {
      this.value = keyOf(enabled[0], this.tabs.indexOf(enabled[0]));
    }
    const hidden = this.overflowFor();
    if (hidden.length !== this.overflowed.length || hidden.some((t, i) => t !== this.overflowed[i]))
      this.overflowed = hidden;
    if (this.overflowed.length)
      void moreParts.start();
  }
  /** `updateComplete` includes the load of the "More" menu while tabs do not fit. */
  async getUpdateComplete() {
    let result;
    do {
      result = await super.getUpdateComplete();
      await this.automaticLayout.done;
    } while (this.isUpdatePending);
    if (this.overflowed.length)
      await moreParts.start();
    return result;
  }
  updated(changed) {
    super.updated(changed);
    const root = this.renderRoot;
    root.querySelector("slot[name=tab]")?.assign(...this.tabs);
    root.querySelector("slot[name=panel]")?.assign(...this.panels, ...this.others);
    root.querySelector("slot[name=end]")?.assign(...this.ends);
    const bar = root.querySelector(".bar");
    for (const el of [this, root.querySelector(".orientation-probe"), bar, root.querySelector(".more"), root.querySelector(".end"), ...this.tabs]) {
      if (el)
        this.resizer.observe(el);
    }
    if (this.orientation === "auto")
      this.automaticLayout.request();
    this.syncTabs();
    const link = this.linkMode;
    const tabFor = new Map(this.tabs.map((t, i) => [keyOf(t, i), t]));
    this.panels.forEach((panel, i) => {
      const k = keyOf(panel, i);
      panel.setTab(link ? null : tabFor.get(k) ?? null);
      if (!panel.hasAttribute("tabindex"))
        panel.tabIndex = 0;
      if (k === this.value)
        panel.removeAttribute("hidden");
      else if (panel.getAttribute("hidden") !== "until-found")
        panel.setAttribute("hidden", "until-found");
    });
    const first = !this.revealed;
    const reoriented = changed.has("autoVertical") || changed.has("orientation");
    if (first || reoriented || changed.has("value") || changed.has("overflow"))
      this.revealSelected(first || reoriented);
  }
  /** Gives each tab its state: selected, Tab stop, its panel, in the "More" menu. */
  syncTabs() {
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
        overflow: hidden.has(tab)
      });
    });
  }
  /** overflow="scroll": scrolls the row so that the selected tab is in view. Runs on the first render, a selection and an orientation change. */
  revealSelected(first) {
    if (this.overflow !== "scroll" || this.vertical)
      return;
    const tab = this.tabs.find((t, i) => keyOf(t, i) === this.value);
    if (!tab)
      return;
    this.revealed = true;
    Promise.all(this.tabs.map((t) => t.updateComplete)).then(() => {
      const list = this.renderRoot?.querySelector(".list");
      if (this.vertical || !list || !tab.isConnected || list.scrollWidth <= list.clientWidth)
        return;
      const style = getComputedStyle(list);
      const box = list.getBoundingClientRect();
      const left = box.left + (Number.parseFloat(style.scrollPaddingLeft) || 0);
      const right = box.right - (Number.parseFloat(style.scrollPaddingRight) || 0);
      const r = tab.getBoundingClientRect();
      const lo = r.right - right, hi = r.left - left;
      if (lo <= 0 && hi >= 0)
        return;
      const rtl = this.matches(":dir(rtl)");
      const snaps = this.tabs.map((t) => {
        const b = t.getBoundingClientRect();
        return rtl ? b.right - right : b.left - left;
      }).filter((d) => d >= lo && d <= hi);
      const fallback = hi < 0 ? hi : lo;
      const dx = snaps.length ? snaps.reduce((a, b) => Math.abs(b) < Math.abs(a) ? b : a) : fallback;
      if (!dx)
        return;
      const still = first || matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.scrollBy({ left: dx, behavior: still ? "instant" : "smooth" });
    });
  }
  /** The direct-child tab an event target is in, if any. */
  tabFrom(target) {
    const tab = target?.closest?.("bk-tabs-item");
    return tab instanceof BkTabsItem && tab.parentElement === this ? tab : null;
  }
  /** Selects a tab after the cancelable `select`. Returns false when a listener cancelled it. */
  select(tab) {
    if (tab.disabled)
      return true;
    const k = keyOf(tab, this.tabs.indexOf(tab));
    if (k === this.value)
      return true;
    if (!emitDetail(this, "select", { value: k, previous: this.value }, true))
      return false;
    this.value = k;
    this.stopKey = void 0;
    if (!tab.href)
      this.stored.set(k);
    emit(this, "change");
    return true;
  }
  /** Find-in-page or a #fragment found text in a closed panel: the component selects its tab (fires `change`). */
  onFound = (e) => {
    const panel = e.target;
    if (!(panel instanceof BkTabsPanel) || panel.parentElement !== this)
      return;
    const i = this.panels.indexOf(panel);
    const k = keyOf(panel, i);
    const tab = this.tabs.find((t, j) => keyOf(t, j) === k);
    if (tab)
      this.select(tab);
  };
  onClick = (e) => {
    const tab = this.tabFrom(e.target);
    if (!tab)
      return;
    if (tab.disabled) {
      e.preventDefault();
      return;
    }
    if (tab.href) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
        return;
      if (!this.select(tab))
        e.preventDefault();
      navigateClick(tab, e);
      return;
    }
    tab.focus();
    this.select(tab);
  };
  onKeydown = (e) => {
    const tab = this.tabFrom(e.target);
    if (!tab || this.linkMode)
      return;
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
    if (!enabled.length)
      return;
    let target;
    const at = enabled.indexOf(tab);
    switch (e.key) {
      case prev:
        target = enabled[(at - 1 + enabled.length) % enabled.length];
        break;
      case next:
        target = enabled[(at + 1) % enabled.length];
        break;
      case "Home":
        target = enabled[0];
        break;
      case "End":
        target = enabled[enabled.length - 1];
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        this.select(tab);
        return;
      default:
        return;
    }
    e.preventDefault();
    this.stopKey = keyOf(target, this.tabs.indexOf(target));
    this.syncTabs();
    target.focus();
    if (this.activation !== "manual")
      this.select(target);
  };
  onFocusout = (e) => {
    if (this.linkMode || this.tabFrom(e.relatedTarget) || this.stopKey === void 0)
      return;
    this.stopKey = void 0;
    this.syncTabs();
  };
  /** Reads the sizes of the row (in the callback of the resize observer, not during an update). */
  measure() {
    const root = this.renderRoot;
    const bar = root?.querySelector(".bar");
    const list = root?.querySelector(".list");
    const more = root?.querySelector(".more");
    if (!bar || !list || !more)
      return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const barGap = parseFloat(getComputedStyle(bar).columnGap) || 0;
    const end = root.querySelector(".end");
    const width = (e) => e.getBoundingClientRect().width;
    const barWidth = width(bar);
    const room = barWidth > 0 ? barWidth - (end ? width(end) + barGap : 0) : 0;
    const widths = new Map(this.tabs.map((t) => [t, width(t)]));
    const old = this.sizes;
    const same = old && old.room === room && old.more === width(more) + barGap && old.gap === gap && old.widths.size === widths.size && [...widths].every(([t, w]) => old.widths.get(t) === w);
    this.sizes = { room, more: width(more) + barGap, gap, widths };
    if (!same)
      this.requestUpdate();
  }
  /** The tabs that do not fit the row and go into the "More" menu. The selected tab stays in the row. */
  overflowFor() {
    const sizes = this.sizes;
    if (!sizes || sizes.room <= 0 || this.vertical || this.overflow === "scroll" || this.tabs.length < 2)
      return [];
    const widths = this.tabs.map((t) => sizes.widths.get(t) ?? 0);
    const total = widths.reduce((a, b) => a + b, 0) + sizes.gap * (widths.length - 1);
    if (total <= sizes.room + 0.5)
      return [];
    const avail = sizes.room - sizes.more;
    const selected = this.tabs.findIndex((t, i) => keyOf(t, i) === this.value);
    const shown = /* @__PURE__ */ new Set();
    let used = 0;
    if (selected >= 0) {
      shown.add(selected);
      used = widths[selected];
    }
    for (let i = 0; i < this.tabs.length; i++) {
      if (shown.has(i))
        continue;
      const next = used + (shown.size ? sizes.gap : 0) + widths[i];
      if (next > avail + 0.5)
        break;
      shown.add(i);
      used = next;
    }
    return this.tabs.filter((_, i) => !shown.has(i));
  }
  /** The width of the tabs in the "More" menu, with their gaps: the row asks for this room in addition. */
  overflowWidth() {
    const sizes = this.sizes;
    if (!sizes)
      return 0;
    return this.overflowed.reduce((sum, t) => sum + (sizes.widths.get(t) ?? 0) + sizes.gap, 0);
  }
  /** The tab of an entry of the "More" menu. */
  tabOfEntry(e) {
    const entry = e.composedPath().find((n) => n instanceof Element && n.localName === "bk-menu-item");
    return entry ? this.tabs.find((t, i) => keyOf(t, i) === entry.value) : void 0;
  }
  /**
   * A click on the link of an entry (capture phase, before the link fires `navigate`): a plain click selects the tab
   * first, as in the row. A cancelled `select` stops the link. A modified click opens the link elsewhere and selects nothing.
   */
  onMoreClick = (e) => {
    const tab = this.tabOfEntry(e);
    if (!tab?.href || tab.disabled)
      return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    if (!this.select(tab))
      e.preventDefault();
  };
  /** The link of an entry fires `navigate`: the tabs fire it on the tab, as a click in the row does. */
  onMoreNavigate = (e) => {
    const tab = this.tabOfEntry(e);
    if (!tab)
      return;
    e.stopPropagation();
    if (!emitDetail(tab, "navigate", e.detail, true))
      e.preventDefault();
  };
  onMoreSelect = (e) => {
    e.stopPropagation();
    const tab = this.tabs.find((t, i) => keyOf(t, i) === e.detail.value);
    if (!tab)
      return;
    if (tab.href ? keyOf(tab, this.tabs.indexOf(tab)) !== this.value : !this.select(tab))
      return;
    this.updateComplete.then(() => requestAnimationFrame(() => tab.focus()));
  };
  /** The open menu keeps its entries: a click on an entry ends on the element (and the link) that the user chose. */
  onMoreOpen = () => {
    this.menuTabs = this.overflowed;
    this.menuOpen = true;
  };
  /** After the click that closed the menu (and the link that it follows), the entries follow the row again. */
  onMoreClose = () => {
    setTimeout(() => {
      this.menuOpen = false;
    });
  };
  onRemove = (e) => {
    const tab = this.tabFrom(e.target);
    if (!tab)
      return;
    queueMicrotask(() => {
      if (!e.defaultPrevented)
        this.removeTab(tab);
    });
  };
  /** Removes a tab and its panel. When the removed tab was selected, its neighbour becomes selected. */
  removeTab(tab) {
    const i = this.tabs.indexOf(tab);
    if (i < 0)
      return;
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
      if (next)
        emit(this, "change");
    }
    if (hadFocus && next)
      this.updateComplete.then(() => next.t.focus());
  }
  render() {
    const vertical = this.vertical;
    const sizer = this.overflowed.length ? html`<span class="sizer" aria-hidden="true" style=${styleMap({ "--_bk-tabs-sizer": `${this.overflowWidth()}px` })}></span>` : nothing;
    const list = this.linkMode ? html`<nav class="list bk-edges-viewport" part="tablist" aria-label=${ifDefined(this.label)}><slot name="tab"></slot>${sizer}</nav>` : html`<div class="list bk-edges-viewport" part="tablist" role="tablist" aria-orientation=${vertical ? "vertical" : "horizontal"}
          aria-label=${ifDefined(this.label)}><slot name="tab"></slot>${sizer}</div>`;
    const track = this.overflow === "scroll" && !vertical ? html`<div class="track bk-edges">${list}${scrollEdges("inline")}</div>` : list;
    const entries = this.menuOpen ? this.menuTabs : this.overflowed;
    const more = html`<bk-menu class="more ${entries.length ? "" : "off"}" part="more" placement="bottom-end" @select=${this.onMoreSelect}
        @click=${{ handleEvent: this.onMoreClick, capture: true }} @navigate=${this.onMoreNavigate} @open=${this.onMoreOpen} @close=${this.onMoreClose}>
      <bk-button slot="trigger" variant="ghost" size=${this.size} icon="more-horiz" label=${this.i18n.t("more")}></bk-button>
      ${repeat(entries, (t) => t, (t) => html`<bk-menu-item value=${keyOf(t, this.tabs.indexOf(t))} icon=${ifDefined(t.icon)} ?disabled=${t.disabled}
        href=${ifDefined(t.href)} target=${ifDefined(t.target)} rel=${ifDefined(t.rel)} download=${ifDefined(t.download)}>${t.text}</bk-menu-item>`)}
    </bk-menu>`;
    const add = this.addable ? html`<button class="add interactive" part="add" type="button" title=${this.addLabel || this.i18n.t("tabAdd")}
          aria-label=${this.addLabel || this.i18n.t("tabAdd")} @click=${() => emit(this, "add")}><bk-icon name="add"></bk-icon></button>` : nothing;
    return html`${this.orientation === "auto" ? html`<span class="orientation-window" aria-hidden="true"><span class="orientation-probe"></span></span>` : nothing}<div class="tabs">
      <div class="bar" part="bar">${track}${more}${this.ends.length || this.addable ? html`<div class="end">${add}<slot name="end"></slot></div>` : nothing}</div>
      <div class="panels" part="panels"><slot name="panel"></slot></div>
    </div>`;
  }
}
define("bk-tabs", BkTabs);
export {
  BkTabs
};
//# sourceMappingURL=bk-tabs.js.map
