import { css } from "lit";
import { define } from "../internal/define.js";
import { ChoiceItem, choiceItemStyles } from "../internal/choice-item.js";
import "./bk-icon.js";

/**
 * One tab of a `<bk-tabs>`. Only meaningful as a direct child of `<bk-tabs>`, which wires up its
 * role, `aria-selected`, `aria-controls`, roving `tabindex` and `selected` state.
 *
 * With `href` the tab renders a real link (router-driven tabs): no tab panel is needed, the
 * selected link gets `aria-current="page"`.
 *
 * Styled by the `--bk-tabs-*` tokens documented on `<bk-tabs>`.
 *
 * @slot - Label.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content; the `count` attribute is a shorthand for a count badge here.
 * @csspart base - The tab box (a `<span>`, or an `<a>` with `href`).
 * @csspart count - The count badge.
 *
 * @tag bk-tabs-item
 */
export class BkTabsItem extends ChoiceItem {
  static properties = {
    ...ChoiceItem.properties,
    selected: { type: Boolean, reflect: true },
  };

  /** Set by `<bk-tabs>` on the selected tab; don't set it yourself. */
  declare selected: boolean;

  constructor() {
    super();
    this.selected = false;
  }

  protected get current() {
    return this.selected;
  }

  // Size- and variant-dependent values come as private --_tab-* variables from <bk-tabs>.
  static styles = [...choiceItemStyles, css`
    :host {
      flex: none;
      --_ci-height: var(--_tab-h, var(--bk-control-md));
      --_ci-min-width: var(--bk-target-min);
      --_ci-padding: var(--_tab-px, var(--bk-space-3));
      --_ci-gap: var(--bk-tabs-tab-gap, var(--bk-space-2));
      --_ci-justify: var(--_tab-justify, center);
      --_ci-radius: var(--_tab-radius, var(--bk-tabs-tab-radius, var(--bk-radius-sm)));
      --_ci-font-size: var(--_tab-fs, var(--bk-type-body));
      --_ci-font-weight: var(--bk-tabs-tab-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      --_ci-icon-size: var(--_tab-icon, var(--bk-control-icon-md));
      --_ci-icon-color: var(--bk-tabs-tab-icon-color, currentColor);
      --_ci-fg: var(--bk-tabs-tab-fg, var(--bk-text-muted));
      --_ci-hover-fg: var(--bk-tabs-tab-hover-fg, var(--bk-text));
      --_ci-hover-bg: var(--bk-tabs-tab-hover-bg, var(--bk-hover));
      --_ci-pressed-bg: var(--bk-tabs-tab-pressed-bg, var(--bk-pressed));
      --_ci-selected-fg: var(--_tab-fg-selected, var(--bk-tabs-tab-selected-fg, var(--bk-text)));
      --_ci-selected-bg: var(--_tab-bg-selected, transparent);
      --_ci-count-bg: var(--bk-tabs-count-bg, var(--bk-count-bg));
      --_ci-count-fg: var(--bk-tabs-count-fg, var(--bk-count-fg));
      --_ci-count-selected-bg: var(--bk-tabs-count-selected-bg, var(--bk-count-selected-bg));
      --_ci-count-selected-fg: var(--bk-tabs-count-selected-fg, var(--bk-count-selected-fg));
    }
    .icon-only { inline-size: var(--_ci-height); }
    /* Selection indicator (underline variant): a bar on the edge facing the panels */
    .item::after {
      content: ""; position: absolute; pointer-events: none; inset: var(--_tab-indicator-inset, auto 0 0 0);
      block-size: var(--_tab-indicator-block, var(--bk-tabs-indicator-width, var(--bk-indicator-width))); inline-size: var(--_tab-indicator-inline, auto);
      border-radius: var(--bk-radius-full); background: var(--bk-tabs-indicator, var(--bk-accent-solid));
      display: var(--_tab-indicator-display, block); opacity: 0; scale: var(--_tab-indicator-scale, 0.5 1);
      transition: opacity var(--bk-duration) var(--bk-ease), scale var(--bk-duration) var(--bk-ease);
    }
    :host([selected]) .item::after { opacity: 1; scale: 1; }
    @media (forced-colors: active) {
      .item::after { background: Highlight; }
      :host([selected]) .item { outline: var(--bk-border-width) solid Highlight; }
    }
  `];
}

define("bk-tabs-item", BkTabsItem);

declare global {
  interface HTMLElementTagNameMap { "bk-tabs-item": BkTabsItem; }
}
