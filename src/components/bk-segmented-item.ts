import { css } from "lit";
import { define } from "../internal/define.js";
import { ChoiceItem, choiceItemStyles } from "../internal/choice-item.js";
import { collapseRules, visuallyHidden } from "../internal/styles.js";
import "./bk-icon.js";

/**
 * One option of a `<bk-segmented>`. Only meaningful as a direct child of `<bk-segmented>`, which sets
 * its role="radio", `aria-checked`, roving `tabindex` and `checked` state.
 *
 * For an icon-only segment set `icon` and `label` (the accessible name and tooltip) and leave the
 * content empty. `count` adds a small number badge after the label.
 *
 * `collapse` folds the segment to its icon (or `start` content, such as a status dot) and count when
 * the nearest size container is narrow, like `<bk-button collapse>` (below 640px; `"sm"`: 480px,
 * `"lg"`: 960px): a status filter in a toolbar that runs out of room. The label stays the accessible
 * name and becomes the tooltip.
 *
 * With `href` the segment is a real link (router-driven views, like link tabs): the group becomes
 * a navigation landmark of links, the selected one gets `aria-current="page"`. Set the group's
 * `value` from your route.
 *
 * Styled by the `--bk-segmented-*` tokens documented on `<bk-segmented>`.
 *
 * @slot - Label.
 * @slot start - Leading content; the `icon` attribute is a shorthand for a `<bk-icon>` here.
 * @slot end - Trailing content; the `count` attribute is a shorthand for a count badge here.
 * @csspart base - The segment box (a `<span>`, or an `<a>` with `href`).
 * @csspart count - The count badge.
 *
 * @tag bk-segmented-item
 */
export class BkSegmentedItem extends ChoiceItem {
  static properties = {
    ...ChoiceItem.properties,
    checked: { type: Boolean, reflect: true },
    collapse: { reflect: true },
  };

  /** Fold to icon and count when the nearest size container is narrow: `""`/`md` (640px), `sm` (480px), `lg` (960px). */
  declare collapse: "" | "sm" | "md" | "lg" | null | undefined;

  /** Set by `<bk-segmented>` on the chosen segment; don't set it yourself. */
  declare checked: boolean;

  constructor() {
    super();
    this.checked = false;
  }

  protected get current() {
    return this.checked;
  }

  protected get tip() {
    if (this.label || this.collapse == null) return this.label;
    // The label: the content outside the start and end slots.
    const text = [...this.childNodes].filter((n) => !(n instanceof Element && n.slot)).map((n) => n.textContent).join("").trim();
    return text || undefined;
  }

  // Size-dependent values come as private --_seg-* variables from <bk-segmented>.
  static styles = [...choiceItemStyles, css`
    :host {
      flex: 1 1 auto; z-index: 1; min-width: 0;
      --_ci-height: var(--_seg-h, var(--bk-control-md));
      --_ci-min-width: var(--_ci-height);
      --_ci-padding: var(--_seg-px, var(--bk-space-3));
      --_ci-gap: var(--bk-segmented-gap, var(--bk-space-2));
      --_ci-radius: var(--_seg-radius, var(--bk-radius-sm));
      --_ci-font-size: var(--_seg-fs, var(--bk-type-body));
      --_ci-font-weight: var(--bk-segmented-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      --_ci-icon-size: var(--_seg-icon, var(--bk-control-icon-md));
      --_ci-icon-color: var(--bk-segmented-icon-color, currentColor);
      --_ci-fg: var(--bk-segmented-fg, var(--bk-text-muted));
      --_ci-hover-fg: var(--bk-segmented-hover-fg, var(--bk-text));
      --_ci-hover-bg: var(--bk-segmented-hover-bg, var(--bk-hover));
      --_ci-pressed-bg: var(--bk-segmented-pressed-bg, var(--bk-pressed));
      --_ci-selected-fg: var(--bk-segmented-selected-fg, var(--bk-current-fg));
      --_ci-count-bg: var(--bk-segmented-count-bg, var(--bk-count-bg));
      --_ci-count-fg: var(--bk-segmented-count-fg, var(--bk-count-fg));
      --_ci-count-selected-bg: var(--bk-segmented-count-selected-bg, var(--bk-count-selected-bg));
      --_ci-count-selected-fg: var(--bk-segmented-count-selected-fg, var(--bk-count-selected-fg));
    }
    /* The thumb behind the chosen segment is its surface: no hover or pressed fill on top. */
    :host([checked]) { --_ci-hover-fg: var(--_ci-selected-fg); --_ci-hover-bg: transparent; --_ci-pressed-bg: transparent; }
    .item { block-size: var(--_ci-height); }
    /* Keep the hit area at least 24px tall in the small size (WCAG 2.5.8) */
    .item::before { content: ""; position: absolute; inset: calc(-1 * var(--_seg-pad, var(--bk-space-0))) 0; }
    @media (forced-colors: active) {
      :host([checked]) .item { forced-color-adjust: none; background: Highlight; color: HighlightText; }
    }
  `, collapseRules((host) => `${host} .label { ${visuallyHidden} }`)];
}

define("bk-segmented-item", BkSegmentedItem);

declare global {
  interface HTMLElementTagNameMap { "bk-segmented-item": BkSegmentedItem; }
}
