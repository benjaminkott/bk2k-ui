import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { ChoiceItem, choiceItemStyles } from "../internal/choice-item.js";
import { srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import { lightDom } from "../internal/server.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-tabs-item.js";
import "#bk/i18n/parts/de/components/bk-tabs-item.js";
import "#bk/i18n/parts/load/components/bk-tabs-item.js";
class BkTabsItem extends ChoiceItem {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    ...ChoiceItem.properties,
    selected: { type: Boolean },
    tabRole: { state: true },
    tabStop: { state: true },
    controls: { state: true },
    removable: { type: Boolean, reflect: true },
    closeLabel: { attribute: "close-label" },
    dot: { type: Boolean, reflect: true },
    dotLabel: { attribute: "dot-label" }
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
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
  setTabState(state) {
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
  get labelOnHost() {
    return false;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("selected"))
      this.internals.states[this.selected ? "add" : "delete"]("selected");
  }
  /** The inner box is the tab: it has the role, the ARIA state, the name and the roving tabindex. */
  renderBox(cls, inner) {
    if (!this.tabRole)
      return super.renderBox(cls, inner);
    const hint = this.removable && !this.disabled;
    return html`<span class=${cls} part="base" title=${ifDefined(this.tip)} role="tab" tabindex=${this.tabStop && !this.disabled ? "0" : "-1"}
      aria-selected=${this.selected ? "true" : "false"} aria-disabled=${ifDefined(this.disabled ? "true" : void 0)}
      aria-label=${ifDefined(this.label || void 0)} aria-keyshortcuts=${ifDefined(hint ? "Delete" : void 0)}
      aria-description=${ifDefined(hint ? this.i18n.t("tabCloseHint") : void 0)}
      .ariaControlsElements=${this.controls ? [this.controls] : null}>${inner}</span>`;
  }
  renderMark() {
    return this.dot ? html`<span class="dot" part="dot"></span><span class="sr-only">${this.dotLabel || this.i18n.t("tabDot")}</span>` : nothing;
  }
  /** The text of the tab: its `label` or its content. */
  get text() {
    return this.label || lightDom(this)?.textContent?.replace(/\s+/g, " ").trim() || this.value;
  }
  /** Asks to remove the tab: fires `remove`. Returns false when a listener cancelled it. */
  requestRemove() {
    if (!this.removable || this.disabled)
      return false;
    return emitDetail(this, "remove", { value: this.value }, true);
  }
  render() {
    if (!this.removable || this.href)
      return super.render();
    const label = this.closeLabel || this.i18n.t("tabClose", { item: this.text });
    return html`${super.render()}<span class="close" part="close" aria-hidden="true" title=${label}
      @click=${(e) => {
      e.stopPropagation();
      this.requestRemove();
    }}><bk-icon name="close"></bk-icon></span>`;
  }
  get current() {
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
    @media (forced-colors: active) {
      .item::after { background: Highlight; }
      .item.current { outline: var(--bk-border-width) solid Highlight; }
      span.item:focus-visible { outline: var(--bk-focus-ring); }
    }
  `];
}
define("bk-tabs-item", BkTabsItem);
export {
  BkTabsItem
};
//# sourceMappingURL=bk-tabs-item.js.map
