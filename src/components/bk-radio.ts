import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { choiceMediaStyles } from "../internal/choice-media.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import { checkboxSize } from "../internal/toggle-control.js";

/**
 * One option of a `<bk-radio-group>`. Use it only as a direct child of `<bk-radio-group>`. The
 * group sets its `checked` state and roving `tabindex`. The group also handles `value`, `name`,
 * validity and the events. The radio itself is role="radio" and uses its content as its name.
 *
 * `description` adds a second, muted line under the label. With `variant="card"` (on the radio or
 * on the whole group) the radio is a choice card: a bordered box with an optional leading icon
 * (`start` slot), label, description and trailing content (`end` slot).
 *
 * The `media` slot puts a picture at the top of a card, from edge to edge: an `<img>`, an SVG or an element of the app. The control is
 * then in the corner of the picture. A card can also be only a picture: name it with `aria-label` on the option, or with the `alt`
 * of the image. Under a text, an image that only repeats it has `alt=""`.
 *
 * With `hide-control` on the group a card has no radio circle. Its frame shows the choice: the chosen card has a frame of
 * three lines, the others have one line. The frame has the radius of the card inside too, so the corners stay concentric.
 *
 * ```html
 * <bk-radio-group name="access" label="General access" variant="card" value="restricted">
 *   <bk-radio value="restricted" description="Only the people below can open it.">
 *     <bk-icon-tile slot="start" icon="lock"></bk-icon-tile>Restricted
 *   </bk-radio>
 *   <bk-radio value="public" description="Anyone with the link can view it.">
 *     <bk-icon-tile slot="start" icon="public" tone="success"></bk-icon-tile>Anyone with the link
 *   </bk-radio>
 * </bk-radio-group>
 * ```
 *
 * @slot - Label.
 * @slot start - Leading content, for example an icon, an icon tile or a colour swatch.
 * @slot end - Trailing content, for example a price or a chip.
 * @slot media - The picture of a card, at its top from edge to edge.
 * @csspart base - The row (the card box with `variant="card"`).
 * @csspart control - The radio circle. A card of a group with `hide-control` does not show it.
 * @csspart media - The wrapper of the picture of a card.
 * @csspart label - The label.
 * @csspart description - The second line.
 * @cssprop --bk-radio-size - Circle size at every size (default the checkbox size of the group's `size`: --bk-checkbox-size, else --bk-checkbox-size-{sm|md|lg}).
 * @cssprop --bk-radio-dot-size - Size of the dot in a checked circle (default 40 % of the circle).
 * @cssprop --bk-radio-bg - Circle background when unchecked (default --bk-surface).
 * @cssprop --bk-radio-border - Circle border when unchecked (default --bk-line-strong).
 * @cssprop --bk-radio-border-hover - Circle border on hover when unchecked (default --bk-line-hover).
 * @cssprop --bk-radio-pressed-bg - Circle background while pressed when unchecked (default --bk-pressed).
 * @cssprop --bk-radio-checked-bg - Circle background when checked (default --bk-accent-solid).
 * @cssprop --bk-radio-checked-hover-bg - Circle background on hover when checked (default --bk-accent-hover).
 * @cssprop --bk-radio-checked-pressed-bg - Circle background while pressed when checked (default --bk-accent-active).
 * @cssprop --bk-radio-checked-fg - Dot colour (default --bk-on-accent).
 * @cssprop --bk-radio-gap - Space between circle, icon and text (default --bk-space-inline).
 * @cssprop --bk-radio-fg - Label colour (default --bk-text).
 * @cssprop --bk-radio-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-radio-card-bg - Card background (default --bk-surface).
 * @cssprop --bk-radio-card-border - Card border colour (default --bk-line).
 * @cssprop --bk-radio-card-radius - Card corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-radio-card-padding-{sm|md|lg} - Card padding per size (default --bk-space-2 / --bk-space-3 / --bk-space-4).
 * @cssprop --bk-radio-card-gap - Space between the parts of a card (default --bk-space-3).
 * @cssprop --bk-radio-card-hover - Card background on hover (default --bk-hover).
 * @cssprop --bk-radio-card-pressed - Card background while pressed (default --bk-pressed).
 * @cssprop --bk-radio-card-label-weight - Card label weight (default --bk-weight-medium).
 * @cssprop --bk-radio-card-selected-bg - Card background when checked (default --bk-accent-soft).
 * @cssprop --bk-radio-card-selected-border - Card border colour when checked (default --bk-accent-solid).
 * @cssprop --bk-radio-media-ratio - Aspect ratio of the picture of a card (default auto). The picture covers it.
 * @cssprop --bk-radio-media-fit - `object-fit` of the picture in a fixed ratio (default cover; contain shows all of it).
 * @cssprop --bk-radio-media-bg - Background behind the picture (default transparent).
 * @cssprop --bk-radio-media-inset - Distance of the control from the edges of the picture (default --bk-space-2).
 *
 * @tag bk-radio
 * @a11y The host is a `radio` and uses its content as its name. `description` is its accessible description. A card with a text hides its picture from assistive technology. A card without a text needs `aria-label` or an image with `alt`. The `<bk-radio-group>` handles the keyboard and the tab order.
 */
export class BkRadio extends BkElement {
  static properties = {
    value: { reflect: true, useDefault: true },
    description: {},
    disabled: { type: Boolean, reflect: true },
    checked: { type: Boolean, reflect: true },
    variant: { reflect: true },
  };

  /** The value that the group uses when the user chooses this radio. */
  declare value: string;
  /** Second line under the label. */
  declare description: string;
  /** The user cannot select it. The arrow keys skip it. */
  declare disabled: boolean;
  /** Set by `<bk-radio-group>` on the chosen radio. Set it in markup to choose the initial value. */
  declare checked: boolean;
  /** `card` shows the radio as a choice card; unset uses the `variant` of the group. */
  declare variant: "default" | "card" | undefined;

  private readonly internals: ElementInternals;
  private slots = new SlotController(this);

  constructor() {
    super();
    this.internals = this.attachInternals();
    this.internals.role = "radio";
    this.value = "";
    this.description = "";
    this.disabled = false;
    this.checked = false;
  }

  /** The group calls this method and passes the look and the state down. */
  setGroupState(o: { card: boolean; invalid: boolean; groupDisabled: boolean; size: string; readonly?: boolean; hideControl?: boolean }) {
    const s = this.internals.states;
    o.readonly ? s.add("readonly") : s.delete("readonly");
    o.card ? s.add("card") : s.delete("card");
    o.card && o.hideControl ? s.add("frame") : s.delete("frame");
    this.showMedia();
    o.invalid ? s.add("invalid") : s.delete("invalid");
    o.groupDisabled ? s.add("disabled") : s.delete("disabled");
    for (const size of ["sm", "lg"]) size === o.size ? s.add(size) : s.delete(size);
    this.internals.ariaDisabled = o.groupDisabled || this.disabled ? "true" : null;
  }

  /** A card with content in its `media` slot has the state `media`. */
  private showMedia() {
    const s = this.internals.states;
    s.has("card") && this.slots.has("media") ? s.add("media") : s.delete("media");
  }

  static styles = [base, css`
    :host {
      --_bk-radio-size: var(--bk-radio-size, ${checkboxSize.md});
      --_bk-toggle-control-fs: var(--bk-text-md);
      --_bk-radio-card-pad: var(--bk-radio-card-padding-md, var(--bk-space-3));
      --_bk-radio-line: var(--bk-field-height-md, var(--bk-control-md));
      --_bk-choice-media-padding: var(--_bk-radio-card-pad); --_bk-choice-media-gap: var(--bk-radio-card-gap, var(--bk-space-3));
      --_bk-choice-media-radius: var(--bk-radio-card-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      --_bk-choice-media-selected: var(--bk-radio-card-selected-border, var(--bk-accent-solid));
      --_bk-choice-media-hover: var(--bk-radio-card-hover, var(--bk-hover)); --_bk-choice-media-pressed: var(--bk-radio-card-pressed, var(--bk-pressed));
      --_bk-choice-media-ratio: var(--bk-radio-media-ratio, auto); --_bk-choice-media-fit: var(--bk-radio-media-fit, cover);
      --_bk-choice-media-bg: var(--bk-radio-media-bg, transparent); --_bk-choice-media-inset: var(--bk-radio-media-inset, var(--bk-space-2));
      --_bk-choice-media-mark: var(--bk-radio-bg, var(--bk-surface));
      display: flex; min-width: 0; outline: none; cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    :host(:state(sm)) { --_bk-radio-size: var(--bk-radio-size, ${checkboxSize.sm}); --_bk-toggle-control-fs: var(--bk-type-small); --_bk-radio-card-pad: var(--bk-radio-card-padding-sm, var(--bk-space-2)); --_bk-radio-line: var(--bk-field-height-sm, var(--bk-control-sm)); }
    :host(:state(lg)) { --_bk-radio-size: var(--bk-radio-size, ${checkboxSize.lg}); --_bk-toggle-control-fs: var(--bk-type-lead); --_bk-radio-card-pad: var(--bk-radio-card-padding-lg, var(--bk-space-4)); --_bk-radio-line: var(--bk-field-height-lg, var(--bk-control-lg)); }
    :host([disabled]), :host(:state(disabled)) { cursor: not-allowed; }
    :host(:state(readonly)) { cursor: default; }
    .base {
      flex: 1; display: flex; align-items: flex-start; gap: var(--bk-radio-gap, var(--bk-space-inline)); min-width: 0;
      position: relative; min-height: var(--bk-space-6); padding-block: var(--bk-space-0);
      color: var(--bk-radio-fg, var(--bk-text)); font-size: var(--_bk-toggle-control-fs);
      /* Whole pixels, so the circle does not stand on half a pixel (see toggle-control.ts). */
      line-height: var(--bk-line-height-tight);
      user-select: none;
    }
    /* In a row of form controls (bk-form-row) the radio is as high as a field, with the circle on its middle line (see toggle-control.ts). */
    .base {
      min-height: max(var(--bk-space-6), calc(var(--_bk-form-row-toggle, 0) * var(--_bk-radio-line)));
      padding-block-start: max(var(--bk-space-0), calc(var(--_bk-form-row-toggle, 0) * round(down, calc((var(--_bk-radio-line) - 1lh) / 2 - 1px), 1px)));
    }
    .base::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, max(calc(-1 * var(--bk-space-1)), calc((100% - var(--bk-target-min)) / 2))); }
    :host([disabled]) .base, :host(:state(disabled)) .base { opacity: var(--bk-disabled-opacity); }
    .control {
      flex: none; display: grid; place-items: center; width: var(--_bk-radio-size); height: var(--_bk-radio-size);
      /* The circle centres on the first line of the label (the 1px is the padding of .text). */
      margin-top: round(calc((round(up, calc(var(--_bk-toggle-control-fs) * var(--bk-leading-tight)), 1px) - var(--_bk-radio-size)) / 2 + 1px), 1px);
      border-radius: var(--bk-radius-full);
      background: var(--bk-radio-bg, var(--bk-surface)); border: var(--bk-border-width) solid var(--bk-radio-border, var(--bk-line-strong)); box-shadow: var(--bk-shadow-control);
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    .control::after {
      content: ""; width: var(--bk-radio-dot-size, calc(var(--_bk-radio-size) * 0.4)); height: var(--bk-radio-dot-size, calc(var(--_bk-radio-size) * 0.4));
      border-radius: var(--bk-radius-full); background: var(--bk-radio-checked-fg, var(--bk-on-accent)); scale: 0;
      transition: scale var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) {
      :host(:not([disabled]):not(:state(disabled)):not(:state(readonly)):not([checked]):hover) .control { border-color: var(--bk-radio-border-hover, var(--bk-line-hover)); }
    }
    :host(:not([disabled]):not(:state(disabled)):not(:state(readonly)):active) .control { background-color: var(--bk-radio-pressed-bg, var(--bk-pressed)); }
    :host([checked]) .control { background: var(--bk-radio-checked-bg, var(--bk-accent-solid)); border-color: var(--bk-radio-checked-bg, var(--bk-accent-solid)); }
    :host([checked]) .control::after { scale: 1; }
    @media (hover: hover) {
      :host([checked]:not([disabled]):not(:state(disabled)):not(:state(readonly)):hover) .control {
        background-color: var(--bk-radio-checked-hover-bg, var(--bk-accent-hover)); border-color: var(--bk-radio-checked-hover-bg, var(--bk-accent-hover));
      }
    }
    :host([checked]:not([disabled]):not(:state(disabled)):not(:state(readonly)):active) .control {
      background-color: var(--bk-radio-checked-pressed-bg, var(--bk-accent-active)); border-color: var(--bk-radio-checked-pressed-bg, var(--bk-accent-active));
    }
    :host(:state(invalid)) .control { border-color: var(--bk-danger-solid); }
    :host(:focus-visible) .control { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .text { flex: 1; display: grid; gap: var(--bk-space-0); min-width: 0; padding-top: 1px; }
    .description { font-size: var(--bk-text-xs); color: var(--bk-radio-description-fg, var(--bk-text-muted)); }
    .start, .end { display: flex; align-items: center; flex: none; }

    /* Choice card */
    :host(:state(card)) .base {
      align-items: center; gap: var(--bk-radio-card-gap, var(--bk-space-3)); padding: var(--_bk-radio-card-pad);
      background: var(--bk-radio-card-bg, var(--bk-surface));
      border: var(--bk-border-width) solid var(--bk-radio-card-border, var(--bk-line));
      border-radius: var(--bk-radio-card-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    :host(:state(card)) .control { order: 1; margin-top: 0; }
    :host(:state(card)) .end { order: 2; }
    :host(:state(card)) [part="label"] { font-weight: var(--bk-radio-card-label-weight, var(--bk-weight-medium)); }
    :host(:state(card)) .description { font-size: var(--bk-type-small); }
    @media (hover: hover) {
      :host(:state(card):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly)):hover) .base { background: var(--bk-radio-card-hover, var(--bk-hover)); }
    }
    :host(:state(card):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly)):active) .base { background: var(--bk-radio-card-pressed, var(--bk-pressed)); }
    :host(:state(card)[checked]) .base {
      background: var(--bk-radio-card-selected-bg, var(--bk-accent-soft));
      border-color: var(--bk-radio-card-selected-border, var(--bk-accent-solid));
    }
    :host(:state(card):state(invalid)) .base { border-color: var(--bk-danger-solid); }
    /* Without the circle (hide-control) the frame shows the choice by its width, not by its colour alone. The lines are
       inside the border, so the content does not move. */
    :host(:state(frame)) .control { display: none; }
    :host(:state(card):state(frame)[checked]) .base::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      border: calc(2 * var(--bk-border-width)) solid var(--bk-radio-card-selected-border, var(--bk-accent-solid));
      border-radius: max(0px, calc(var(--bk-radio-card-radius, var(--bk-radius-container, var(--bk-radius-lg))) - var(--bk-border-width)));
    }
    /* The card is the focused part: the ring goes around it, not around the circle. */
    :host(:state(card):focus-visible) .control { outline: none; }
    :host(:state(card):focus-visible) .base { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    @media (forced-colors: active) {
      .control { border-color: CanvasText; }
      :host([checked]) .control { forced-color-adjust: none; background: Highlight; border-color: Highlight; }
      :host([checked]) .control::after { background: HighlightText; }
      :host(:state(card)) .base { border-color: CanvasText; }
      :host(:state(card)[checked]) .base, :host(:state(card):state(frame)[checked]) .base::after { border-color: Highlight; }
    }
  `, choiceMediaStyles];

  protected willUpdate(changed: PropertyValues) {
    this.showMedia();
    if (changed.has("checked")) this.internals.ariaChecked = String(this.checked);
    if (changed.has("disabled") && this.disabled) this.internals.ariaDisabled = "true";
    // The description is a second line, not part of the name: hand it to the description instead.
    if (changed.has("description")) this.internals.ariaDescription = this.description || null;
  }

  render() {
    const { slots } = this;
    // A text names the radio: the picture beside it is decoration.
    const text = slots.has("") || !!this.description;
    return html`<span class="base" part="base">
      <span class="control mark" part="control"></span>
      <span class="media" part="media" aria-hidden=${slots.has("") ? "true" : nothing}><slot name="media"></slot></span>
      <span class="words" ?hidden=${!text && !slots.has("start") && !slots.has("end")}>
        <span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>
        <span class="text">
          <span part="label"><slot></slot></span>
          ${this.description ? html`<span class="description" part="description" aria-hidden="true">${this.description}</span>` : nothing}
        </span>
        <span class="end" ?hidden=${!this.slots.has("end")}><slot name="end"></slot></span>
      </span>
    </span>`;
  }
}

define("bk-radio", BkRadio);

declare global {
  interface HTMLElementTagNameMap { "bk-radio": BkRadio; }
}
