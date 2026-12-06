import { css, html } from "lit";
import { define } from "../internal/define.js";
import { DateField, parseDate } from "../internal/date-field.js";
import { fromUtc, utc, validIso, type CalendarSelectDetail } from "./bk-calendar.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-date.js";
import "#bk/i18n/parts/de/components/bk-input-date.js";
import "#bk/i18n/parts/load/components/bk-input-date.js";
// end of texts

export { parseDate };

/** Borrowed native date input: computes the range and required flags (and the browser's required message). */
let probe: HTMLInputElement | undefined;

/**
 * Date field with a styled calendar popup, in every browser.
 *
 * It looks like `<bk-input-text>`: the text stays typeable in the locale's numeric format (`01.11.2026` in
 * German, `11/01/2026` in US English; ISO `2026-11-01` always works). The calendar button opens a
 * modal dialog (`aria-modal`: Tab stays inside) following the WAI-ARIA APG "Date Picker Dialog" pattern. The picker is the
 * behaviour (field, popup, focus, Esc, Tab kept inside); the calendar in it is a `<bk-calendar>`,
 * which also works inline and has the grid keyboard: ←/→ ±1 day, ↑/↓ ±1 week, Home/End
 * start/end of week, PageUp/PageDown ±1 month, Shift+PageUp/PageDown ±1 year, Enter/Space pick.
 * The heading switches to month and year grids. Alt+↓ in the text opens the calendar too. Month
 * and weekday names come from `Intl`, so every locale works. `first-day` (0 Sunday … 6 Saturday, else the
 * locale's) and `week-numbers` (an ISO week column) pass through to the calendar. For a date and a time
 * put a `bk-input-time` beside it in a `bk-fieldset`; `toDateTimeLocal()` in `format.ts` writes the value of an
 * `<input type="datetime-local">`.
 *
 * It behaves like `<input type="date">`: `value`, `min`, `max` are ISO `yyyy-mm-dd`; form-associated
 * (`name`, `required`, reset, disabled fieldsets, `<label for>`); validity reports `valueMissing`,
 * `rangeUnderflow`, `rangeOverflow` and `badInput` (text that is not a date; `value` is then empty).
 * The calendar is in the top layer, so dialogs and cards never clip it. For a start and an end
 * date use `<bk-input-date-range>`; for a date and a time put a `<bk-input-time>` next to it.
 *
 * Texts come from the i18n catalog (src/i18n.ts, overridable with registerTranslations()) in the
 * nearest `lang`, or in `locale` when set: `chooseDate`, `dateUnderflow`, `dateOverflow`,
 * `dateInvalid`, `dateFormatDay`, `dateFormatMonth`, `dateFormatYear`, plus the keys of
 * `<bk-calendar>`. The `valueMissing` message is the browser's own, as on native inputs.
 *
 * The box has the shared text field extras of `<bk-input-text>`: `prefix` and `suffix` (short fixed
 * text; the screen reader reads it as part of the description), `clearable` (a clear button while the field has text;
 * not in the tab order, it empties the value and fires `input` and `change`), the `icon`
 * shorthand and the `start` and `end` slots.
 *
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the calendar button.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The native text `<input>`.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart trigger - The calendar button.
 * @csspart calendar - The popup dialog (the overlay surface).
 * @csspart heading - The month/year button in the calendar header (exported from `<bk-calendar>`).
 * @csspart nav - The previous/next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each day cell, also month and year cells in those views (exported from `<bk-calendar>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-date-font-size - Text size inside the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-date-trigger-color - Calendar button icon colour (default --bk-text-muted).
 * @cssprop --bk-input-date-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-date-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-date-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-input-date-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-date-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-input-date-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-calendar-* - The calendar tokens apply to the calendar in the popup, see `<bk-calendar>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of the text, when a date is picked and when the field is cleared.
 * @fires {Event} change - When an edit is committed (blur, Enter), a date is picked or the field is cleared.
 *
 * @keyboard Alt + ↓ - In the text: open the calendar.
 * @keyboard ←, → - In the calendar: the previous or next day.
 * @keyboard ↑, ↓ - In the calendar: the same day a week before or after.
 * @keyboard Home, End - In the calendar: the start or end of the week.
 * @keyboard PageUp, PageDown - In the calendar: the previous or next month (with Shift: year).
 * @keyboard Enter, Space - In the calendar: pick the day.
 * @keyboard Escape - Close the calendar and return to the text.
 * @a11y WAI-ARIA APG date picker dialog: the calendar button opens a dialog with a `grid` of days. Focus stays inside it until a pick or Escape, so the dialog has `aria-modal="true"`. The text stays typeable in the locale's format; the expected format is in the description.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-date
 */
export class BkInputDate extends DateField {
  static properties = {
    ...DateField.properties,
    value: { noAccessor: true },
  };

  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue = "";

  private _value = "";

  /** The date as ISO `yyyy-mm-dd`, or "" (also while the text is not a valid date). */
  get value() {
    return this._value;
  }

  set value(v: string) {
    const old = this._value;
    this._value = validIso(v) ?? "";
    this.text = this._value ? this.format(this._value) : "";
    this.requestUpdate("value", old);
  }

  /** The value as a Date at UTC midnight (like the native date input), or null. */
  get valueAsDate(): Date | null {
    return this._value ? utc(this._value) : null;
  }

  set valueAsDate(date: Date | null) {
    this.value = date && !isNaN(date.getTime()) ? fromUtc(date) : "";
  }

  connectedCallback() {
    if (!this.defaultValue) this.defaultValue = validIso(this.getAttribute("value")) ?? "";
    super.connectedCallback();
  }

  static styles = [DateField.styles, css`
    :host {
      --_bk-text-field-font-size: var(--bk-input-date-font-size);
      --_bk-date-field-trigger-color: var(--bk-input-date-trigger-color);
    }
    [popover] {
      --_bk-popup-bg: var(--bk-input-date-popup-bg);
      --_bk-popup-border: var(--bk-input-date-popup-border);
      --_bk-popup-radius: var(--bk-input-date-popup-radius);
      --_bk-popup-shadow: var(--bk-input-date-popup-shadow);
      --_bk-date-field-padding: var(--bk-input-date-popup-padding);
      --_bk-popup-offset: var(--bk-input-date-popup-offset);
    }
  `];

  protected get chooseText() {
    return this.tr("chooseDate");
  }

  protected displayText() {
    return this._value ? this.format(this._value) : "";
  }

  protected parseText(text: string) {
    const old = this._value;
    this._value = parseDate(text, this.loc.locale) ?? "";
    this.requestUpdate("value", old);
  }

  protected formValue() {
    return this._value || null;
  }

  protected resetValue() {
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity(): { flags: ValidityStateFlags; message: string } {
    if (this.text.trim() && !this._value) return { flags: { badInput: true }, message: this.tr("dateInvalid") };
    probe ??= Object.assign(document.createElement("input"), { type: "date" });
    probe.required = this.required;
    probe.min = validIso(this.min) ?? "";
    probe.max = validIso(this.max) ?? "";
    probe.value = this._value;
    const flags: ValidityStateFlags = {};
    for (const key of ["valueMissing", "rangeUnderflow", "rangeOverflow"] as const) if (probe.validity[key]) flags[key] = true;
    const message = flags.rangeUnderflow ? this.tr("dateUnderflow", { date: this.longDate(probe.min) })
      : flags.rangeOverflow ? this.tr("dateOverflow", { date: this.longDate(probe.max) }) : flags.valueMissing ? this.tr("valueRequired") : "";
    return { flags, message };
  }

  /** The pick of the calendar: the picker sets the value, so it takes the pick and closes. */
  private onCalendarSelect(e: CustomEvent<CalendarSelectDetail>) {
    e.stopPropagation();
    e.preventDefault();
    const iso = e.detail.value;
    const changed = iso !== this._value || this.text !== this.format(iso);
    this.value = iso;
    this.committed(changed);
    this.close();
  }

  protected renderCalendar() {
    return html`<bk-calendar exportparts="heading, nav, day" .value=${this._value} .min=${this.min} .max=${this.max}
      .locale=${this.locale} .firstDay=${this.firstDay} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect}
      @change=${(e: Event) => e.stopPropagation()}></bk-calendar>`;
  }
}

define("bk-input-date", BkInputDate);

declare global {
  interface HTMLElementTagNameMap { "bk-input-date": BkInputDate; }
}
