import { css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { ChoiceItem, choiceItemStyles } from "../internal/choice-item.js";
import { collapseRules, visuallyHidden } from "../internal/styles.js";
import "./bk-icon.js";
import { ownText } from "../internal/own-text.js";

export type { NavigateDetail } from "../internal/link.js";

/**
 * One option of a `<bk-segmented>`. Use it only as a direct child of `<bk-segmented>`. The group
 * sets its `checked` state and its tab stop. The segment shows them on its inner box: the box is the
 * role="radio" with `aria-checked` and the roving `tabindex`. The group writes no attributes on the
 * segment, so the server HTML of an app stays as the app wrote it.
 *
 * For an icon-only segment set `icon` and `label` (the accessible name and tooltip) and leave the
 * content empty. `count` adds a small number badge after the label.
 *
 * `collapse` reduces the segment to its icon (or `start` content, such as a status dot) and count
 * when the nearest size container is narrow. It works like `<bk-button collapse>` (below 640px;
 * `"sm"`: 480px, `"lg"`: 960px). Use it for a status filter in a toolbar that has too little room.
 * The label stays the accessible
 * name and becomes the tooltip.
 *
 * With `href` the segment is a real link (router-driven views, like link tabs). The group becomes a
 * navigation landmark of links. The selected segment has `aria-current="page"`. Set the `value` of
 * the group from your route.
 *
 * Styled by the `--bk-segmented-*` tokens documented on `<bk-segmented>`.
 *
 * @slot - Label.
 * @slot start - Leading content. The `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content. The `count` attribute is a shorthand for a count badge here.
 * @csspart base - The segment box (a `<span>` with role="radio", or an `<a>` with `href`).
 * @csspart count - The count badge.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. The event bubbles and is composed. It is cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-segmented-item
 */
export class BkSegmentedItem extends ChoiceItem {
  static properties = {
    ...ChoiceItem.properties,
    checked: { type: Boolean, attribute: false },
    collapse: { reflect: true },
  };

  /** Fold to icon and count when the nearest size container is narrow: `""`/`md` (640px), `sm` (480px), `lg` (960px). */
  declare collapse: "" | "sm" | "md" | "lg" | null | undefined;

  /** `<bk-segmented>` sets it on the chosen segment (the state `:state(checked)`). Do not set it yourself. */
  declare checked: boolean;

  private internals = this.attachInternals();
  private group: { radio: boolean; tabStop: boolean; disabled: boolean } = { radio: false, tabStop: false, disabled: false };

  constructor() {
    super();
    this.checked = false;
  }

  /**
   * `<bk-segmented>` calls this method: `radio` makes the inner box a radio, `tabStop` makes it the tab stop of the
   * group, `disabled` is the disabled state of the group.
   */
  setGroupState(o: { radio: boolean; tabStop: boolean; disabled: boolean }) {
    const g = this.group;
    if (g.radio === o.radio && g.tabStop === o.tabStop && g.disabled === o.disabled) return;
    this.group = { ...o };
    this.requestUpdate();
  }

  /**
   * `<bk-segmented>` reads this width to find the number of columns: the content with its padding, without the space that
   * the segment gets in a row that it fills. The label never wraps, so the width does not depend on the layout.
   */
  naturalWidth() {
    const box = this.renderRoot?.querySelector<HTMLElement>(".item");
    if (!box?.offsetWidth) return 0;
    const style = getComputedStyle(box);
    // The parts in the flat tree: what the slots show, and the label.
    const parts = [...box.children].flatMap((el) => {
      if (!(el instanceof HTMLSlotElement)) return [el];
      const assigned = el.assignedElements({ flatten: true });
      return assigned.length ? assigned : [...el.children];
    });
    const rects = parts.filter((el) => getComputedStyle(el).position !== "absolute").map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0);
    const content = rects.length ? Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left)) : 0;
    // A transform around the group scales the rects, not the padding.
    const scale = box.getBoundingClientRect().width / parseFloat(style.width) || 1;
    return Math.max(content / scale + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight), parseFloat(style.minInlineSize) || 0);
  }

  protected get current() {
    return this.checked;
  }

  protected get labelOnHost() {
    return false;
  }

  /** The inner box is the radio: it has the role, the ARIA state, the name and the roving tabindex. */
  protected renderBox(cls: string, inner: unknown) {
    const g = this.group;
    if (!g.radio || this.href) return super.renderBox(cls, inner);
    return html`<span class=${cls} part="base" title=${ifDefined(this.tip)} role="radio" aria-checked=${this.checked ? "true" : "false"}
      aria-disabled=${ifDefined(this.disabled || g.disabled ? "true" : undefined)} aria-label=${ifDefined(this.label || undefined)}
      tabindex=${g.tabStop ? "0" : "-1"}>${inner}</span>`;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("checked")) this.checked ? this.internals.states.add("checked") : this.internals.states.delete("checked");
  }

  protected get tip() {
    if (this.label || this.collapse == null) return this.label;
    // The label: the content outside the start and end slots.
    const text = ownText(this).trim();
    return text || undefined;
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

declare global {
  interface HTMLElementTagNameMap { "bk-segmented-item": BkSegmentedItem; }
}
