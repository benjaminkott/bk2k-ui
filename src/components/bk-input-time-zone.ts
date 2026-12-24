import { css, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { BkCombobox, type ComboboxOption } from "./bk-combobox.js";

/** What the filter searches in a zone, besides the label: lower-case text. */
const haystacks = new WeakMap<ComboboxOption, string>();

/** The zones the browser knows, with UTC, sorted. */
function supportedZones(): string[] {
  const list = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.("timeZone") ?? ["UTC"];
  return list.includes("UTC") ? list : [...list, "UTC"].sort();
}

/** The zone of the browser. */
const browserZone = () => new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

/** Reads one part of a formatted date. */
function part(fmt: Intl.DateTimeFormat, date: Date, type: Intl.DateTimeFormatPartTypes) {
  return fmt.formatToParts(date).find((p) => p.type === type)?.value ?? "";
}

/** The options of all zones for a locale and a minute. The fields of a page share them: `Intl` needs about 50 ms for all zones. */
let common: { locale: string; minute: number; options: ComboboxOption[] } | undefined;

function zoneOptions(zones: Iterable<string>, locale: string): ComboboxOption[] {
  const now = new Date();
  return [...zones].sort().flatMap((zone) => {
    try {
      const offset = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: "shortOffset" });
      const long = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: "longGeneric" });
      const clock = new Intl.DateTimeFormat(locale, { timeZone: zone, timeStyle: "short" });
      const utc = part(offset, now, "timeZoneName").replace(/^GMT/, "UTC") || "UTC";
      const longName = part(long, now, "timeZoneName");
      const option: ComboboxOption = { value: zone, label: zone, meta: `${utc} · ${clock.format(now)}` };
      const city = zone.slice(zone.lastIndexOf("/") + 1);
      haystacks.set(option, `${zone} ${city} ${longName} ${utc} ${utc.replace("UTC", "")}`.replace(/_/g, " ").toLowerCase());
      return [option];
    } catch {
      return []; // a name this browser cannot format
    }
  });
}

/**
 * A time zone picker: a combobox with the zones of the browser (`Intl.supportedValuesOf("timeZone")`).
 *
 * ```html
 * <bk-input-time-zone name="tz" label="Time zone" value="Europe/Berlin"></bk-input-time-zone>
 * ```
 *
 * It is a `<bk-combobox>` (same keyboard model, box, clear button and tokens) with a list of zones
 * that the app does not have to ship and that is always current. The value is an IANA name
 * (`Europe/Berlin`) that
 * `Intl.DateTimeFormat` accepts. Without `value` the field starts with the zone of the browser.
 * Each option shows the name. At its end it shows the offset and the current time in that zone
 * (`UTC+1 · 14:05`). The field formats them with `Intl` in the locale of the field (`locale`, else
 * the page language). The filter matches a zone by its
 * name, by its city (`new york` matches `America/New_York`), by the long zone name of the locale
 * (`central european`) and by its offset (`+5:30`, `utc+1`). The times refresh when the list opens.
 *
 * The field sets `options` and `search` of the combobox. The other combobox properties work as on `<bk-combobox>`.
 *
 * @cssprop --bk-input-time-zone-offset-color - Colour of the offset and the time at the end of an option (default --bk-text-muted).
 * @cssprop --bk-combobox-* - The combobox tokens apply (box, popup, match mark).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @tag bk-input-time-zone
 * @keyboard ↓, ↑ - Open the list and move down or up.
 * @keyboard Alt + ↓, Alt + ↑ - Open the list without a move, or close it.
 * @keyboard PageUp, PageDown - Jump in the list.
 * @keyboard Enter - Choose the active time zone.
 * @keyboard Escape - Close the list, then clear the text.
 * @a11y A `<bk-combobox>` (WAI-ARIA APG combobox with list autocomplete). Each option announces the zone and its offset from UTC.
 */
export class BkInputTimeZone extends BkCombobox {
  static properties = {
    ...BkCombobox.properties,
    locale: {},
  };

  /** Language for the offsets, the times and the long names (default: the page language). */
  declare locale: string;

  private built = "";

  constructor() {
    super();
    this.locale = "";
    this.value = browserZone();
    this.filter = (o, q) => {
      const hay = haystacks.get(o) ?? "";
      return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w.replace(/_/g, " ")));
    };
  }

  static styles = [...BkCombobox.styles, css`
    [role="option"] .meta { color: var(--bk-input-time-zone-offset-color, var(--bk-listbox-option-meta-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
  `];

  /** The options for the locale and the current minute. */
  private buildOptions(locale: string, minute: number): ComboboxOption[] {
    if (common?.locale !== locale || common.minute !== minute) common = { locale, minute, options: zoneOptions(supportedZones(), locale) };
    const own = this.value;
    if (!own || common.options.some((o) => o.value === own)) return common.options;
    return [...common.options, ...zoneOptions([own], locale)].sort((a, b) => (a.value < b.value ? -1 : 1));
  }

  protected willUpdate(changed: PropertyValues) {
    const minute = Math.floor(Date.now() / 60000);
    const key = `${this.locale || this.i18n.locale}|${minute}`;
    if (this.options.length === 0 || (this.built !== key && (changed.has("locale") || changed.has("expanded")))) {
      this.options = this.buildOptions(this.locale || this.i18n.locale, minute);
      this.built = key;
    }
    super.willUpdate(changed);
  }
}

define("bk-input-time-zone", BkInputTimeZone);

declare global {
  interface HTMLElementTagNameMap { "bk-input-time-zone": BkInputTimeZone; }
}
