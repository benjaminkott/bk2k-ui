import { css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { localeOf, translate } from "../i18n.js";
import { emit } from "../internal/events.js";
import { gridStep } from "../internal/grid-step.js";
import { fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { base, fieldStyles } from "../internal/styles.js";
import { BkRadio } from "./bk-radio.js";
import { mutationObserver, lightDom } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-radio-group.js";
import "#bk/i18n/parts/de/components/bk-radio-group.js";
import "#bk/i18n/parts/load/components/bk-radio-group.js";
// end of texts

/**
 * A group of radio buttons: the user chooses exactly one of a few visible options.
 *
 * ```html
 * <bk-radio-group name="plan" label="Plan" value="team">
 *   <bk-radio value="solo" description="One person, all features.">Solo</bk-radio>
 *   <bk-radio value="team" description="Up to 20 people.">Team</bk-radio>
 *   <bk-radio value="org" disabled>Organization</bk-radio>
 * </bk-radio-group>
 * ```
 *
 * The element behaves like a group of native radio buttons (the WAI-ARIA radio group pattern). The
 * host is the role="radiogroup" and each `<bk-radio>` is a role="radio". Tab moves the focus to the
 * checked radio (or the first enabled one). The arrow keys move and select (wrapping, skipping
 * disabled radios). Space selects. The group is form-associated: `name`, `value`, `required`,
 * reset, disabled fieldsets, `<label for>` and state restore work as on a native control. It fires
 * native-style `input` and `change`.
 *
 * Name it with `label` (visible), an outer `<label for>`, or `aria-label`. The initial value comes
 * from `value`, else from a `<bk-radio checked>`.
 * A radio with `value=""` is the choice for the empty value (for example "Default"); it is selected
 * when the group value is empty, satisfies `required` and submits an empty string.
 *
 * `readonly` shows the choice at full strength but accepts no new choice (an answer that the user
 * already gave). The arrow keys still move the focus so that the user can read the options.
 *
 * `variant="card"` shows every radio as a choice card (bordered box, optional icon in the radio's
 * `start` slot, description). Use it for a few important options such as access levels, plans or
 * colour swatches. A single `<bk-radio variant="card">` can also be a card on its own. With
 * `orientation="horizontal"` the cards share the row in columns of the same width and wrap in these columns.
 * Many short cards make a grid of choices, for example the free time slots of a day (taken slots are `disabled`).
 *
 * A picture in the `media` slot of the radios makes a choice of pictures. With `orientation="horizontal"` these cards are a grid: columns
 * of the same width, also when a row is not full. In this grid ↑ and ↓ move by a row.
 *
 * ```html
 * <bk-radio-group label="Room" variant="card" orientation="horizontal">
 *   <bk-radio value="sea"><img slot="media" src="sea.webp" alt="">Sea view</bk-radio>
 *   <bk-radio value="loft" aria-label="Loft"><img slot="media" src="loft.webp" alt=""></bk-radio>
 * </bk-radio-group>
 * ```
 *
 * `hide-control` removes the circle from the cards, where it covers a part of a picture. The frame then shows the choice by
 * its width. For small dense tiles, set a small `--bk-radio-group-card-min-width` and small gaps. The picture fills the
 * card without a padding. A drawing that needs air around it has its own padding.
 *
 * ```html
 * <bk-radio-group class="tiles" aria-label="Pattern" variant="card" orientation="horizontal" hide-control>
 *   <bk-radio value="sand" aria-label="Sand"><img slot="media" src="sand.webp" alt=""></bk-radio>…
 * </bk-radio-group>
 * ```
 *
 * ```css
 * .tiles { --bk-radio-media-ratio: 1; --bk-radio-group-card-min-width: var(--bk-space-16);
 *   --bk-radio-group-gap: var(--bk-space-2); --bk-radio-group-gap-inline: var(--bk-space-2); }
 * ```
 *
 * **A guide that moves on after the choice.** Set `activation="manual"`: the arrow keys then move the focus only, and Enter,
 * Space or a click checks the radio. `change` does not fire for the radio that is already checked. Listen to `click` on the
 * group instead. As on a native radio, a press of the pointer and Space fire it, and here Enter too, also on the checked
 * radio. The arrow keys do not fire it. `value` is then already the new one. The label and a disabled radio also get clicks:
 *
 * ```js
 * group.addEventListener("click", (event) => {
 *   if (event.target.closest("bk-radio:not([disabled])")) goOn(group.value);
 * });
 * ```
 *
 * @slot - `<bk-radio>` elements.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The visible label.
 * @csspart group - The box that lays out the radios.
 * @csspart hint - The hint text.
 * @csspart error - The validation message.
 * @cssprop --bk-radio-group-gap - Space between radios stacked vertically (default --bk-space-1; cards: --bk-space-2; a grid of pictures: --bk-space-3).
 * @cssprop --bk-radio-group-gap-inline - Space between radios side by side (default --bk-space-4; cards: --bk-space-2; a grid of pictures: --bk-space-3).
 * @cssprop --bk-radio-group-card-min-width - The smallest width of a column of cards side by side (default 7rem; cards with pictures: --bk-width-xs). The cards fill the row in columns of the same width and wrap in these columns.
 * @cssprop --bk-radio-* - Look of each radio, see `<bk-radio>`.
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses another radio.
 * @fires {Event} change - When the user chooses another radio.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-radio-group
 * @keyboard Tab - Move the focus into the group, to the checked radio (or the first one), and out of it.
 * @keyboard ←, →, ↑, ↓ - Move to the previous or next radio and check it (wrapping, skipping disabled ones). ← and → follow the writing direction.
 * @keyboard ↑, ↓ - In a grid of cards with pictures: move to the radio above or below and check it.
 * @keyboard ←, →, ↑, ↓ - With `activation="manual"`: move the focus only. The choice stays.
 * @keyboard Space - Check the focused radio. It fires `click`, also on the checked radio.
 * @keyboard Enter - With `activation="manual"`: the same as Space.
 * @a11y WAI-ARIA APG radio group: the host is a `radiogroup`, each `<bk-radio>` a `radio`. Name it with `label`, an outer `<label for>` or `aria-label`. In a `readonly` group the arrow keys move the focus and the choice stays. With `activation="manual"` a screen reader says the name of the focused radio and "not checked" while the arrow keys move, and "checked" after Enter or Space. When the focus leaves the group, Tab enters it again at the checked radio. With `hide-control` the role and the state stay, also where the frame is the only visible mark.
 */
export class BkRadioGroup extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    value: {},
    label: {},
    hint: {},
    error: {},
    orientation: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    readonly: { type: Boolean, reflect: true },
    activation: { reflect: true, useDefault: true },
    hideControl: { type: Boolean, attribute: "hide-control", reflect: true },
  };

  /** Value of the checked radio; empty when none is checked. */
  declare value: string;
  /** Visible label above the radios. */
  declare label: string;
  /** Help text below the radios. */
  declare hint: string;
  /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
  declare optional: boolean;
  /** Error text below the radios; also marks the group invalid. */
  declare error: string;
  /** `vertical` (default) stacks the radios; `horizontal` places them in a row that wraps. */
  declare orientation: "vertical" | "horizontal";
  /** `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** `default` or `card` (every radio is a choice card). */
  declare variant: "default" | "card";
  /** Shows the choice at full strength but accepts no new choice: the answer is already given (`aria-readonly`). */
  declare readonly: boolean;
  /** `automatic` (default): the arrow keys check the radio. `manual`: the arrow keys move the focus only, and Enter, Space or a click checks. */
  declare activation: "automatic" | "manual";
  /** With `variant="card"`: the cards have no radio circle. The width of the frame shows the choice. */
  declare hideControl: boolean;

  /** Initial value, restored on form reset. Defaults to the `value` attribute or a checked radio. */
  defaultValue = "";

  private radios: BkRadio[] = [];
  /** A radio has a picture (the state `media`). */
  private pictures = false;
  private observer = mutationObserver(() => this.requestUpdate());

  constructor() {
    super();
    this.optional = false;
    this.value = "";
    this.label = "";
    this.hint = "";
    this.error = "";
    this.orientation = "vertical";
    this.size = "md";
    this.variant = "default";
    this.readonly = false;
    this.activation = "automatic";
    this.hideControl = false;
    this.addEventListener("click", this.onClick);
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusout", this.onFocusout);
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? this.value;
    if (!this.defaultValue) {
      const checked = [...(lightDom(this)?.children ?? [])].find((el) => el.localName === "bk-radio" && el.hasAttribute("checked"));
      if (checked) this.value = this.defaultValue = checked.getAttribute("value") ?? "";
    }
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "disabled", "variant"] });
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  static styles = [base, fieldStyles, css`
    :host { display: block; }
    .group {
      display: flex; flex-direction: column; gap: var(--bk-radio-group-gap, var(--bk-space-1));
    }
    :host([variant="card"]) .group { gap: var(--bk-radio-group-gap, var(--bk-space-2)); }
    :host([orientation="horizontal"]) .group {
      flex-direction: row; flex-wrap: wrap; column-gap: var(--bk-radio-group-gap-inline, var(--bk-space-4));
    }
    /* Cards side by side share the row. When they wrap, they keep the columns of a grid, so many short cards (time slots) line up. */
    :host([orientation="horizontal"][variant="card"]) .group {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--bk-radio-group-card-min-width, 7rem)), 1fr));
      column-gap: var(--bk-radio-group-gap-inline, var(--bk-space-2));
    }
    /* Cards with pictures: a card of a row that is not full keeps the width of its column. */
    :host(:state(media)[orientation="horizontal"][variant="card"]) .group {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--bk-radio-group-card-min-width, var(--bk-width-xs))), 1fr));
      gap: var(--bk-radio-group-gap, var(--bk-space-3)) var(--bk-radio-group-gap-inline, var(--bk-space-3));
    }
    :host([orientation="horizontal"][variant="card"]) ::slotted(bk-radio) { min-width: 0; }
    :host([size="sm"]) .label { font-size: var(--bk-field-label-size, var(--bk-type-small)); }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".group") ?? null;
  }

  protected formValue() {
    return this.selected ? this.value : null;
  }

  protected resetValue() {
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    return this.required && !this.selected
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: translate(localeOf(this), "selectOption") }
      : { flags: {}, message: "" };
  }

  /** The checked radio, if any. */
  get selected(): BkRadio | undefined {
    return this.radios.find((r) => r.value === this.value);
  }

  /** Focuses the checked radio, or the first enabled one. */
  focus(options?: FocusOptions) {
    const s = this.selected;
    (s && !s.disabled ? s : this.radios.find((r) => !r.disabled))?.focus(options);
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.radios = [...(lightDom(this)?.children ?? [])].filter((el): el is BkRadio => el instanceof BkRadio);
    // The host is the radiogroup, so the <bk-radio> children are its radios and an outer
    // <label for> or aria-label names it natively. The visible label and hint live in the shadow
    // root, out of reach of aria-labelledby: mirror their text instead.
    const i = this.internals;
    i.role = "radiogroup";
    this.pictures = this.radios.some((r) => !!r.querySelector(':scope > [slot="media"]'));
    this.pictures ? i.states.add("media") : i.states.delete("media");
    i.ariaLabel = this.label || null;
    i.ariaDescription = this.error || this.validationText || this.fieldHintText(this.hint) || null;
    i.ariaRequired = this.required ? "true" : null;
    i.ariaInvalid = this.invalid || this.error ? "true" : null;
    i.ariaDisabled = this.isDisabled ? "true" : null;
    i.ariaReadOnly = this.readonly ? "true" : null;
    i.ariaOrientation = this.orientation === "horizontal" ? "horizontal" : null;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // Mirrored into the group's name and description above: hide the copies.
    for (const el of this.renderRoot.querySelectorAll(".label, .hint, .error")) el.setAttribute("aria-hidden", "true");
    const disabled = this.isDisabled;
    const selected = this.selected;
    // Where the arrow keys move the focus only, the focused radio is the Tab stop until the focus leaves the group.
    const focused = this.focusOnly ? this.radios.find((r) => !r.disabled && r.matches(":focus")) : undefined;
    const entry = focused ?? (selected && !selected.disabled ? selected : this.radios.find((r) => !r.disabled));
    const invalid = this.invalid || !!this.error;
    for (const r of this.radios) {
      r.checked = r === selected;
      r.tabIndex = !disabled && r === entry ? 0 : -1;
      r.setGroupState({ card: (r.variant || this.variant) === "card", invalid, groupDisabled: disabled, size: this.size, readonly: this.readonly, hideControl: this.hideControl });
    }
  }

  /** The arrow keys move the focus without a choice. */
  private get focusOnly() {
    return this.readonly || this.activation === "manual";
  }

  private onFocusout = (e: FocusEvent) => {
    if (this.focusOnly && !this.contains(e.relatedTarget as Node | null)) this.requestUpdate();
  };

  private radioFrom(e: Event) {
    const r = (e.target as Element | null)?.closest?.("bk-radio");
    return r instanceof BkRadio && r.parentElement === this ? r : null;
  }

  private pick(r: BkRadio) {
    if (this.isDisabled || this.readonly || r.disabled || r.value === this.value) return;
    this.value = r.value;
    emit(this, "input");
    emit(this, "change");
  }

  private onClick = (e: MouseEvent) => {
    // An outer <label for> clicks the host: focus the radio Tab would reach.
    if (e.target === this) {
      this.focus();
      return;
    }
    const r = this.radioFrom(e);
    if (!r || r.disabled || this.isDisabled) return;
    // Links or buttons inside a radio's slots keep their own click.
    if ((e.target as Element).closest("a, button") && (e.target as Element) !== r) return;
    r.focus();
    this.pick(r);
  };

  private onKeydown = (e: KeyboardEvent) => {
    const r = this.radioFrom(e);
    if (!r || e.target !== r || this.isDisabled) return;
    const enter = e.key === "Enter" && this.activation === "manual" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
    if (e.key === " " || enter) {
      e.preventDefault();
      // As on a native radio: Space is a click, also on the checked radio.
      r.click();
      return;
    }
    const rtl = this.matches(":dir(rtl)");
    const dir = e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight") ? 1
      : e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const enabled = this.radios.filter((x) => !x.disabled);
    if (!enabled.length) return;
    const at = enabled.indexOf(r);
    const grid = this.pictures && this.variant === "card" && this.orientation === "horizontal";
    const target = (grid && gridStep(enabled, r, e.key, rtl)) || enabled[(at + dir + enabled.length) % enabled.length];
    for (const x of this.radios) x.tabIndex = x === target ? 0 : -1;
    target.focus();
    // Read-only or manual: the arrows move the focus (to read the options), the choice stays.
    if (!this.focusOnly) this.pick(target);
  };

  render() {
    const error = this.error || this.validationText;
    return html`<div @click=${(e: Event) => (e.target as Element).matches?.("label") && this.focus()}>${fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error, required: this.required, requiredText: this.requiredText, optional: this.optional, optionalText: this.optionalText, labelFor: "control",
      control: html`<div class="group" part="group" id="control"><slot></slot></div>`,
    })}</div>`;
  }
}

define("bk-radio-group", BkRadioGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-radio-group": BkRadioGroup; }
}
