import { css, html } from "lit";
import { define } from "../internal/define.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { ChoiceItem, choiceItemStyles } from "../internal/choice-item.js";
import { collapseRules, visuallyHidden } from "../internal/styles.js";
import "./bk-icon.js";
import { ownText } from "../internal/own-text.js";
class BkSegmentedItem extends ChoiceItem {
  static properties = {
    ...ChoiceItem.properties,
    checked: { type: Boolean, attribute: false },
    collapse: { reflect: true }
  };
  internals = this.attachInternals();
  group = { radio: false, tabStop: false, disabled: false };
  constructor() {
    super();
    this.checked = false;
  }
  /**
   * `<bk-segmented>` calls this method: `radio` makes the inner box a radio, `tabStop` makes it the tab stop of the
   * group, `disabled` is the disabled state of the group.
   */
  setGroupState(o) {
    const g = this.group;
    if (g.radio === o.radio && g.tabStop === o.tabStop && g.disabled === o.disabled)
      return;
    this.group = { ...o };
    this.requestUpdate();
  }
  /**
   * `<bk-segmented>` reads this width to find the number of columns: the content with its padding, without the space that
   * the segment gets in a row that it fills. The label never wraps, so the width does not depend on the layout.
   */
  naturalWidth() {
    const box = this.renderRoot?.querySelector(".item");
    if (!box?.offsetWidth)
      return 0;
    const style = getComputedStyle(box);
    const parts = [...box.children].flatMap((el) => {
      if (!(el instanceof HTMLSlotElement))
        return [el];
      const assigned = el.assignedElements({ flatten: true });
      return assigned.length ? assigned : [...el.children];
    });
    const rects = parts.filter((el) => getComputedStyle(el).position !== "absolute").map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0);
    const content = rects.length ? Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left)) : 0;
    const scale = box.getBoundingClientRect().width / parseFloat(style.width) || 1;
    return Math.max(content / scale + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight), parseFloat(style.minInlineSize) || 0);
  }
  get current() {
    return this.checked;
  }
  get labelOnHost() {
    return false;
  }
  /** The inner box is the radio: it has the role, the ARIA state, the name and the roving tabindex. */
  renderBox(cls, inner) {
    const g = this.group;
    if (!g.radio || this.href)
      return super.renderBox(cls, inner);
    return html`<span class=${cls} part="base" title=${ifDefined(this.tip)} role="radio" aria-checked=${this.checked ? "true" : "false"}
      aria-disabled=${ifDefined(this.disabled || g.disabled ? "true" : void 0)} aria-label=${ifDefined(this.label || void 0)}
      tabindex=${g.tabStop ? "0" : "-1"}>${inner}</span>`;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("checked"))
      this.checked ? this.internals.states.add("checked") : this.internals.states.delete("checked");
  }
  get tip() {
    if (this.label || this.collapse == null)
      return this.label;
    const text = ownText(this).trim();
    return text || void 0;
  }
  // Size-dependent values come as private --_bk-seg-* variables from <bk-segmented>.
  static styles = [...choiceItemStyles, css`
    :host {
      flex: 1 1 auto; z-index: 1; min-width: 0;
      --_bk-ci-height: var(--_bk-seg-h, var(--bk-control-md));
      --_bk-ci-min-width: var(--_bk-ci-height);
      --_bk-ci-padding: var(--_bk-seg-px, var(--bk-space-3));
      --_bk-ci-gap: var(--bk-segmented-gap, var(--bk-space-2));
      --_bk-ci-radius: var(--_bk-seg-radius, var(--bk-radius-sm));
      --_bk-ci-font-size: var(--_bk-seg-fs, var(--bk-type-body));
      --_bk-ci-font-weight: var(--bk-segmented-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      --_bk-ci-icon-size: var(--_bk-seg-icon, var(--bk-control-icon-md));
      --_bk-ci-icon-color: var(--bk-segmented-icon-color, currentColor);
      --_bk-ci-fg: var(--bk-segmented-fg, var(--bk-text-muted));
      --_bk-ci-hover-fg: var(--bk-segmented-hover-fg, var(--bk-text));
      --_bk-ci-hover-bg: var(--bk-segmented-hover-bg, var(--bk-hover));
      --_bk-ci-pressed-bg: var(--bk-segmented-pressed-bg, var(--bk-pressed));
      --_bk-ci-selected-fg: var(--bk-segmented-selected-fg, var(--bk-current-fg));
      --_bk-ci-count-bg: var(--bk-segmented-count-bg, var(--bk-count-bg));
      --_bk-ci-count-fg: var(--bk-segmented-count-fg, var(--bk-count-fg));
      --_bk-ci-count-selected-bg: var(--bk-segmented-count-selected-bg, var(--bk-count-selected-bg));
      --_bk-ci-count-selected-fg: var(--bk-segmented-count-selected-fg, var(--bk-count-selected-fg));
    }
    /* The thumb behind the chosen segment is its surface: no hover or pressed fill on top. */
    :host(:state(checked)) { --_bk-ci-hover-fg: var(--_bk-ci-selected-fg); --_bk-ci-hover-bg: transparent; --_bk-ci-pressed-bg: transparent; }
    .item { block-size: var(--_bk-ci-height); }
    /* Keep the hit area at least 24px tall in the small size (WCAG 2.5.8) */
    .item::before { content: ""; position: absolute; inset: calc(-1 * var(--_bk-seg-pad, var(--bk-space-0))) 0; }
    @media (forced-colors: active) {
      :host(:state(checked)) .item { forced-color-adjust: none; background: Highlight; color: HighlightText; }
    }
  `, collapseRules((host) => `${host} .label { ${visuallyHidden} }`)];
}
define("bk-segmented-item", BkSegmentedItem);
export {
  BkSegmentedItem
};
//# sourceMappingURL=bk-segmented-item.js.map
