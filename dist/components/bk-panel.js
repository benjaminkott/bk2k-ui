import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { LayoutController } from "../internal/layout.js";
import { setTriggerAria } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { isWidthStep, widthStep } from "../internal/resolve-length.js";
import { LocalizeController } from "../i18n.js";
import { BusyController, busyStyles } from "../internal/busy.js";
import { emitToggle } from "../internal/events.js";
import { StateController } from "../internal/state.js";
import { SlotController } from "../internal/slots.js";
import { base, containerContent, footerRegion, headingType, containScroll } from "../internal/styles.js";
import "./bk-button.js";
import { mutationObserver, resizeObserver } from "../internal/server.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-up.js";
import "../icons/set/sidebar-collapse.js";
import "../icons/set/sidebar-expand.js";
import "#bk/i18n/parts/en/components/bk-panel.js";
import "#bk/i18n/parts/de/components/bk-panel.js";
const SKIP = /* @__PURE__ */ new Set(["TEMPLATE", "SCRIPT", "STYLE"]);
function endsInGhost(el) {
  if (el.localName === "bk-button")
    return el.getAttribute("variant") === "ghost";
  const inner = el.localName === "bk-menu" ? el.querySelector(':scope > [slot="trigger"]') : el.localName === "bk-button-group" ? el.lastElementChild : null;
  return !!inner && endsInGhost(inner);
}
const FILLING = /* @__PURE__ */ new Set(["bk-split", "bk-columns", "bk-pane", "bk-split-grid", "bk-message-list", "bk-stage"]);
class BkPanel extends BkElement {
  static properties = {
    heading: {},
    description: {},
    level: { type: Number },
    collapsible: { type: Boolean, reflect: true },
    collapsed: { type: Boolean, reflect: true },
    side: { reflect: true, useDefault: true },
    tone: { reflect: true },
    collapseLabel: { attribute: "collapse-label" },
    expandLabel: { attribute: "expand-label" },
    persistKey: { attribute: "persist-key" },
    busy: { type: Boolean, reflect: true },
    busyLabel: { attribute: "busy-label" },
    scrollable: { state: true },
    ghostEnd: { state: true },
    strip: { state: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  /** The `collapsed` value that the markup sets. The panel goes back to it when the stored entry is removed. */
  authored;
  stored = new StateController(this, () => this.persistKey && `panel:${this.persistKey}`, {
    onChange: (v) => {
      this.authored ??= this.collapsed;
      this.collapsed = typeof v === "boolean" ? v : this.authored;
    }
  });
  internals = this.attachInternals();
  busyState = new BusyController(this, this.i18n, this.internals);
  split = null;
  /** Fraction that the panel had in the split before collapsing. */
  restoreFr = 0;
  /**
   * The minimum in px that a `bk-split` reads before `data-min`: the strip size while the panel is collapsed.
   * @internal
   */
  splitMin;
  /** Expanded by dragging: keep the size that the user dragged to. */
  keepSize = false;
  /** Collapsed because the minimums of the open panes did not fit the split. It opens again when they fit. */
  yielded = false;
  /** Opened by the user while the minimums did not fit. It stays open until they fit again. */
  held = false;
  roomWatch = resizeObserver(() => this.giveWay());
  overflow = resizeObserver(() => this.measureOverflow());
  sizer = resizeObserver(() => this.fitSplit());
  endWatch = mutationObserver(() => this.checkEnd());
  splitWatch = mutationObserver(() => this.syncContext());
  constructor() {
    super();
    this.heading = "";
    this.description = "";
    this.level = 2;
    this.collapsible = false;
    this.collapsed = false;
    this.busy = false;
    this.side = "start";
    this.collapseLabel = "";
    this.expandLabel = "";
    this.scrollable = false;
    this.ghostEnd = false;
    this.strip = true;
  }
  static styles = [base, containerContent, footerRegion, busyStyles, containScroll(".body"), css`
    :host {
      display: flex; flex-direction: column; min-width: 0; min-height: 0; block-size: 100%;
      --_bk-panel-hh: var(--bk-panel-header-height, calc(var(--bk-control-md) + var(--bk-space-4)));
      --_bk-panel-px: var(--bk-panel-header-padding, var(--bk-padding-container, var(--bk-space-4)));
      --_bk-panel-py: var(--bk-panel-row-padding, var(--bk-row-pad));
      --_bk-panel-pad: var(--bk-panel-padding, var(--bk-padding-container, var(--bk-space-4)));
      --_bk-panel-hs: var(--bk-panel-heading-size, var(--bk-type-body));
      --_bk-panel-strip: var(--bk-panel-strip-width, var(--bk-control-lg));
      --_bk-panel-divider: var(--bk-panel-divider, var(--bk-border-width) solid var(--bk-line));
    }
    /* A collapsed side column outside a split becomes as narrow as its strip. */
    :host([collapsed]:not(:state(in-split)):not(:state(header-only))) { inline-size: var(--_bk-panel-strip); flex: none; }
    :host([collapsed]:state(header-only)) { block-size: auto; }
    /* The basis auto (here, on the body and on the content) keeps the height of the content in a popover or a dialog: there
       WebKit 26.0 resolves the basis 0% to 0. */
    .panel {
      position: relative; display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; min-width: 0; overflow: hidden;
      background: var(--bk-panel-bg, var(--bk-layer-raised-bg)); color: var(--bk-panel-fg, var(--bk-text));
      --bk-ground: var(--bk-panel-bg, var(--bk-layer-raised-bg)); --bk-ground-tint: transparent;
      border: var(--bk-panel-border, none); border-radius: var(--bk-panel-radius, 0); box-shadow: var(--bk-panel-shadow, none);
    }

    .header {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end;
      gap: var(--bk-panel-header-gap, var(--bk-space-cluster)); flex: none;
      min-height: var(--_bk-panel-hh); padding-block: var(--_bk-panel-py); padding-inline: var(--_bk-panel-px);
      background: var(--bk-panel-header-bg, var(--bk-panel-bg, var(--bk-layer-raised-bg))); border-bottom: var(--_bk-panel-divider);
    }
    /* A ghost button has padding around its icon or label: it goes closer to the edge, so what shows is in line with the content. */
    .header.ghost-end { padding-inline-end: min(var(--bk-space-2), var(--_bk-panel-px)); }
    .titles { flex: 1 1 var(--bk-panel-heading-min, var(--bk-measure-min)); min-width: 0; display: grid; gap: var(--bk-space-0); }
    .heading {
      margin: 0; ${headingType} font-size: var(--_bk-panel-hs); font-weight: var(--bk-panel-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-line-height-heading); color: inherit; overflow-wrap: anywhere;
    }
    .desc {
      margin: 0; font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight);
      color: var(--bk-panel-description-color, var(--bk-text-muted)); overflow-wrap: anywhere;
    }
    .controls, .actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end;
      gap: var(--bk-panel-actions-gap, var(--bk-space-1)); min-inline-size: 0; max-inline-size: 100%; }
    .controls { flex: 0 1 auto; flex-wrap: nowrap; align-items: flex-start;
      gap: var(--bk-panel-header-gap, var(--bk-space-cluster)); }
    .actions { flex: 0 1 auto; }
    .toggle { flex: none; color: var(--bk-text-muted); }
    :host([side="end"]) .toggle { scale: -1 1; }

    .toolbar {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2); flex: none;
      padding: var(--_bk-panel-py) var(--_bk-panel-px); border-bottom: var(--_bk-panel-divider);
    }
    /* A field in the toolbar fills the free width of the row; buttons and chips keep their size. A field narrower
       than --bk-measure-min goes to a line of its own. */
    .toolbar ::slotted(:is(bk-input-text, bk-input-search, bk-input-number, bk-input-date, bk-input-date-range, bk-input-time,
      bk-input-time-zone, bk-input-group, bk-select, bk-select-tree, bk-select-cascade, bk-combobox)) {
      flex: 1 1 var(--bk-measure-min); min-inline-size: 0;
    }
    /* A scroll container is also the containing block: absolute content (sr-only text) must not escape it and scroll the page.
       No reserved gutter: a body that does not scroll keeps its padding even on both sides. */
    .body {
      --_bk-table-container-edge: 0px;
      position: relative; flex: 1 1 auto; min-height: 0; overflow: auto;
      padding: var(--_bk-panel-pad); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    .body:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* A filler runs edge to edge and scrolls inside: the body is a flex column with the content as its rest. */
    :host(:state(fills)) .body { --_bk-table-container-edge: initial; display: flex; flex-direction: column; overflow: hidden; padding: 0; }
    :host(:state(fills)) .content { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; min-width: 0; }
    /* Only the filler shrinks: its basis is its content, and the elements beside it keep their height. */
    :host(:state(fills)) .content ::slotted(*) { flex-shrink: 0; }
    :host(:state(fills)) .content ::slotted(:is(bk-split, bk-columns, bk-pane, bk-split-grid, bk-message-list, bk-stage)) { flex: 1 1 auto; min-height: 0; min-width: 0; }
    /* A conversation fills the body but keeps the padding of the body inside its scroller: the messages do not touch the edges. */
    .content ::slotted(bk-message-list) { --bk-message-list-padding: var(--_bk-panel-pad); }
    /* The frame of a stage keeps the same distance to the edges. */
    .content ::slotted(bk-stage) { --bk-stage-padding: var(--_bk-panel-pad); }
    :host([tone="neutral"]) { --_bk-panel-tone: var(--bk-neutral-soft); }
    :host([tone="accent"]) { --_bk-panel-tone: var(--bk-accent-soft); }
    :host([tone="info"]) { --_bk-panel-tone: var(--bk-info-soft); }
    :host([tone="success"]) { --_bk-panel-tone: var(--bk-success-soft); }
    :host([tone="warning"]) { --_bk-panel-tone: var(--bk-warning-soft); }
    :host([tone="danger"]) { --_bk-panel-tone: var(--bk-danger-soft); }
    :host([tone="attention"]) { --_bk-panel-tone: var(--bk-attention-soft); }
    :host([tone]) .header {
      background: linear-gradient(var(--bk-panel-tone-bg, var(--_bk-panel-tone)) 0 0), var(--bk-panel-header-bg, var(--bk-panel-bg, var(--bk-layer-raised-bg)));
    }
    .footer {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--bk-space-cluster); flex: none;
      padding: calc(var(--_bk-panel-py) + var(--bk-space-1)) var(--_bk-panel-px); border-top: var(--_bk-panel-divider);
      background: var(--bk-panel-footer-bg, var(--bk-panel-bg, var(--bk-layer-raised-bg)));
    }

    /* Collapsed: only the header (vertical layouts) or a strip with the heading on its side. */
    :host([collapsed]) .toolbar, :host([collapsed]) .body, :host([collapsed]) .footer { display: none; }
    :host([collapsed]:state(header-only)) .header { border-bottom: none; }
    .panel.strip .header {
      flex: 1; flex-direction: column; flex-wrap: nowrap; justify-content: flex-start; gap: var(--bk-space-3);
      inline-size: 100%; min-width: var(--_bk-panel-strip); padding: var(--bk-space-2) 0 var(--bk-space-4); border-bottom: none;
    }
    /* The whole strip expands a collapsible panel */
    :host([collapsible]) .panel.strip .header { cursor: pointer; }
    .panel.strip .controls { order: -1; flex: none; }
    .panel.strip .actions, .panel.strip .desc { display: none; }
    .panel.strip .titles { flex: none; display: block; }
    .panel.strip .heading {
      writing-mode: vertical-rl; max-block-size: 100%; color: var(--bk-text-muted);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font-weight: var(--bk-weight-medium); font-size: var(--bk-type-small);
    }
    @media (hover: hover) { :host([collapsible]) .panel.strip .header:hover .heading { color: var(--bk-text); } }

    @media (forced-colors: active) {
      .panel { border: var(--bk-border-width) solid CanvasText; }
    }
  `];
  /** The body element that scrolls (use it for scrollTo or as an IntersectionObserver root). */
  get scroller() {
    return this.renderRoot?.querySelector(".body") ?? null;
  }
  connectedCallback() {
    super.connectedCallback();
    this.syncContext();
    if (this.hasUpdated) {
      this.observeBody();
      this.checkEnd();
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.overflow.disconnect();
    this.sizer.disconnect();
    this.splitWatch.disconnect();
    this.endWatch.disconnect();
    this.roomWatch.disconnect();
    this.split?.removeEventListener("change", this.onSplitChange);
    this.split = null;
  }
  /** Collapses or expands the panel (as the toggle button does, firing `toggle`). */
  toggle(force) {
    const next = force ?? !this.collapsed;
    if (next === this.collapsed)
      return;
    this.yielded = false;
    const room = next ? void 0 : this.roomOf(true);
    this.held = !!room && room.need > room.room + 0.5;
    this.collapsed = next;
    this.stored.set(next);
    emitToggle(this, !next);
    if (room) {
      for (const pane of room.panes)
        if (pane instanceof BkPanel && pane !== this)
          pane.held = false;
    }
    this.nudge();
  }
  /** The other panels of the split decide again, with the space that this panel released or used. */
  nudge() {
    void this.updateComplete.then(() => {
      if (!this.split)
        return;
      for (const pane of this.panesOf(this.split))
        if (pane instanceof BkPanel && pane !== this)
          pane.giveWay();
    });
  }
  t(key) {
    return this.i18n.t(key);
  }
  /** The parent split and its orientation decide the collapsed form. */
  syncContext() {
    const parent = this.parentElement;
    const split = parent?.localName === "bk-split" ? parent : null;
    if (split !== this.split) {
      this.splitWatch.disconnect();
      this.roomWatch.disconnect();
      this.split?.removeEventListener("change", this.onSplitChange);
      this.split = split;
      if (split) {
        this.roomWatch.observe(split);
        this.splitWatch.observe(split, { attributes: true, attributeFilter: ["orientation", "axis", "stacked"] });
        split.addEventListener("change", this.onSplitChange);
      }
    }
    const vertical = !!split && (split.axis === "vertical" || split.hasAttribute("stacked"));
    this.strip = !vertical;
    this.setState("in-split", !!split);
    this.setState("header-only", vertical);
    if (this.hasUpdated && this.collapsed)
      this.syncSplit();
    if (this.yielded)
      this.giveWay();
  }
  setState(name, on) {
    try {
      on ? this.internals.states.add(name) : this.internals.states.delete(name);
    } catch {
    }
  }
  firstUpdated() {
    this.observeBody();
  }
  observeBody() {
    const body = this.scroller;
    this.overflow.observe(body);
    this.overflow.observe(body.firstElementChild);
    this.fill.request();
  }
  /** Reads the last visible control of the `actions`, and watches the attributes that change it. */
  checkEnd = () => {
    const slot = this.renderRoot.querySelector('slot[name="actions"]');
    const controls = slot?.assignedElements({ flatten: true }) ?? [];
    this.endWatch.disconnect();
    for (const el of controls)
      this.endWatch.observe(el, { attributes: true, attributeFilter: ["hidden", "variant"], childList: true, subtree: true });
    const last = controls.filter((el) => !el.hasAttribute("hidden")).at(-1);
    this.ghostEnd = !!last && endsInGhost(last);
  };
  /** A filler (split, columns, pane, or a child with flex: 1) fills the body edge to edge: no padding, no gutter. */
  fill = new LayoutController(this, () => {
    const slot = this.renderRoot.querySelector(".content slot");
    const children = slot?.assignedElements() ?? [];
    const fills = children.some((el) => FILLING.has(el.localName) || Number.parseFloat(getComputedStyle(el).flexGrow) > 0);
    return () => {
      fills ? this.internals.states.add("fills") : this.internals.states.delete("fills");
    };
  });
  updated(changed) {
    const toggle = this.renderRoot.querySelector(".toggle");
    if (toggle)
      setTriggerAria(toggle, { expanded: !this.collapsed });
    if (changed.has("collapsed")) {
      if (this.collapsed)
        this.syncSplit();
      else if (changed.get("collapsed") === true)
        this.syncSplit(true);
    }
  }
  measureOverflow() {
    const body = this.scroller;
    if (!body)
      return;
    const over = body.scrollHeight > body.clientHeight + 1 || body.scrollWidth > body.clientWidth + 1;
    if (over !== this.scrollable)
      this.scrollable = over;
  }
  // --- split integration ----------------------------------------------------------------------
  panesOf(split) {
    return [...split.children].filter((el) => el instanceof HTMLElement && !SKIP.has(el.tagName));
  }
  get axisVertical() {
    return this.split?.axis === "vertical";
  }
  /** Size that the collapsed panel needs along the axis of the split: the strip width or the header height. */
  collapsedSize() {
    const header = this.renderRoot.querySelector(".header");
    if (this.axisVertical)
      return header?.offsetHeight || 44;
    const strip = header?.parentElement?.classList.contains("strip") ? parseFloat(getComputedStyle(header).minWidth) : NaN;
    return Number.isFinite(strip) && strip > 0 ? strip : 44;
  }
  onSplitChange = (e) => {
    if (e.target !== this.split || !this.collapsed)
      return;
    const size = this.axisVertical ? this.offsetHeight : this.offsetWidth;
    if (size > this.collapsedSize() * 2) {
      this.restoreFr = 0;
      this.keepSize = true;
      this.toggle(false);
    }
  };
  /** Applies the collapsed state to a parent split: shrink to the strip, or (`expand`) restore the space. */
  syncSplit(expand = false) {
    const split = this.split;
    this.sizer.disconnect();
    if (!split || split.hasAttribute("stacked"))
      return;
    if (this.collapsed) {
      this.sizer.observe(this);
      this.fitSplit();
    } else if (expand) {
      this.expandInSplit();
    }
  }
  restoreMin() {
    if (this.splitMin === void 0)
      return;
    this.splitMin = void 0;
    this.split?.requestUpdate();
  }
  /** Keeps the track of a collapsed panel at the strip size (on collapse and when the split resizes). */
  fitSplit() {
    const split = this.split;
    if (!split || !this.collapsed || split.hasAttribute("stacked") || split.hasAttribute("resizing"))
      return;
    const panes = this.panesOf(split);
    const i = panes.indexOf(this);
    const sizes = [...split.sizes ?? []];
    if (i < 0 || panes.length < 2 || sizes.length !== panes.length)
      return;
    const vertical = this.axisVertical;
    const room = panes.reduce((sum, p) => sum + (vertical ? p.offsetHeight : p.offsetWidth), 0);
    if (room <= 0)
      return;
    const want = this.collapsedSize();
    const current = sizes[i] * room;
    if (Math.abs(current - want) < 1.5)
      return;
    this.splitMin = Math.ceil(want);
    if (!this.restoreFr && current > want * 1.5)
      this.restoreFr = sizes[i];
    const target = want / room;
    const j = i + 1 < panes.length ? i + 1 : i - 1;
    sizes[j] += sizes[i] - target;
    sizes[i] = target;
    split.sizes = sizes;
  }
  // --- giving way -----------------------------------------------------------------------------
  /** The minimum of a pane along the axis of the split in px, as the split reads it. A collapsed panel needs its strip. */
  minPx(pane, room, open = false) {
    const panel = pane instanceof BkPanel ? pane : void 0;
    if (panel?.collapsed && !open)
      return panel.collapsedSize();
    const names = [this.axisVertical ? "data-min-block" : "data-min-inline", "data-min"];
    const raw = names.map((name) => pane.getAttribute(name)).find((v) => v != null)?.trim();
    if (isWidthStep(raw))
      return widthStep(pane, raw);
    const n = parseFloat(raw ?? "");
    return raw?.endsWith("%") && Number.isFinite(n) && n > 0 ? n / 100 * room : 0;
  }
  /** The space that the panes of the split share and the space that their minimums need, in px (`open`: as if this panel was open). */
  roomOf(open = false) {
    const split = this.split;
    if (!split || split.hasAttribute("stacked") || split.hasAttribute("float-below"))
      return void 0;
    const vertical = this.axisVertical;
    const panes = this.panesOf(split);
    const room = panes.reduce((sum, p) => sum + (vertical ? p.offsetHeight : p.offsetWidth), 0);
    if (room <= 0)
      return void 0;
    const need = panes.reduce((sum, p) => sum + this.minPx(p, room, open && p === this), 0);
    return { panes, room, need };
  }
  /**
   * Collapses the panel for the other panes. It collapses while the minimums of the open panes do not fit the split, and opens again when
   * they fit. The first collapsible panel collapses first and opens last, so the panels do not all move at once.
   */
  giveWay() {
    if (!this.collapsible && !this.yielded)
      return;
    if (this.yielded && (!this.collapsed || this.split?.hasAttribute("stacked"))) {
      const reopen = this.collapsed;
      this.yielded = false;
      if (reopen)
        this.yieldTo(false);
      return;
    }
    const now = this.roomOf();
    if (!now)
      return;
    const { panes, room, need } = now;
    const i = panes.indexOf(this);
    const panels = (list) => list.filter((p) => p instanceof BkPanel);
    if (!this.collapsed) {
      if (need <= room + 0.5)
        this.held = false;
      else if (!this.held && !panels(panes.slice(0, i)).some((p) => p.collapsible && !p.collapsed && !p.held))
        this.yieldTo(true);
    } else if (this.yielded) {
      const open = this.roomOf(true);
      if (open.need <= room + 0.5 && !panels(panes.slice(i + 1)).some((p) => p.yielded))
        this.yieldTo(false);
    }
  }
  /** Collapses or opens the panel for the space of the split. The user did not choose it, so the panel does not store it in the app state. */
  yieldTo(collapsed) {
    this.yielded = collapsed;
    this.collapsed = collapsed;
    emitToggle(this, !collapsed);
    this.nudge();
  }
  expandInSplit() {
    const split = this.split;
    this.restoreMin();
    if (this.keepSize) {
      this.keepSize = false;
      return;
    }
    const panes = this.panesOf(split);
    const i = panes.indexOf(this);
    const sizes = [...split.sizes ?? []];
    if (i < 0 || sizes.length !== panes.length)
      return;
    const want = this.restoreFr || 1 / panes.length;
    this.restoreFr = 0;
    if (sizes[i] >= want)
      return;
    const j = i + 1 < panes.length ? i + 1 : i - 1;
    const give = Math.min(want - sizes[i], Math.max(0, sizes[j] - 0.1));
    sizes[i] += give;
    sizes[j] -= give;
    split.sizes = sizes;
  }
  // --- rendering ------------------------------------------------------------------------------
  onHeaderClick(e) {
    if (!this.collapsed || !this.strip || !this.collapsible)
      return;
    if (e.composedPath().some((n) => n instanceof Element && n.classList?.contains("toggle")))
      return;
    this.toggle(false);
  }
  render() {
    const f = this.slots;
    const strip = this.collapsed && this.strip;
    const toggleLabel = this.collapsed ? this.expandLabel || this.t("expandPanel") : this.collapseLabel || this.t("collapsePanel");
    const icon = this.strip ? this.collapsed ? "sidebar-expand" : "sidebar-collapse" : this.collapsed ? "chevron-down" : "chevron-up";
    const scrolls = this.scrollable && !this.collapsed;
    const region = scrolls && !!this.heading;
    return html`<div class="panel ${strip ? "strip" : ""}" part="base">
      <div class="header ${this.collapsible || this.ghostEnd ? "ghost-end" : ""}" part="header"
          ?hidden=${!this.heading && !this.description && !f.has("header") && !f.has("actions") && !this.collapsible && !this.collapsed}
          ?inert=${this.busyState.inert} @click=${this.onHeaderClick}>
        <div class="titles">
          <slot name="header">
            ${this.heading ? html`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : nothing}
            ${this.description ? html`<p class="desc" part="description">${this.description}</p>` : nothing}
          </slot>
        </div>
        <div class="controls" ?hidden=${!this.collapsible && (!f.has("actions") || this.collapsed)}>
          <div class="actions" part="actions" ?hidden=${!f.has("actions") || this.collapsed}><slot name="actions" @slotchange=${this.checkEnd}></slot></div>
          ${this.collapsible ? html`<bk-button variant="ghost" class="toggle" part="toggle" size="sm" icon=${icon} label=${toggleLabel} @click=${() => this.toggle()}></bk-button>` : nothing}
        </div>
      </div>
      <div class="toolbar" part="toolbar" ?inert=${this.busyState.inert} ?hidden=${!f.has("toolbar")}><slot name="toolbar"></slot></div>
      <div class="body" part="body" ?inert=${this.busyState.inert} role=${region ? "region" : nothing} tabindex=${scrolls ? "0" : nothing}
          aria-label=${region ? this.heading : nothing}><div class="content"><slot @slotchange=${this.fill.request}></slot></div></div>
      <div class="footer" part="footer" ?inert=${this.busyState.inert} ?hidden=${!f.has("footer")}><slot name="footer"></slot></div>
      ${this.busyState.veil()}
    </div>`;
  }
}
define("bk-panel", BkPanel);
export {
  BkPanel
};
//# sourceMappingURL=bk-panel.js.map
