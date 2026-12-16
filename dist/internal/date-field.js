import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { translate } from "../i18n.js";
import { dateLocaleData, dateParts, toIso, utc, validIso, validWeek } from "../components/bk-calendar.js";
import { anchorPopover, popupOffset } from "./anchor.js";
import { emit } from "./events.js";
import { popupAsSheet, sheetStyles } from "./sheet.js";
import { popupMotion, popupSurface } from "./styles.js";
import { TextField } from "./text-field.js";
import "../components/bk-calendar.js";
import "../components/bk-icon.js";
import { submitImplicitly } from "./submit.js";
import "../icons/set/calendar.js";
import "#bk/i18n/parts/en/internal/date-field.js";
import "#bk/i18n/parts/de/internal/date-field.js";
import "#bk/i18n/parts/load/internal/date-field.js";
const DIGIT_ZEROS = [1632, 1776, 1984, 2406, 2534, 2662, 2790, 2918, 3046, 3174, 3302, 3430, 3664, 3792, 3872, 4160, 6112, 6160, 65296];
function asciiDigits(text) {
  return text.replace(/\p{Nd}/gu, (c) => {
    const cp = c.codePointAt(0);
    const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9);
    return zero === void 0 ? c : String(cp - zero);
  });
}
function parseDate(text, locale) {
  const t = asciiDigits(text).trim();
  if (!t)
    return null;
  const groups = t.split(/\D+/).filter(Boolean);
  const { order } = dateLocaleData(locale);
  let y, m, d;
  if (groups.length === 3) {
    if (groups[0].length >= 3)
      [y, m, d] = groups.map(Number);
    else {
      const v = { day: "", month: "", year: "" };
      order.forEach((p, i) => v[p] = groups[i]);
      if (v.day.length > 2 || v.month.length > 2)
        return null;
      y = +v.year;
      m = +v.month;
      d = +v.day;
      if (v.year.length <= 2)
        y = twoDigitYear(y);
    }
  } else if (groups.length === 1 && (t.length === 8 || t.length === 6) && /^\d+$/.test(t)) {
    const yLen = t.length === 8 ? 4 : 2;
    const v = { day: 0, month: 0, year: 0 };
    let i = 0;
    for (const p of order) {
      const len = p === "year" ? yLen : 2;
      v[p] = +t.slice(i, i + len);
      i += len;
    }
    y = yLen === 2 ? twoDigitYear(v.year) : v.year;
    m = v.month;
    d = v.day;
  } else
    return null;
  return validIso(toIso(y, m, d));
}
const monthFormats = /* @__PURE__ */ new Map();
function monthFormat(locale) {
  let f = monthFormats.get(locale);
  if (!f)
    monthFormats.set(locale, f = new Intl.DateTimeFormat(locale, { year: "numeric", month: "2-digit", timeZone: "UTC" }));
  return f;
}
function monthOrder(locale) {
  const parts = monthFormat(locale).formatToParts(Date.UTC(2033, 10, 1));
  const order = parts.filter((p) => p.type === "month" || p.type === "year").map((p) => p.type);
  return { order: order.length === 2 ? order : ["month", "year"], separator: parts.find((p) => p.type === "literal")?.value ?? "/" };
}
function parseMonth(text, locale) {
  const t = asciiDigits(text).trim();
  if (!t)
    return null;
  let groups = t.split(/\D+/).filter(Boolean);
  if (groups.length === 1 && /^\d{6}$/.test(t))
    groups = monthOrder(locale).order[0] === "year" ? [t.slice(0, 4), t.slice(4)] : [t.slice(0, 2), t.slice(2)];
  if (groups.length !== 2)
    return null;
  const yearFirst = groups[0].length >= 3 || groups[1].length <= 2 && monthOrder(locale).order[0] === "year";
  const [ys, ms] = yearFirst ? groups : [groups[1], groups[0]];
  if (ms.length > 2)
    return null;
  const y = ys.length <= 2 ? twoDigitYear(+ys) : +ys;
  const m = +ms;
  return y >= 1 && y <= 9999 && m >= 1 && m <= 12 ? `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}` : null;
}
function parseWeek(text) {
  const t = asciiDigits(text).trim();
  if (!t)
    return null;
  const groups = t.split(/\D+/).filter(Boolean);
  const years = groups.filter((g) => g.length === 4), weeks = groups.filter((g) => g.length <= 2);
  if (years.length > 1 || weeks.length !== 1 || years.length + weeks.length !== groups.length)
    return null;
  const y = years.length ? +years[0] : (/* @__PURE__ */ new Date()).getFullYear();
  const value = `${String(y).padStart(4, "0")}-W${weeks[0].padStart(2, "0")}`;
  return validWeek(value);
}
function twoDigitYear(yy) {
  const now = (/* @__PURE__ */ new Date()).getFullYear();
  let y = Math.floor(now / 100) * 100 + yy;
  if (y > now + 50)
    y -= 100;
  return y;
}
const RANGE_SEP = /\s*[–—～〜]\s*|\s+[-~]\s+|\s+(?:to|bis|au|al)\s+/i;
function parseDateRange(text, locale) {
  const t = asciiDigits(text).trim();
  if (!t)
    return null;
  const sides = t.split(RANGE_SEP);
  if (sides.some((side) => !side.trim()))
    return null;
  let a, b;
  if (sides.length === 1) {
    const groups = t.split(/\D+/).filter(Boolean);
    if (groups.length === 6) {
      a = parseDate(groups.slice(0, 3).join(" "), locale);
      b = parseDate(groups.slice(3).join(" "), locale);
    } else
      a = b = parseDate(t, locale);
  } else if (sides.length === 2) {
    const ga = sides[0].split(/\D+/).filter(Boolean), gb = sides[1].split(/\D+/).filter(Boolean);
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
  } else
    return null;
  if (!a || !b)
    return null;
  return a <= b ? [a, b] : [b, a];
}
const RELATIVE = /^now((?:[+-]\d+[smhdwMy])*)(?:\/([smhdwMy]))?$/;
const DATETIME = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/;
const TYPED_TIME = /[\sT]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap])?\.?m?\.?\s*$/i;
function parseRelative(text) {
  const t = text?.trim() ?? "";
  return RELATIVE.test(t) ? t : null;
}
const isRelative = (v) => RELATIVE.test(v);
function parseMoment(v) {
  if (!v)
    return "";
  const m = DATETIME.exec(v);
  if (m)
    return validIso(m[1]) && +m[2] < 24 && +m[3] < 60 ? v : "";
  return validIso(v) ?? parseRelative(v) ?? "";
}
const startOf = (d, unit, weekStart = 1) => {
  switch (unit) {
    case "s":
      d.setMilliseconds(0);
      break;
    case "m":
      d.setSeconds(0, 0);
      break;
    case "h":
      d.setMinutes(0, 0, 0);
      break;
    case "d":
      d.setHours(0, 0, 0, 0);
      break;
    case "w":
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (d.getDay() - weekStart + 7) % 7);
      break;
    case "M":
      d.setHours(0, 0, 0, 0);
      d.setDate(1);
      break;
    case "y":
      d.setHours(0, 0, 0, 0);
      d.setMonth(0, 1);
      break;
  }
  return d;
};
const shift = (d, n, unit) => {
  switch (unit) {
    case "s":
      d.setSeconds(d.getSeconds() + n);
      break;
    case "m":
      d.setMinutes(d.getMinutes() + n);
      break;
    case "h":
      d.setHours(d.getHours() + n);
      break;
    case "d":
      d.setDate(d.getDate() + n);
      break;
    case "w":
      d.setDate(d.getDate() + 7 * n);
      break;
    case "M":
      d.setMonth(d.getMonth() + n);
      break;
    case "y":
      d.setFullYear(d.getFullYear() + n);
      break;
  }
  return d;
};
function resolveRelative(value, now = /* @__PURE__ */ new Date(), end = false) {
  const rel = RELATIVE.exec(value);
  if (rel) {
    const d2 = new Date(now.getTime());
    for (const [, sign, n, unit2] of rel[1].matchAll(/([+-])(\d+)([smhdwMy])/g))
      shift(d2, (sign === "-" ? -1 : 1) * +n, unit2);
    const unit = rel[2];
    if (!unit)
      return d2;
    startOf(d2, unit);
    return end ? new Date(shift(new Date(d2.getTime()), 1, unit).getTime() - 1) : d2;
  }
  const dt = DATETIME.exec(value);
  if (dt) {
    const { y: y2, m: m2, d: d2 } = dateParts(dt[1]);
    return new Date(y2, m2 - 1, d2, +dt[2], +dt[3], end ? 59 : 0, end ? 999 : 0);
  }
  const iso = validIso(value);
  if (!iso)
    return null;
  const { y, m, d } = dateParts(iso);
  return end ? new Date(y, m - 1, d, 23, 59, 59, 999) : new Date(y, m - 1, d);
}
function parseMomentText(text, locale, opts) {
  const t = asciiDigits(text).trim();
  if (opts.relative) {
    const r = parseRelative(t);
    if (r)
      return r;
  }
  let datePart = t;
  let time;
  if (opts.time) {
    const m = TYPED_TIME.exec(t);
    if (m) {
      let h = +m[1];
      const mi = +m[2];
      if (m[3]) {
        if (h < 1 || h > 12)
          return null;
        h = h % 12 + (m[3].toLowerCase() === "p" ? 12 : 0);
      }
      if (h > 23 || mi > 59)
        return null;
      time = `${String(h).padStart(2, "0")}:${String(mi).padStart(2, "0")}`;
      datePart = t.slice(0, m.index);
    }
  }
  const day = parseDate(datePart, locale);
  return day ? time ? `${day}T${time}` : day : null;
}
function parseMomentRange(text, locale, opts) {
  const t = asciiDigits(text).trim();
  if (!t)
    return null;
  const sides = t.split(RANGE_SEP);
  if (sides.length === 2 && sides.every((s) => s.trim())) {
    const a = parseMomentText(sides[0], locale, opts), b = parseMomentText(sides[1], locale, opts);
    if (a && b)
      return validIso(a) && validIso(b) && a > b ? [b, a] : [a, b];
    return parseDateRange(t, locale);
  }
  return opts.relative || opts.time ? sides.length === 1 ? parseDateRange(t, locale) : null : parseDateRange(t, locale);
}
let uid = 0;
class DateField extends TextField {
  static properties = {
    ...TextField.properties,
    min: {},
    max: {},
    placeholder: {},
    sheet: { reflect: true, useDefault: true },
    enterKeyHint: { attribute: "enterkeyhint" },
    readonly: { type: Boolean, reflect: true },
    locale: {},
    firstDay: { type: Number, attribute: "first-day" },
    weekNumbers: { type: Boolean, attribute: "week-numbers", reflect: true },
    autofocus: { type: Boolean },
    text: { state: true },
    expanded: { state: true }
  };
  key = `bk-date-field-${++uid}`;
  focusPending = false;
  triggerWasOpen = null;
  lastLocale;
  /** The component renders the calendar from the first open on, so the close transition keeps its content. */
  opened = false;
  stopAnchor;
  constructor() {
    super();
    this.readonly = false;
    this.enterKeyHint = "";
    this.sheet = "auto";
    this.weekNumbers = false;
    this.autofocus = false;
    this.text = "";
    this.expanded = false;
  }
  /** Called before the calendar takes focus on open: hand it the current value. */
  prepareCalendar(_cal) {
  }
  /** Called after the user committed a value (typed text, a pick). */
  onCommit() {
  }
  /** A click inside the popup (before its own handlers): a subclass reacts to its own controls. */
  onPopupClick(_e) {
  }
  /** The parts that Tab visits in the popup, in order. */
  get tabStops() {
    return this.calendar?.tabStops ?? [];
  }
  connectedCallback() {
    super.connectedCallback();
    this.text = this.displayText();
  }
  static styles = [TextField.styles, popupSurface, popupMotion, sheetStyles, css`
    .box, :host([size]) .box { padding-inline-end: var(--_bk-control-box-inset); }
    input { font-variant-numeric: tabular-nums; text-overflow: ellipsis; }

    .trigger {
      flex: none; display: inline-grid; place-items: center; padding: 0; margin: 0; border: 0; cursor: pointer;
      font: inherit; inline-size: var(--_bk-control-box-button-size); block-size: var(--_bk-control-box-button-size); border-radius: var(--_bk-control-box-button-radius);
      background: none; color: var(--_bk-date-field-trigger-color, var(--bk-text-muted));
      --bk-icon-size: var(--_bk-control-icon);
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) { .trigger:hover:not(:disabled) { background: var(--bk-hover); color: var(--bk-text); } }
    .trigger:active:not(:disabled) { background: var(--bk-pressed); }
    .trigger[aria-expanded="true"] { color: var(--bk-accent-text); }
    .trigger:disabled { cursor: not-allowed; }
    /* The visible button keeps its size; on a coarse pointer the hit area grows up and down. */
    .trigger { position: relative; }
    .trigger::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    /* Focus shows once: the focused button rings itself, the box stays calm. */
    .box:has(.trigger:focus-visible) {
      border-color: var(--bk-field-border, var(--bk-line-strong)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
    }
    .trigger:focus { outline: none; }
    .trigger:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }

    /* The popup is the overlay surface; the calendar inside is content (the --bk-calendar-* tokens inherit into it). */
    [popover] {
      --_bk-popup-fg: initial;
      --_bk-popup-padding: var(--_bk-date-field-padding, var(--bk-space-3));
      --_bk-popup-max-width: initial;
      --_bk-popup-max-height: initial;
      font-size: var(--bk-type-body);
    }
    bk-calendar { display: block; }
    @media (forced-colors: active) {
      .trigger:focus-visible { outline: 2px solid Highlight; }
    }
  `];
  get control() {
    return this.renderRoot?.querySelector("input") ?? null;
  }
  /* ---------- locale ---------- */
  get loc() {
    return dateLocaleData(this.locale || this.i18n.locale);
  }
  /** Translates a catalog key in `locale` when set, else in the inherited language. */
  tr(key, params) {
    return this.locale ? translate(this.locale, key, params) : this.i18n.t(key, params);
  }
  format(iso) {
    return this.loc.numeric.format(utc(iso));
  }
  /** A day in the long format of the locale, for messages. */
  longDate(iso) {
    return this.loc.long.format(utc(iso));
  }
  get pattern() {
    const { order, separator } = this.loc;
    const letters = { day: this.tr("dateFormatDay"), month: this.tr("dateFormatMonth"), year: this.tr("dateFormatYear") };
    return order.map((p) => letters[p]).join(separator);
  }
  get placeholderText() {
    return this.pattern;
  }
  /* ---------- public methods ---------- */
  focus(options) {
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
    if (this.isDisabled || this.readonly || this.expanded)
      return;
    this.focusPending = true;
    this.opened = true;
    this.expanded = true;
  }
  /** Closes the calendar. */
  hidePicker() {
    this.expanded = false;
  }
  /* ---------- lifecycle ---------- */
  get calendar() {
    return this.renderRoot?.querySelector("bk-calendar") ?? null;
  }
  /** Also waits for the calendar, so `await picker.updateComplete` sees its focus and page. */
  async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    await this.calendar?.updateComplete;
    return result;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    const tag = this.loc.locale;
    if (tag !== this.lastLocale) {
      if (this.lastLocale !== void 0)
        this.text = this.displayText() || this.text;
      this.lastLocale = tag;
    }
  }
  updated(changed) {
    super.updated(changed);
    const pop = this.popup;
    if (changed.has("expanded") && pop) {
      if (this.expanded && !pop.matches(":popover-open"))
        this.openPopup(pop);
      else if (!this.expanded && pop.matches(":popover-open"))
        pop.hidePopover();
    }
    const cal = this.calendar;
    if (this.expanded && this.focusPending && cal) {
      this.focusPending = false;
      this.prepareCalendar(cal);
      cal.reset();
      cal.focus({ preventScroll: true });
    }
  }
  get popup() {
    return this.renderRoot?.querySelector("[popover]") ?? null;
  }
  /** Shows the calendar under the box, flipping above (or to the other edge) when there is no room. */
  openPopup(pop) {
    const box = this.renderRoot.querySelector(".box");
    const sheet = popupAsSheet(pop, this.sheet);
    pop.showPopover();
    this.stopAnchor?.();
    this.stopAnchor = sheet ? void 0 : anchorPopover(pop, box, { placement: "bottom-start", offset: popupOffset(pop) });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.stopAnchor?.();
    this.stopAnchor = void 0;
  }
  /* ---------- text input ---------- */
  get filled() {
    return !!this.text;
  }
  get changeable() {
    return super.changeable && !this.readonly;
  }
  emptyValue() {
    this.text = "";
    this.parseText("");
  }
  onInput(e) {
    const text = e.target.value;
    this.text = text;
    this.parseText(text);
  }
  onChange() {
    this.text = this.displayText() || this.text;
    emit(this, "change");
    this.onCommit();
  }
  onInputKeydown(e) {
    if (e.key === "ArrowDown" && e.altKey) {
      e.preventDefault();
      this.showPicker();
      return;
    }
    if (e.key !== "Enter" || e.isComposing || e.defaultPrevented)
      return;
    const form = this.internals.form;
    if (form)
      setTimeout(() => submitImplicitly(form));
  }
  /* ---------- popup ---------- */
  onTriggerPointerdown() {
    this.triggerWasOpen = this.expanded;
  }
  onTriggerClick() {
    const wasOpen = this.triggerWasOpen ?? this.expanded;
    this.triggerWasOpen = null;
    if (wasOpen)
      this.close(false);
    else
      this.showPicker();
  }
  onToggle(e) {
    if (e.newState !== "closed")
      return;
    this.stopAnchor?.();
    this.stopAnchor = void 0;
    if (this.expanded)
      this.expanded = false;
  }
  close(focusInput = true) {
    this.expanded = false;
    if (focusInput)
      this.control?.focus();
  }
  /** A pick changed the value: show it, fire input and change. */
  committed(changed) {
    this.text = this.displayText();
    if (changed) {
      emit(this, "input");
      emit(this, "change");
      this.onCommit();
    }
  }
  onPopupKeydown(e) {
    if (e.key === "Escape") {
      if (e.defaultPrevented)
        return;
      e.preventDefault();
      this.close();
      return;
    }
    if (e.key === "Tab") {
      const items = this.tabStops;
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
    const ariaLabel = this.label ? void 0 : this.forwardedName;
    const invalid = this.showInvalid;
    const choose = this.chooseText;
    const popupId = `${this.key}-calendar`;
    return html`<div class="field-root">
      ${this.renderField(html`<div class=${this.boxClass} part="box">
          ${this.renderStart()}
          ${this.renderPrefix()}
          <input part="input" id="control" type="text" inputmode="numeric" autocomplete="off" enterkeyhint=${ifDefined(this.enterKeyHint || void 0)} .value=${live(this.text)}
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
          @toggle=${this.onToggle} @keydown=${this.onPopupKeydown} @click=${this.onPopupClick}>
        ${this.opened ? this.renderCalendar() : nothing}
      </div>
    </div>`;
  }
}
export {
  DateField,
  RANGE_SEP,
  asciiDigits,
  isRelative,
  monthFormat,
  monthOrder,
  parseDate,
  parseDateRange,
  parseMoment,
  parseMomentRange,
  parseMomentText,
  parseMonth,
  parseRelative,
  parseWeek,
  resolveRelative
};
//# sourceMappingURL=date-field.js.map
