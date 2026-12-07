import { css, html } from "lit";
import { define } from "../internal/define.js";
import { DateField, parseWeek } from "../internal/date-field.js";
import { addDays, fromUtc, utc, validWeek, weekStartOf, weekValue, type CalendarSelectDetail } from "./bk-calendar.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-week.js";
import "#bk/i18n/parts/de/components/bk-input-week.js";
import "#bk/i18n/parts/load/components/bk-input-week.js";
// end of texts

export { parseWeek };

/**
 * Week field with a styled calendar in its popup, in every browser. The sibling of `<bk-input-date>` for
 * `<input type="week">`: a sprint, a shift plan, a time sheet.
 *
 * ```html
 * <bk-input-week label="Sprint" name="sprint" value="2026-W46" week-numbers></bk-input-week>
 * ```
 *
 * - **Value**: `value`, `min` and `max` are ISO 8601 weeks in the format of `<input type="week">`: `2026-W46`. A week
 *   starts on Monday, and the week 1 contains the first Thursday of the year. The form submits that format.
 * - **Text**: the box shows the week in the language of the field ("Week 46, 2026", "KW 46/2026"). The user can type a
 *   week number and a year in any order (`46 2026`, `2026-W46`). A week number alone is a week of the current year.
 * - **Popup**: the calendar button (or Alt+↓) opens a `<bk-calendar selection="week">` in a modal dialog. Its rows start on
 *   Monday, and a pick of any day selects the whole week. Then the popup closes. Escape closes it and keeps the old
 *   week. `week-numbers` shows the number of each row.
 * - **Form**: form-associated (`name`, `required`, reset, disabled fieldsets, `<label for>`). Validity reports
 *   `valueMissing`, `rangeUnderflow`, `rangeOverflow` and `badInput` (text that is not a week; `value` is then empty).
 *
 * The box has the shared text field extras of `<bk-input-text>`: `prefix`, `suffix`, `clearable`, the `icon`
 * shorthand and the `start` and `end` slots. The `--bk-input-date-*` tokens style this element too.
 *
 * Texts (i18n, in `locale` when set, else the nearest `lang`): `chooseWeek`, `weekOfYear`, `weekInvalid`, `weekUnderflow`,
 * `weekOverflow`, `dateFormatWeek`, `dateFormatYear`, `valueRequired` and the keys of `<bk-calendar>`.
 *
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the calendar button.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control. It replaces the `hint` text. The control uses it as its description.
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
 * @csspart nav - The previous and next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each day cell, also month and year cells in those views (exported from `<bk-calendar>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-date-font-size - Text size inside the box (default from `size`).
 * @cssprop --bk-input-date-trigger-color - Calendar button icon colour (default --bk-text-muted).
 * @cssprop --bk-input-date-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-date-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-date-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-input-date-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-date-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-input-date-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-calendar-* - The calendar tokens apply to the calendar in the popup, see `<bk-calendar>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of the text, when a week is picked and when the field is cleared.
 * @fires {Event} change - When an edit is committed (blur, Enter), a week is picked or the field is cleared.
 * @keyboard Alt + ↓ - In the text: open the calendar.
 * @keyboard ←, → - In the calendar: the previous or next day (mirrored in right-to-left text).
 * @keyboard ↑, ↓ - In the calendar: the week before or after.
 * @keyboard Home, End - In the calendar: Monday or Sunday of the week.
 * @keyboard PageUp, PageDown - In the calendar: the previous or next month (with Shift: year).
 * @keyboard Enter, Space - In the calendar: pick the week of the focused day.
 * @keyboard Escape - Close the calendar and return to the text.
 * @a11y WAI-ARIA APG date picker dialog: the calendar button opens a modal dialog with a `grid` of days. The name of each day includes its week. The text stays typeable; the expected format is in the description.
 * @tag bk-input-week
 */
export class BkInputWeek extends DateField {
  static properties = {
    ...DateField.properties,
    value: { noAccessor: true },
  };

  /** Minimum week, `yyyy-Www`. */
  declare min: string | undefined;
  /** Maximum week, `yyyy-Www`. */
  declare max: string | undefined;

  /** Initial value, restored on form reset. The default is the `value` attribute. */
  defaultValue = "";

  private _value = "";

  /** The week as `yyyy-Www` (`2026-W46`), or "" (also while the text is not a valid week). */
  get value() {
    return this._value;
  }

  set value(v: string) {
    const old = this._value;
    this._value = validWeek(v) ?? "";
    this.text = this._value ? this.formatWeek(this._value) : "";
    this.requestUpdate("value", old);
  }

  /** The Monday of the week as a Date at UTC midnight (like the native week input), or null. */
  get valueAsDate(): Date | null {
    const monday = weekStartOf(this._value);
    return monday ? utc(monday) : null;
  }

  set valueAsDate(date: Date | null) {
    this.value = date && !isNaN(date.getTime()) ? weekValue(fromUtc(date)) : "";
  }

  connectedCallback() {
    if (!this.defaultValue) this.defaultValue = validWeek(this.getAttribute("value")) ?? "";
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

  /** The week in the language of the field ("Week 46, 2026"). */
  private formatWeek(week: string) {
    const num = this.loc.num;
    return this.tr("weekOfYear", { week: num.format(+week.slice(6)), year: num.format(+week.slice(0, 4)) });
  }

  protected get chooseText() {
    return this.tr("chooseWeek");
  }

  protected get placeholderText() {
    return this.tr("weekOfYear", { week: this.tr("dateFormatWeek"), year: this.tr("dateFormatYear") });
  }

  protected displayText() {
    return this._value ? this.formatWeek(this._value) : "";
  }

  protected parseText(text: string) {
    const old = this._value;
    this._value = parseWeek(text) ?? "";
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
    if (this.text.trim() && !this._value) return { flags: { badInput: true }, message: this.tr("weekInvalid") };
    const v = this._value, min = validWeek(this.min), max = validWeek(this.max);
    if (!v) return this.required ? { flags: { valueMissing: true }, message: this.tr("valueRequired") } : { flags: {}, message: "" };
    // The format has a fixed width, so the text order is the order of the weeks.
    if (min && v < min) return { flags: { rangeUnderflow: true }, message: this.tr("weekUnderflow", { week: this.formatWeek(min) }) };
    if (max && v > max) return { flags: { rangeOverflow: true }, message: this.tr("weekOverflow", { week: this.formatWeek(max) }) };
    return { flags: {}, message: "" };
  }

  /** The pick of the calendar: the field sets the value, so it takes the pick and closes. */
  private onCalendarSelect(e: CustomEvent<CalendarSelectDetail>) {
    e.stopPropagation();
    e.preventDefault();
    const week = e.detail.value;
    const changed = week !== this._value || this.text !== this.formatWeek(week);
    this.value = week;
    this.committed(changed);
    this.close();
  }

  protected renderCalendar() {
    const min = weekStartOf(this.min), max = weekStartOf(this.max);
    return html`<bk-calendar selection="week" exportparts="heading, nav, day" .value=${this._value} .min=${min ?? undefined} .max=${max ? addDays(max, 6) : undefined}
      .locale=${this.locale} .weekNumbers=${this.weekNumbers} @select=${this.onCalendarSelect} @change=${(e: Event) => e.stopPropagation()}></bk-calendar>`;
  }
}

define("bk-input-week", BkInputWeek);

declare global {
  interface HTMLElementTagNameMap { "bk-input-week": BkInputWeek; }
}
