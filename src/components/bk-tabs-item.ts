import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { ChoiceItem, choiceItemStyles } from "../internal/choice-item.js";
import { srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import { lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
// end of icons

export type { NavigateDetail } from "../internal/link.js";

export interface TabRemoveDetail {
  /** The `value` of the tab that asks to be removed. */
  value: string;
}

/** The state of a tab in its list. `<bk-tabs>` gives it to each tab with `setTabState()`. */
export interface TabState {
  /** The tab is an ARIA tab (false for link tabs). */
  tab: boolean;
  /** The tab is the selected one. */
  selected: boolean;
  /** The tab is the Tab stop of the list (roving tabindex). */
  tabStop: boolean;
  /** The panel that the tab controls. */
  controls: Element | null;
  /** The tab does not fit the row and is in the "More" menu. */
  overflow: boolean;
}

/**
 * One tab of a `<bk-tabs>`. Use it only as a direct child of `<bk-tabs>`. The tabs element gives the tab its
 * state (`setTabState()`). The tab renders the role `tab`, `aria-selected`, `aria-controls` and the roving
 * `tabindex` on its inner box, so the tabs write no attributes on the element of the app (server HTML stays as it is).
 * The custom states `:state(selected)` and `:state(overflow)` (the tab is in the "More" menu) are for the CSS of an app.
 *
 * With `href` the tab renders a real link (router-driven tabs): no tab panel is needed, the
 * selected link has `aria-current="page"`.
 *
 * `removable` adds a close button. A click on it fires a `remove` event that bubbles, is composed and cancelable.
 * The Delete key on the focused tab fires it too. Unless a `remove` listener calls `preventDefault()`, the tabs
 * remove the tab and its panel and select a neighbour. The button is a pointer target only (a tab cannot contain a control): the keyboard uses Delete.
 * The tab announces this with `aria-keyshortcuts="Delete"` and the description "Press Delete to close".
 *
 * Styled by the `--bk-tabs-*` tokens documented on `<bk-tabs>`.
 *
 * `dot` shows a small attention mark: something new in the tab, without a number. Screen
 * readers announce the text of `tabDot` ("New activity"); `dot-label` overrides it.
 *
 * In a horizontal list the dot and the count follow the label. In a vertical list the tab fills the width
 * and has a grid. The dot is first (when one tab has a dot, every tab reserves its column, so the labels start at the same position). Then come the start content and the label. The count is at the
 * end of the row, so the counts of all tabs are in one column. The layout
 * follows the writing direction.
 *
 * i18n keys: `tabClose` (name of the close button; `close-label` overrides it), `tabCloseHint`
 * (description of a removable tab), `tabDot` (what the dot says).
 *
 * @slot - Label.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content; the `count` attribute is a shorthand for a count badge here.
 * @csspart base - The tab box (a `<span>`, or an `<a>` with `href`).
 * @csspart count - The count badge (at the end of the row in a vertical list).
 * @csspart close - The close button of a `removable` tab.
 * @csspart dot - The attention mark of a `dot` tab (before the start content in a vertical list).
 * @cssprop --bk-tabs-dot-bg - Colour of the dot (default --bk-attention-solid).
 * @cssprop --bk-tabs-dot-size - Size of the dot (default --bk-space-2).
 * @cssprop --bk-tabs-close-size - Size of the close button (default --bk-space-6).
 * @cssprop --bk-tabs-close-fg - Colour of the close icon (default --bk-text-muted).
 * @cssprop --bk-tabs-close-hover-bg - Background of the close button on hover (default --bk-hover).
 * @cssprop --bk-tabs-close-radius - Corner radius of the close button (default --bk-radius-sm).
 * @fires {CustomEvent<TabRemoveDetail>} remove - The user closes the tab (close button or Delete). Bubbles, composed, cancelable; `detail` is `{ value }`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. Bubbles, composed, cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-tabs-item
 */
export class BkTabsItem extends ChoiceItem {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    ...ChoiceItem.properties,
    selected: { type: Boolean },
    tabRole: { state: true },
    tabStop: { state: true },
    controls: { state: true },
    removable: { type: Boolean, reflect: true },
    closeLabel: { attribute: "close-label" },
    dot: { type: Boolean, reflect: true },
    dotLabel: { attribute: "dot-label" },
  };

  /** Set by `<bk-tabs>` on the selected tab; do not set it yourself. */
  declare selected: boolean;
  /** Shows a close button; the tab fires a cancelable `remove` event on it and on Delete. */
  declare removable: boolean;
  /** Name of the close button (default: i18n `tabClose` with the tab's text). */
  declare closeLabel: string | undefined;

  /** An attention mark after the label: something new, without a number. */
  declare dot: boolean;
  /** What a screen reader announces for the dot (default: i18n `tabDot`). */
  declare dotLabel: string | undefined;

  /** The tab is an ARIA tab (false while its list contains links). */
  private declare tabRole: boolean;
  /** The tab is the Tab stop of its list. */
  private declare tabStop: boolean;
  /** The panel of the tab. */
  private declare controls: Element | null;

  private i18n = new LocalizeController(this);
  private readonly internals = this.attachInternals();

  constructor() {
    super();
    this.selected = false;
    this.removable = false;
    this.dot = false;
    this.tabRole = true;
    this.tabStop = false;
    this.controls = null;
  }

  /** `<bk-tabs>` calls it on each update: the state of the tab in its list. An app does not call it. */
  setTabState(state: TabState) {
    this.selected = state.selected;
    this.tabRole = state.tab;
    this.tabStop = state.tabStop;
    this.controls = state.controls;
    this.internals.states[state.overflow ? "add" : "delete"]("overflow");
  }

  /** True while the tab does not fit the row and is in the "More" menu. */
  get overflowed() {
    return this.internals.states.has("overflow");
  }

  /** Focuses the tab: its inner box (its link in link mode). */
  focus(options?: FocusOptions) {
    const box = !this.href ? this.renderRoot?.querySelector<HTMLElement>("span.item") : null;
    if (box) box.focus(options);
    else super.focus(options);
  }

  protected get labelOnHost() {
    return false;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("selected")) this.internals.states[this.selected ? "add" : "delete"]("selected");
  }

  /** The inner box is the tab: it has the role, the ARIA state, the name and the roving tabindex. */
  protected renderBox(cls: string, inner: unknown) {
    if (!this.tabRole) return super.renderBox(cls, inner);
    // The Delete key is on the tab, so is the hint. Every render: the locale can change.
    const hint = this.removable && !this.disabled;
    return html`<span class=${cls} part="base" title=${ifDefined(this.tip)} role="tab" tabindex=${this.tabStop && !this.disabled ? "0" : "-1"}
      aria-selected=${this.selected ? "true" : "false"} aria-disabled=${ifDefined(this.disabled ? "true" : undefined)}
      aria-label=${ifDefined(this.label || undefined)} aria-keyshortcuts=${ifDefined(hint ? "Delete" : undefined)}
      aria-description=${ifDefined(hint ? this.i18n.t("tabCloseHint") : undefined)}
      .ariaControlsElements=${this.controls ? [this.controls] : null}>${inner}</span>`;
  }

  protected renderMark() {
    return this.dot ? html`<span class="dot" part="dot"></span><span class="sr-only">${this.dotLabel || this.i18n.t("tabDot")}</span>` : nothing;
  }

  /** The text of the tab: its `label` or its content. */
  get text() {
    return this.label || lightDom(this)?.textContent?.replace(/\s+/g, " ").trim() || this.value;
  }

  /** Asks to remove the tab: fires `remove`. Returns false when a listener cancelled it. */
  requestRemove() {
    if (!this.removable || this.disabled) return false;
    return emitDetail<TabRemoveDetail>(this, "remove", { value: this.value }, true);
  }

  render() {
    if (!this.removable || this.href) return super.render();
    const label = this.closeLabel || this.i18n.t("tabClose", { item: this.text });
    return html`${super.render()}<span class="close" part="close" aria-hidden="true" title=${label}
      @click=${(e: Event) => { e.stopPropagation(); this.requestRemove(); }}><bk-icon name="close"></bk-icon></span>`;
  }

  protected get current() {
    return this.selected;
  }

  // Size- and variant-dependent values come as private --_bk-tab-* variables from <bk-tabs>.
  static styles = [...choiceItemStyles, srOnly, css`
    /* A tab in the "More" menu keeps its box for the measurement but takes no space. The rule is in the item:
       Chromium crashes with :state() inside ::slotted() of the tabs. */
    :host(:state(overflow)) {
      position: absolute !important; inset-block-start: 0 !important; inset-inline-start: 0 !important;
      visibility: hidden !important; pointer-events: none !important;
    }
    :host {
      flex: none;
      --_bk-ci-height: var(--_bk-tab-h, var(--bk-control-md));
      --_bk-ci-min-width: var(--bk-space-6);
      --_bk-ci-padding: var(--_bk-tab-px, var(--bk-space-3));
      --_bk-ci-gap: var(--bk-tabs-tab-gap, var(--bk-space-2));
      --_bk-ci-justify: var(--_bk-tab-justify, center);
      --_bk-ci-radius: var(--_bk-tab-radius, var(--bk-tabs-tab-radius, var(--bk-radius-sm)));
      --_bk-ci-font-size: var(--_bk-tab-fs, var(--bk-type-body));
      --_bk-ci-font-weight: var(--bk-tabs-tab-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      --_bk-ci-icon-size: var(--_bk-tab-icon, var(--bk-control-icon-md));
      --_bk-ci-icon-color: var(--bk-tabs-tab-icon-color, currentColor);
      --_bk-ci-fg: var(--bk-tabs-tab-fg, var(--bk-text-muted));
      --_bk-ci-hover-fg: var(--bk-tabs-tab-hover-fg, var(--bk-text));
      --_bk-ci-hover-bg: var(--bk-tabs-tab-hover-bg, var(--bk-hover));
      --_bk-ci-pressed-bg: var(--bk-tabs-tab-pressed-bg, var(--bk-pressed));
      --_bk-ci-selected-fg: var(--_bk-tab-fg-selected, var(--bk-tabs-tab-selected-fg, var(--bk-text)));
      --_bk-ci-selected-bg: var(--_bk-tab-bg-selected, transparent);
      --_bk-ci-count-bg: var(--bk-tabs-count-bg, var(--bk-count-bg));
      --_bk-ci-count-fg: var(--bk-tabs-count-fg, var(--bk-count-fg));
      --_bk-ci-count-selected-bg: var(--bk-tabs-count-selected-bg, var(--bk-count-selected-bg));
      --_bk-ci-count-selected-fg: var(--bk-tabs-count-selected-fg, var(--bk-count-selected-fg));
    }
    /* Tabs stand on the line of the row: the corners on the side of the line are square. */
    .item {
      border-end-start-radius: var(--_bk-tab-radius-es, var(--_bk-ci-radius));
      border-end-end-radius: var(--_bk-tab-radius-ee, var(--_bk-ci-radius));
      border-start-end-radius: var(--_bk-tab-radius-se, var(--_bk-ci-radius));
    }
    .icon-only { inline-size: var(--_bk-ci-height); }
    /* Vertical list (bk-tabs sets the variables): a grid of mark, start, label and end; the end column lines up. */
    .item { display: var(--_bk-tab-display, inline-flex); grid-template-columns: var(--_bk-tab-columns, none); column-gap: var(--_bk-tab-column-gap, var(--_bk-ci-gap)); }
    .dot { grid-row: var(--_bk-tab-row, auto); grid-column: var(--_bk-tab-col-mark, auto); }
    .label { grid-row: var(--_bk-tab-row, auto); grid-column: var(--_bk-tab-col-label, auto); }
    slot[name="start"] > bk-icon, ::slotted([slot="start"]) { grid-row: var(--_bk-tab-row, auto); grid-column: var(--_bk-tab-col-start, auto); }
    .count, ::slotted([slot="end"]) { grid-row: var(--_bk-tab-row, auto); grid-column: var(--_bk-tab-col-end, auto); }
    .dot { margin-inline-end: var(--_bk-tab-dot-gap, var(--_bk-tab-mark-gap, 0)); justify-self: center; }
    slot[name="start"] > bk-icon, ::slotted([slot="start"]) { margin-inline-end: var(--_bk-tab-mark-gap, 0); }
    .count, ::slotted([slot="end"]) { margin-inline-start: var(--_bk-tab-mark-gap, 0); }
    /* The close button sits at the end of the tab; the label leaves room for it. */
    :host([removable]) .item { padding-inline-end: calc(var(--bk-tabs-close-size, var(--bk-space-6)) + var(--bk-space-2)); }
    .close {
      position: absolute; inset-block: 0; inset-inline-end: var(--bk-space-1); margin-block: auto; padding: 0;
      display: inline-grid; place-items: center; inline-size: var(--bk-tabs-close-size, var(--bk-space-6)); block-size: var(--bk-tabs-close-size, var(--bk-space-6));
      border-radius: var(--bk-tabs-close-radius, var(--bk-radius-sm)); background: transparent;
      color: var(--bk-tabs-close-fg, var(--bk-text-muted)); cursor: pointer; --bk-icon-size: var(--bk-icon-xs);
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) { .close:hover { background: var(--bk-tabs-close-hover-bg, var(--bk-hover)); color: var(--bk-text); } }
    .close::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .close:active { background: var(--bk-tabs-tab-pressed-bg, var(--bk-pressed)); }
    :host([disabled]) .close { display: none; }
    .dot {
      flex: none; inline-size: var(--bk-tabs-dot-size, var(--bk-space-2)); block-size: var(--bk-tabs-dot-size, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--bk-tabs-dot-bg, var(--bk-attention-solid));
    }
    @media (forced-colors: active) { .dot { background: Highlight; border: var(--bk-border-width) solid CanvasText; } }
    /* Selection indicator (underline variant): a bar on the edge facing the panels */
    .item::after {
      content: ""; position: absolute; pointer-events: none; inset: var(--_bk-tab-indicator-inset, auto 0 0 0);
      block-size: var(--_bk-tab-indicator-block, var(--bk-tabs-indicator-width, var(--bk-indicator-width))); inline-size: var(--_bk-tab-indicator-inline, auto);
      border-radius: var(--bk-radius-full); background: var(--bk-tabs-indicator, var(--bk-accent-solid));
      display: var(--_bk-tab-indicator-display, block); opacity: 0; scale: var(--_bk-tab-indicator-scale, 0.5 1);
      transition: opacity var(--bk-duration) var(--bk-ease), scale var(--bk-duration) var(--bk-ease);
    }
    .item.current::after { opacity: 1; scale: 1; }
    /* The inner box takes the focus: the ring only for keyboard focus, inside the tab (the row clips). */
    span.item:focus { outline: none; }
    span.item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    @media (forced-colors: active) {
      .item::after { background: Highlight; }
      .item.current { outline: var(--bk-border-width) solid Highlight; }
      span.item:focus-visible { outline: var(--bk-focus-ring); }
    }
  `];
}

define("bk-tabs-item", BkTabsItem);

declare global {
  interface HTMLElementTagNameMap { "bk-tabs-item": BkTabsItem; }
}
