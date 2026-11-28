import { css, html, nothing, type CSSResultGroup, type PropertyValues, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { translate, type MessageKey } from "../i18n.js";
import { dateLocaleData, toIso, utc, validIso, type BkCalendar, type DatePart } from "../components/bk-calendar.js";
import { anchorPopover, popupOffset } from "./anchor.js";
import { emit } from "./events.js";
import { popupMotion, popupSurface } from "./styles.js";
import { TextField } from "./text-field.js";
import "../components/bk-calendar.js";
import "../components/bk-icon.js";

/**
 * Parses typed text leniently: ISO `yyyy-mm-dd`, or the locale's numeric order with any separators
 * (`1.11.26`, `01/11/2026`, `1 11 2026`), or the digits alone (`01112026`). Two-digit years land
 * within 50 years of today. Returns an ISO string or null.
 */
/** Zero digits of the decimal digit blocks in common use (Arabic-Indic, Persian, Devanagari, Bengali, Thai, full-width, …). */
const DIGIT_ZEROS = [0x0660, 0x06f0, 0x07c0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66, 0x0e50, 0x0ed0, 0x0f20, 0x1040, 0x17e0, 0x1810, 0xff10];
/** Turns digits of other scripts into ASCII digits, so typed dates parse in every locale. */
export function asciiDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (c) => {
    const cp = c.codePointAt(0)!;
    const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9);
    return zero === undefined ? c : String(cp - zero);
  });
}

export function parseDate(text: string, locale: string): string | null {
  const t = asciiDigits(text).trim();
  if (!t) return null;
  const groups = t.split(/\D+/).filter(Boolean);
  const { order } = dateLocaleData(locale);
  let y: number, m: number, d: number;
  if (groups.length === 3) {
    if (groups[0].length >= 3) [y, m, d] = groups.map(Number);
    else {
      const v: Record<DatePart, string> = { day: "", month: "", year: "" };
      order.forEach((p, i) => (v[p] = groups[i]));
      if (v.day.length > 2 || v.month.length > 2) return null;
      y = +v.year;
      m = +v.month;
      d = +v.day;
      if (v.year.length <= 2) y = twoDigitYear(y);
    }
  } else if (groups.length === 1 && (t.length === 8 || t.length === 6) && /^\d+$/.test(t)) {
    const yLen = t.length === 8 ? 4 : 2;
    const v: Record<DatePart, number> = { day: 0, month: 0, year: 0 };
    let i = 0;
    for (const p of order) {
      const len = p === "year" ? yLen : 2;
      v[p] = +t.slice(i, i + len);
      i += len;
    }
    y = yLen === 2 ? twoDigitYear(v.year) : v.year;
    m = v.month;
    d = v.day;
  } else return null;
  return validIso(toIso(y, m, d));
}

function twoDigitYear(yy: number) {
  const now = new Date().getFullYear();
  let y = Math.floor(now / 100) * 100 + yy;
  if (y > now + 50) y -= 100;
  return y;
}

/** Separators between two dates: dashes with spaces, en/em dash, the Japanese wave dash, "to"/"bis". */
const RANGE_SEP = /\s*[–—～〜]\s*|\s+[-~]\s+|\s+(?:to|bis|au|al)\s+/i;

/**
 * Parses a typed range: two dates with a range separator (`01.11.2026 – 07.11.2026`), also the
 * shortened form of `Intl.DateTimeFormat.formatRange` where one side leaves out the shared parts
 * (`01.–07.11.2026`, `01.11. – 07.12.2026`), six number groups without a separator, or one date
 * (a one-day range). Start and end are sorted. Returns `[start, end]` (ISO) or null.
 */
export function parseDateRange(text: string, locale: string): [string, string] | null {
  const t = asciiDigits(text).trim();
  if (!t) return null;
  const sides = t.split(RANGE_SEP);
  if (sides.some((side) => !side.trim())) return null; // a separator with nothing on one side: still typing
  let a: string | null, b: string | null;
  if (sides.length === 1) {
    const groups = t.split(/\D+/).filter(Boolean);
    if (groups.length === 6) {
      a = parseDate(groups.slice(0, 3).join(" "), locale);
      b = parseDate(groups.slice(3).join(" "), locale);
    } else a = b = parseDate(t, locale);
  } else if (sides.length === 2) {
    const ga = sides[0].split(/\D+/).filter(Boolean), gb = sides[1].split(/\D+/).filter(Boolean);
    // The shorter side leaves out the parts it shares: the start keeps the leading parts, the end the trailing ones.
    if (ga.length < 3 && gb.length === 3 && ga.length) {
      a = parseDate([...ga, ...gb.slice(ga.length)].join(" "), locale);
      b = parseDate(gb.join(" "), locale);
    } else if (gb.length < 3 && ga.length === 3 && gb.length) {
      a = parseDate(ga.join(" "), locale);
      b = parseDate([...ga.slice(0, 3 - gb.length), ...gb].join(" "), locale);
    } else {
      a = parseDate(sides[0], locale);
      b = parseDate(sides[1], locale);
    }
  } else return null;
  if (!a || !b) return null;
  return a <= b ? [a, b] : [b, a];
}

let uid = 0;

/**
 * Shared behaviour of `bk-input-date` and `bk-input-date-range`: a typeable text field with a
 * calendar button that opens a non-modal dialog with a `bk-calendar` (WAI-ARIA APG "Date Picker
 * Dialog": focus moves into the calendar, Tab stays inside, Escape and a pick return focus to the
 * text). The box has the shared text field extras (TextField): `prefix`, `suffix`, `clearable`,
 * the `start` and `end` slots. Subclasses own the value: parsing, formatting, form value,
 * validity and the calendar.
 */
export abstract class DateField extends TextField {
  static properties = {
    ...TextField.properties,
    min: {},
    max: {},
    placeholder: {},
    readonly: { type: Boolean, reflect: true },
    locale: {},
    firstDayOfWeek: { type: Number, attribute: "first-day-of-week" },
    firstDay: { type: Number, attribute: "first-day" },
    weekNumbers: { type: Boolean, attribute: "week-numbers", reflect: true },
    autofocus: { type: Boolean },
    text: { state: true },
    expanded: { state: true },
  };

  /** Minimum date, ISO `yyyy-mm-dd`. */
  declare min: string | undefined;
  /** Maximum date, ISO `yyyy-mm-dd`. */
  declare max: string | undefined;
  /** Placeholder; defaults to the locale's pattern, e.g. `TT.MM.JJJJ` or `mm/dd/yyyy`. */
  declare placeholder: string | undefined;
  /** The user cannot change the value, but can still focus and select it. */
  declare readonly: boolean;
  /** BCP 47 locale for date format, names and texts. Defaults to the nearest `lang` (crossing shadow roots), else `<html lang>`. */
  declare locale: string | undefined;
  /** First day of the week in the calendar: 0 or 7 = Sunday, 1 = Monday, … 6 = Saturday. Defaults to the locale's week start. */
  declare firstDay: number | undefined;
  /** Same as `first-day` (the older name); `first-day` wins. */
  declare firstDayOfWeek: number | undefined;
  /** Shows the ISO week number in a first column of the calendar. */
  declare weekNumbers: boolean;
  /** Focuses the field when it connects. */
  declare autofocus: boolean;
  /** The text in the box. */
  protected declare text: string;
  protected declare expanded: boolean;

  protected readonly key = `bk-date-field-${++uid}`;
  private focusPending = false;
  private triggerWasOpen: boolean | null = null;
  private lastLocale: string | undefined;
  /** The calendar is rendered from the first open on, so the close transition keeps its content. */
  private opened = false;
  private stopAnchor?: () => void;

  constructor() {
    super();
    this.readonly = false;
    this.weekNumbers = false;
    this.autofocus = false;
    this.text = "";
    this.expanded = false;
  }

  /** The value formatted for the box, "" without a value. */
  protected abstract displayText(): string;
  /** Takes typed text: sets the value(s) it parses to (or none). */
  protected abstract parseText(text: string): void;
  /** The calendar of the popup. Called from the first open on. */
  protected abstract renderCalendar(): TemplateResult;
  /** Name of the calendar button and the popup (i18n). */
  protected abstract get chooseText(): string;
  /** Called before the calendar takes focus on open: hand it the current value. */
  protected prepareCalendar(_cal: BkCalendar) {}

  connectedCallback() {
    super.connectedCallback();
    // The nearest [lang] is only known once connected.
    this.text = this.displayText();
  }

  static styles: CSSResultGroup = [TextField.styles, popupSurface, popupMotion, css`
    .box { padding-inline-end: var(--bk-space-1); }
    :host([size="sm"]) .box { padding-inline-end: var(--bk-space-0); }
    input { font-variant-numeric: tabular-nums; text-overflow: ellipsis; }

    .trigger {
      flex: none; display: inline-grid; place-items: center; padding: 0; margin: 0; border: 0; cursor: pointer;
      font: inherit; inline-size: var(--bk-control-sm); block-size: var(--bk-control-sm); border-radius: var(--bk-radius-sm);
      background: none; color: var(--_trigger-color, var(--bk-text-muted));
      --bk-icon-size: var(--_icon);
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) { .trigger:hover:not(:disabled) { background: var(--bk-hover); color: var(--bk-text); } }
    .trigger:active:not(:disabled) { background: var(--bk-pressed); }
    .trigger[aria-expanded="true"] { color: var(--bk-accent-text); }
    .trigger:disabled { cursor: not-allowed; }
    .trigger:focus { outline: none; }
    .trigger:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([size="sm"]) .trigger { inline-size: var(--bk-space-6); block-size: var(--bk-space-6); }
    :host([size="lg"]) .trigger { inline-size: var(--bk-space-8); block-size: var(--bk-space-8); }

    /* The popup is the overlay surface; the calendar inside is content (the --bk-calendar-* tokens inherit into it). */
    [popover] {
      --_popup-fg: initial;
      --_popup-padding: var(--_padding, var(--bk-space-3));
      --_popup-max-width: initial;
      --_popup-max-height: initial;
      font-size: var(--bk-type-body);
    }
    bk-calendar { display: block; }
    @media (forced-colors: active) {
      .trigger:focus-visible { outline: 2px solid Highlight; }
    }
  `];

  protected get control() {
    return this.renderRoot?.querySelector<HTMLInputElement>("input") ?? null;
  }

  /* ---------- locale ---------- */

  protected get loc() {
    return dateLocaleData(this.locale || this.i18n.locale);
  }

  /** Translates a catalog key in `locale` when set, else in the inherited language. */
  protected tr(key: MessageKey, params?: Record<string, string | number>) {
    return this.locale ? translate(this.locale, key, params) : this.i18n.t(key, params);
  }

  protected format(iso: string) {
    return this.loc.numeric.format(utc(iso));
  }

  /** A day in the long format of the locale, for messages. */
  protected longDate(iso: string) {
    return this.loc.long.format(utc(iso));
  }

  protected get pattern() {
    const { order, separator } = this.loc;
    const letters = { day: this.tr("dateFormatDay"), month: this.tr("dateFormatMonth"), year: this.tr("dateFormatYear") };
    return order.map((p) => letters[p]).join(separator);
  }

  protected get placeholderText() {
    return this.pattern;
  }

  /* ---------- public methods ---------- */

  focus(options?: FocusOptions) {
    this.control?.focus(options);
  }

  blur() {
    this.control?.blur();
  }

  /** Selects the text, like the native input. */
  select() {
    this.control?.select();
  }

  /** Opens the calendar (like the native `showPicker()`). */
  showPicker() {
    if (this.isDisabled || this.readonly || this.expanded) return;
    this.focusPending = true;
    this.opened = true;
    this.expanded = true;
  }

  /** Closes the calendar. */
  hidePicker() {
    this.expanded = false;
  }

  /* ---------- lifecycle ---------- */

  protected get calendar() {
    return this.renderRoot?.querySelector<BkCalendar>("bk-calendar") ?? null;
  }

  /** Also waits for the calendar, so `await picker.updateComplete` sees its focus and page. */
  protected async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    await this.calendar?.updateComplete;
    return result;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // Re-format when the locale changes (own attribute, an ancestor's lang or <html lang>).
    const tag = this.loc.locale;
    if (tag !== this.lastLocale) {
      if (this.lastLocale !== undefined) this.text = this.displayText() || this.text;
      this.lastLocale = tag;
    }
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const pop = this.popup;
    if (changed.has("expanded") && pop) {
      if (this.expanded && !pop.matches(":popover-open")) this.openPopup(pop);
      else if (!this.expanded && pop.matches(":popover-open")) pop.hidePopover();
    }
    const cal = this.calendar;
    if (this.expanded && this.focusPending && cal) {
      this.focusPending = false;
      this.prepareCalendar(cal);
      cal.reset();
      cal.focus({ preventScroll: true });
    }
  }

  private get popup() {
    return this.renderRoot?.querySelector<HTMLElement>("[popover]") ?? null;
  }

  /** Shows the calendar under the box, flipping above (or to the other edge) when there is no room. */
  private openPopup(pop: HTMLElement) {
    const box = this.renderRoot.querySelector<HTMLElement>(".box")!;
    pop.showPopover();
    this.stopAnchor?.();
    this.stopAnchor = anchorPopover(pop, box, { placement: "bottom-start", offset: popupOffset(pop) });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAnchor?.();
    this.stopAnchor = undefined;
  }

  /* ---------- text input ---------- */

  protected get filled() {
    return !!this.text;
  }

  protected get editable() {
    return super.editable && !this.readonly;
  }

  protected emptyValue() {
    this.text = "";
    this.parseText("");
  }

  private onInput(e: Event) {
    // The native input event is composed and reaches outside listeners after this one.
    const text = (e.target as HTMLInputElement).value;
    this.text = text;
    this.parseText(text);
  }

  private onChange() {
    this.text = this.displayText() || this.text;
    emit(this, "change");
  }

  private onInputKeydown(e: KeyboardEvent) {
    if (e.key === "ArrowDown" && e.altKey) {
      e.preventDefault();
      this.showPicker();
      return;
    }
    if (e.key !== "Enter" || e.isComposing || e.defaultPrevented) return;
    const form = this.internals.form;
    if (form) setTimeout(() => form.requestSubmit());
  }

  /* ---------- popup ---------- */

  private onTriggerPointerdown() {
    this.triggerWasOpen = this.expanded;
  }

  private onTriggerClick() {
    // A pointer press light-dismisses the open popover before click: don't reopen it then.
    const wasOpen = this.triggerWasOpen ?? this.expanded;
    this.triggerWasOpen = null;
    if (wasOpen) this.close(false);
    else this.showPicker();
  }

  private onToggle(e: ToggleEvent) {
    if (e.newState !== "closed") return;
    this.stopAnchor?.();
    this.stopAnchor = undefined;
    if (this.expanded) this.expanded = false;
  }

  protected close(focusInput = true) {
    this.expanded = false;
    if (focusInput) this.control?.focus();
  }

  /** A pick changed the value: show it, fire input and change. */
  protected committed(changed: boolean) {
    this.text = this.displayText();
    if (changed) {
      emit(this, "input");
      emit(this, "change");
    }
  }

  private onPopupKeydown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation(); // don't close a surrounding dialog
      this.close();
      return;
    }
    if (e.key === "Tab") {
      // Keep Tab inside the calendar (and its presets), as in the APG pattern.
      const items = this.calendar?.tabStops ?? [];
      const path = e.composedPath();
      const i = items.findIndex((it) => path.includes(it));
      const next = items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length];
      if (next) {
        e.preventDefault();
        next.focus();
      }
    }
  }

  render() {
    const desc = this.descriptionIds();
    const ariaLabel = this.label ? undefined : this.forwardedName;
    const invalid = this.showInvalid;
    const choose = this.chooseText;
    const popupId = `${this.key}-calendar`;
    return html`<div>
      ${this.renderField(html`<div class=${this.boxClass} part="box">
          ${this.renderStart()}
          ${this.renderPrefix()}
          <input part="input" id="control" type="text" inputmode="numeric" autocomplete="off" .value=${live(this.text)}
            placeholder=${this.placeholder ?? this.placeholderText} ?disabled=${this.isDisabled} ?readonly=${this.readonly}
            ?required=${this.required} ?autofocus=${this.autofocus} aria-invalid=${invalid ? "true" : "false"}
            aria-describedby=${ifDefined(desc)} aria-label=${ifDefined(ariaLabel)}
            @input=${this.onInput} @change=${this.onChange} @keydown=${this.onInputKeydown} />
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
          <button type="button" class="trigger" part="trigger" aria-label=${choose} aria-haspopup="dialog"
            aria-expanded=${this.expanded ? "true" : "false"} aria-controls=${popupId} ?disabled=${this.isDisabled || this.readonly}
            @pointerdown=${this.onTriggerPointerdown} @click=${this.onTriggerClick}><bk-icon name="calendar"></bk-icon></button>
        </div>`)}
      <div popover="auto" part="calendar" role="dialog" aria-modal="true" id=${popupId} aria-label=${this.label ? `${choose}: ${this.label}` : choose}
          @toggle=${this.onToggle} @keydown=${this.onPopupKeydown}>
        ${this.opened ? this.renderCalendar() : nothing}
      </div>
    </div>`;
  }
}
