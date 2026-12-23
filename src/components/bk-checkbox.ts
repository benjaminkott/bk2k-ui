import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { define } from "../internal/define.js";
import { choiceMediaStyles } from "../internal/choice-media.js";
import { base } from "../internal/styles.js";
import { ToggleControl, checkboxSize } from "../internal/toggle-control.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/remove.js";
// end of icons

/**
 * A checkbox with a label and an optional description, for a yes or no choice.
 *
 * It is form-associated and supports `indeterminate`. It fires native-style `input` and `change` events:
 * read `event.target.checked`. Put several boxes that belong together in a `<bk-checkbox-group>`.
 *
 * `variant="card"` (on the box or on its `<bk-checkbox-group>`) shows it as a choice card: a
 * bordered box with an optional leading visual (`start`), the label, the description,
 * trailing content (`end`) and the check at the end.
 *
 * The `media` slot puts a picture at the top of a card, from edge to edge: an `<img>`, an SVG or an element of the app. The control is
 * then in the corner of the picture. A card can also be only a picture: name it with `aria-label` on the option, or with the `alt`
 * of the image. Under a text, an image that only repeats it has `alt=""`.
 *
 * @slot - Label content (alternative to the `label` attribute).
 * @slot start - Leading content of a card: an icon, an icon tile, a key.
 * @slot end - Trailing content of a card: a price, a chip.
 * @slot media - The picture of a card, at its top from edge to edge.
 * @csspart base - The `<label>` around all parts.
 * @csspart box - The check box.
 * @csspart media - The wrapper of the picture of a card.
 * @csspart label - The label text.
 * @csspart description - The second line under the label.
 * @csspart error - The validation message.
 * @cssprop --bk-checkbox-size - Box size at every size (overrides the per-size tokens). `<bk-radio>` reads it too.
 * @cssprop --bk-checkbox-size-{sm|md|lg} - Box size per size (default --bk-icon-sm / halfway between --bk-icon-sm and --bk-icon-md / --bk-icon-md: 16 / 18 / 20px at text scale 1). `<bk-radio>` reads them too.
 * @cssprop --bk-checkbox-radius - Box radius (default --bk-radius-xs).
 * @cssprop --bk-checkbox-card-padding - Padding of a card (default --bk-space-3).
 * @cssprop --bk-checkbox-card-gap - Space between the parts of a card (default --bk-space-3).
 * @cssprop --bk-checkbox-card-bg - Background of a card (default --bk-surface).
 * @cssprop --bk-checkbox-card-border - Border of a card (default --bk-line).
 * @cssprop --bk-checkbox-card-radius - Corner radius of a card (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-checkbox-card-hover - Background of a hovered card (default --bk-hover).
 * @cssprop --bk-checkbox-card-pressed - Background of a pressed card (default --bk-pressed).
 * @cssprop --bk-checkbox-card-selected-bg - Background of a checked card (default --bk-accent-soft).
 * @cssprop --bk-checkbox-card-selected-border - Border of a checked card (default --bk-accent-solid).
 * @cssprop --bk-checkbox-card-label-weight - Weight of a card's label (default --bk-weight-medium).
 * @cssprop --bk-checkbox-bg - Box background when unchecked (default --bk-surface).
 * @cssprop --bk-checkbox-border - Box border when unchecked (default --bk-line-strong).
 * @cssprop --bk-checkbox-border-hover - Box border on hover when unchecked (default --bk-line-hover).
 * @cssprop --bk-checkbox-pressed-bg - Box background while pressed when unchecked (default --bk-pressed).
 * @cssprop --bk-checkbox-checked-bg - Box background when checked (default --bk-accent-solid).
 * @cssprop --bk-checkbox-checked-hover-bg - Box background on hover when checked (default --bk-accent-hover).
 * @cssprop --bk-checkbox-checked-pressed-bg - Box background while pressed when checked (default --bk-accent-active).
 * @cssprop --bk-checkbox-checked-fg - Check mark colour (default --bk-on-accent).
 * @cssprop --bk-checkbox-media-ratio - Aspect ratio of the picture of a card (default auto). The picture covers it.
 * @cssprop --bk-checkbox-media-fit - `object-fit` of the picture in a fixed ratio (default cover; contain shows all of it).
 * @cssprop --bk-checkbox-media-bg - Background behind the picture (default transparent).
 * @cssprop --bk-checkbox-media-inset - Distance of the control from the edges of the picture (default --bk-space-2).
 * @fires {Event} input - When toggled.
 * @fires {Event} change - When toggled.
 *
 * @tag bk-checkbox
 * @keyboard Space - Check or uncheck the box.
 * @a11y A native checkbox in its `<label>`. The label part names it. The description and the error message describe it. `indeterminate` is the mixed state. The whole card of `variant="card"` is the target. A card with a text hides its picture from assistive technology. A card without a text needs `aria-label` or an image with `alt`.
 */
export class BkCheckbox extends ToggleControl {
  static properties = {
    ...ToggleControl.properties,
    indeterminate: { type: Boolean, reflect: true },
  };

  /** Mixed state, for example for a "select all" box; the next click of the user clears it. */
  declare indeterminate: boolean;

  constructor() {
    super();
    this.indeterminate = false;
  }

  static styles = [base, ToggleControl.toggleStyles, css`
    :host {
      --_bk-checkbox-box: ${checkboxSize.md};
      --_bk-choice-media-padding: var(--bk-checkbox-card-padding, var(--bk-space-3)); --_bk-choice-media-gap: var(--bk-checkbox-card-gap, var(--bk-space-3));
      --_bk-choice-media-radius: var(--bk-checkbox-card-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      --_bk-choice-media-selected: var(--bk-checkbox-card-selected-border, var(--bk-accent-solid));
      --_bk-choice-media-hover: var(--bk-checkbox-card-hover, var(--bk-hover)); --_bk-choice-media-pressed: var(--bk-checkbox-card-pressed, var(--bk-pressed));
      --_bk-choice-media-ratio: var(--bk-checkbox-media-ratio, auto); --_bk-choice-media-fit: var(--bk-checkbox-media-fit, cover);
      --_bk-choice-media-bg: var(--bk-checkbox-media-bg, transparent); --_bk-choice-media-inset: var(--bk-checkbox-media-inset, var(--bk-space-2));
      --_bk-choice-media-mark: var(--bk-checkbox-bg, var(--bk-surface));
    }
    :host([size="sm"]) { --_bk-checkbox-box: ${checkboxSize.sm}; }
    :host([size="lg"]) { --_bk-checkbox-box: ${checkboxSize.lg}; }
    .indicator {
      flex: none; display: grid; place-items: center;
      width: var(--_bk-checkbox-box); height: var(--_bk-checkbox-box); margin-top: round(calc((1lh - var(--_bk-checkbox-box)) / 2 + 1px), 1px);
      border-radius: var(--bk-checkbox-radius, var(--bk-radius-xs));
      background: var(--bk-checkbox-bg, var(--bk-surface)); border: var(--bk-border-width) solid var(--bk-checkbox-border, var(--bk-line-strong)); box-shadow: var(--bk-shadow-control);
      color: var(--bk-checkbox-checked-fg, var(--bk-on-accent));
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    @media (hover: hover) { :host(:not([disabled]):not(:state(disabled)):not(:state(readonly)):not([checked]):not([indeterminate])) label:hover .indicator { border-color: var(--bk-checkbox-border-hover, var(--bk-line-hover)); } }
    :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))) label:active .indicator { background-color: var(--bk-checkbox-pressed-bg, var(--bk-pressed)); }
    @media (hover: hover) {
      :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))[checked]) label:hover .indicator, :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))[indeterminate]) label:hover .indicator {
        background-color: var(--bk-checkbox-checked-hover-bg, var(--bk-accent-hover)); border-color: var(--bk-checkbox-checked-hover-bg, var(--bk-accent-hover));
      }
    }
    :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))[checked]) label:active .indicator, :host(:not([disabled]):not(:state(disabled)):not(:state(readonly))[indeterminate]) label:active .indicator {
      background-color: var(--bk-checkbox-checked-pressed-bg, var(--bk-accent-active)); border-color: var(--bk-checkbox-checked-pressed-bg, var(--bk-accent-active));
    }
    :host([checked]) .indicator, :host([indeterminate]) .indicator {
      background: var(--bk-checkbox-checked-bg, var(--bk-accent-solid)); border-color: var(--bk-checkbox-checked-bg, var(--bk-accent-solid));
    }
    :host([invalid]) .indicator, :host(:state(invalid)) .indicator { border-color: var(--bk-danger-solid); }
    bk-icon { --bk-icon-size: calc(var(--_bk-checkbox-box) - 2 * var(--bk-border-width)); }

    /* Choice card: the same box as a card radio, the check at the end. */
    :host(:state(card)) { display: flex; min-width: 0; }
    :host(:state(card)) label {
      flex: 1; align-items: center; gap: var(--bk-checkbox-card-gap, var(--bk-space-3)); min-width: 0;
      padding: var(--bk-checkbox-card-padding, var(--bk-space-3));
      background: var(--bk-checkbox-card-bg, var(--bk-surface));
      border: var(--bk-border-width) solid var(--bk-checkbox-card-border, var(--bk-line));
      border-radius: var(--bk-checkbox-card-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    :host(:state(card)) .text { flex: 1; min-width: 0; }
    :host(:state(card)) .indicator { order: 1; margin-top: 0; }
    :host(:state(card)) ::slotted([slot="end"]) { order: 2; }
    :host(:state(card)) [part="label"] { font-weight: var(--bk-checkbox-card-label-weight, var(--bk-weight-medium)); }
    @media (hover: hover) {
      :host(:state(card):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly))) label:hover { background: var(--bk-checkbox-card-hover, var(--bk-hover)); }
    }
    :host(:state(card):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly))) label:active { background: var(--bk-checkbox-card-pressed, var(--bk-pressed)); }
    :host(:state(card)[checked]) label {
      background: var(--bk-checkbox-card-selected-bg, var(--bk-accent-soft));
      border-color: var(--bk-checkbox-card-selected-border, var(--bk-accent-solid));
    }
    :host(:state(card):state(invalid)) label { border-color: var(--bk-danger-solid); }
    /* The card is the focused part: the ring goes around it, not around the box. */
    :host(:state(card)) .indicator:has(> input:focus-visible) { outline: none; }
    :host(:state(card)) label:has(input:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (forced-colors: active) {
      :host(:state(card)) label { border-color: CanvasText; }
      :host(:state(card)[checked]) label { border-color: Highlight; }
    }
  `, choiceMediaStyles];

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    const s = this.internals.states;
    s.has("card") && this.slots.has("media") ? s.add("media") : s.delete("media");
  }

  /** The picture of a card. A text names the box: the picture beside it is decoration. */
  protected renderMedia(labelled: boolean) {
    return html`<span class="media" part="media" aria-hidden=${labelled ? "true" : nothing}><slot name="media"></slot></span>`;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const input = this.control as HTMLInputElement | null;
    if (input) input.indeterminate = this.indeterminate;
  }

  protected onInput(e: Event) {
    this.indeterminate = false;
    super.onInput(e);
  }

  protected onChange(e: Event) {
    this.indeterminate = false;
    super.onChange(e);
  }

  protected renderIndicator(input: TemplateResult) {
    const icon = this.indeterminate ? "remove" : this.checked ? "check" : "";
    return html`<span class="indicator mark" part="box">${input}${icon ? html`<bk-icon name=${icon}></bk-icon>` : nothing}</span>`;
  }
}

define("bk-checkbox", BkCheckbox);

declare global {
  interface HTMLElementTagNameMap { "bk-checkbox": BkCheckbox; }
}
