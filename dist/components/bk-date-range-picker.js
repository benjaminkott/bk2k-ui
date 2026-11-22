import { css, html } from "lit";
import { define } from "../internal/define.js";
import { DateField, parseDateRange } from "../internal/date-field.js";
import { utc, validIso } from "./bk-calendar.js";
export { parseDateRange };
/** Borrowed native date input for the browser's own `valueMissing` message. */
let probe;
/**
 * Field for a date range (a start and an end date) with a two-month range calendar in its popup.
 *
 * The sibling of `<bk-date-picker>`, like `<bk-range-slider>` is the sibling of `<bk-slider>`: the
 * same field, popup and keyboard, but two values. The box shows the range formatted with
 * `Intl.DateTimeFormat.formatRange` in the locale (`01.–07.11.2026`, `11/1/2026 – 11/7/2026`) and
 * stays typeable: two dates with a dash between them, the shortened form above, or one date for a
 * one-day range. The calendar button (or Alt+↓) opens a non-modal dialog with a
 * `<bk-calendar range>` (APG "Date Picker Dialog"): the first pick sets the start, the second the
 * end, with a preview of the range on hover and on keyboard focus; then the popup closes. Escape
 * closes it and keeps the old range.
 *
 * - **Presets**: put buttons with `data-start`/`data-end` (ISO) in the `presets` slot; they show
 *   beside the months, take part in the popup's Tab order and pick their range.
 * - **Form**: submits two entries under `name` (`name=start&name=end`, ISO `yyyy-mm-dd`), like
 *   `<bk-range-slider>`. `required` needs both dates. Validity: `valueMissing`, `badInput` (text
 *   that is not a range), `rangeUnderflow` (start before `min`), `rangeOverflow` (end after `max`).
 *   Resets to the `start-value`/`end-value` attributes; follows a disabled `<fieldset>`.
 *
 * Texts (i18n, in `locale` when set, else the nearest `lang`): `chooseDateRange`,
 * `dateRangeInvalid`, `dateUnderflow`, `dateOverflow`, the date format letters and the keys of
 * `<bk-calendar>`. The `--bk-date-picker-*` tokens style this element too.
 *
 * The box has the shared text field extras of `<bk-input>`: `prefix` and `suffix` (short fixed
 * text, read as part of the description), `clearable` (a clear button while the field has text;
 * not in the tab order, it empties the value and fires `input` and `change`), the `icon`
 * shorthand and the `start` and `end` slots.
 *
 * @slot start - Leading content inside the box, e.g. a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the calendar button.
 * @slot presets - Preset buttons beside the calendar (`data-start`, `data-end`).
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The native text `<input>`.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart trigger - The calendar button.
 * @csspart calendar - The popup dialog (the overlay surface).
 * @csspart heading - The month headings (exported from `<bk-calendar>`).
 * @csspart nav - The previous/next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each day cell (exported from `<bk-calendar>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-date-picker-font-size - Text size inside the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-date-picker-trigger-color - Calendar button icon colour (default --bk-text-muted).
 * @cssprop --bk-date-picker-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-date-picker-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-date-picker-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-date-picker-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-date-picker-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-date-picker-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-calendar-* - The calendar tokens apply to the calendar in the popup, see `<bk-calendar>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input>`.
 * @fires input - On every edit of the text, when a range is picked and when the field is cleared.
 * @fires change - When an edit is committed (blur, Enter), a range is picked or the field is cleared.
 *
 * @tag bk-date-range-picker
 */
export class BkDateRangePicker extends DateField {
    static properties = {
        ...DateField.properties,
        startValue: { attribute: "start-value", noAccessor: true },
        endValue: { attribute: "end-value", noAccessor: true },
        months: { type: Number },
        isDateDisabled: { attribute: false },
    };
    /** Initial start, restored on form reset. Defaults to the `start-value` attribute. */
    defaultStartValue = "";
    /** Initial end, restored on form reset. Defaults to the `end-value` attribute. */
    defaultEndValue = "";
    _start = "";
    _end = "";
    constructor() {
        super();
        this.months = 2;
    }
    /** The first day as ISO `yyyy-mm-dd`, or "" (also while the text is not a valid range). */
    get startValue() {
        return this._start;
    }
    set startValue(v) {
        this.setRange(validIso(v) ?? "", this._end);
    }
    /** The last day as ISO `yyyy-mm-dd`, or "". */
    get endValue() {
        return this._end;
    }
    set endValue(v) {
        this.setRange(this._start, validIso(v) ?? "");
    }
    setRange(start, end, text = true) {
        const old = [this._start, this._end];
        this._start = start;
        this._end = end;
        if (text)
            this.text = this.displayText();
        this.requestUpdate("startValue", old[0]);
        this.requestUpdate("endValue", old[1]);
    }
    connectedCallback() {
        if (!this.defaultStartValue)
            this.defaultStartValue = validIso(this.getAttribute("start-value")) ?? "";
        if (!this.defaultEndValue)
            this.defaultEndValue = validIso(this.getAttribute("end-value")) ?? "";
        super.connectedCallback();
    }
    static styles = [DateField.styles, css `
    :host {
      --_font-size: var(--bk-date-picker-font-size);
      --_trigger-color: var(--bk-date-picker-trigger-color);
    }
    [popover] {
      --_popup-bg: var(--bk-date-picker-popup-bg);
      --_popup-border: var(--bk-date-picker-popup-border);
      --_popup-radius: var(--bk-date-picker-popup-radius);
      --_popup-shadow: var(--bk-date-picker-popup-shadow);
      --_padding: var(--bk-date-picker-popup-padding);
      --_popup-offset: var(--bk-date-picker-popup-offset);
    }
  `];
    get chooseText() {
        return this.tr("chooseDateRange");
    }
    get placeholderText() {
        return `${this.pattern} – ${this.pattern}`;
    }
    displayText() {
        const s = this._start, e = this._end;
        if (!s || !e)
            return "";
        const [a, b] = s <= e ? [s, e] : [e, s];
        return this.loc.numeric.formatRange(utc(a), utc(b));
    }
    parseText(text) {
        const r = parseDateRange(text, this.loc.locale);
        this.setRange(r?.[0] ?? "", r?.[1] ?? "", false);
    }
    formValue() {
        if (!this.name || !this._start)
            return null;
        const data = new FormData();
        data.append(this.name, this._start);
        data.append(this.name, this._end);
        return data;
    }
    formState() {
        return `${this._start}/${this._end}`;
    }
    resetValue() {
        this.setRange(this.defaultStartValue, this.defaultEndValue);
    }
    restoreValue(state) {
        const [s, e] = state.split("/");
        this.setRange(validIso(s) ?? "", validIso(e) ?? "");
    }
    computeValidity() {
        const s = this._start, e = this._end;
        if (this.text.trim() && !(s && e))
            return { flags: { badInput: true }, message: this.tr("dateRangeInvalid") };
        if (this.required && !(s && e)) {
            probe ??= Object.assign(document.createElement("input"), { type: "date", required: true });
            return { flags: { valueMissing: true }, message: probe.validationMessage };
        }
        const min = validIso(this.min), max = validIso(this.max);
        if (s && min && s < min)
            return { flags: { rangeUnderflow: true }, message: this.tr("dateUnderflow", { date: this.longDate(min) }) };
        if (e && max && e > max)
            return { flags: { rangeOverflow: true }, message: this.tr("dateOverflow", { date: this.longDate(max) }) };
        return { flags: {}, message: "" };
    }
    prepareCalendar(cal) {
        cal.startValue = this._start;
        cal.endValue = this._end;
    }
    /** The calendar completed a range (a second pick or a preset): take it over and close. */
    onCalendarChange(e) {
        e.stopPropagation();
        const cal = e.target;
        const changed = cal.startValue !== this._start || cal.endValue !== this._end || this.text !== this.displayText();
        this.setRange(cal.startValue, cal.endValue);
        this.committed(changed);
        this.close();
    }
    renderCalendar() {
        return html `<bk-calendar range exportparts="heading, nav, day" .months=${this.months} .startValue=${this._start}
      .endValue=${this._end} .min=${this.min} .max=${this.max} .isDateDisabled=${this.isDateDisabled} .locale=${this.locale}
      .firstDayOfWeek=${this.firstDayOfWeek} @select=${(e) => e.stopPropagation()}
      @change=${this.onCalendarChange}><slot name="presets" slot="presets"></slot></bk-calendar>`;
    }
}
define("bk-date-range-picker", BkDateRangePicker);
//# sourceMappingURL=bk-date-range-picker.js.map