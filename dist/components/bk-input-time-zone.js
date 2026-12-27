import { css } from "lit";
import { define } from "../internal/define.js";
import { BkCombobox } from "./bk-combobox.js";
const haystacks = /* @__PURE__ */ new WeakMap();
function supportedZones() {
  const list = Intl.supportedValuesOf?.("timeZone") ?? ["UTC"];
  return list.includes("UTC") ? list : [...list, "UTC"].sort();
}
const browserZone = () => new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
function part(fmt, date, type) {
  return fmt.formatToParts(date).find((p) => p.type === type)?.value ?? "";
}
let common;
function zoneOptions(zones, locale) {
  const now = /* @__PURE__ */ new Date();
  return [...zones].sort().flatMap((zone) => {
    try {
      const offset = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: "shortOffset" });
      const long = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: "longGeneric" });
      const clock = new Intl.DateTimeFormat(locale, { timeZone: zone, timeStyle: "short" });
      const utc = part(offset, now, "timeZoneName").replace(/^GMT/, "UTC") || "UTC";
      const longName = part(long, now, "timeZoneName");
      const option = { value: zone, label: zone, meta: `${utc} \xB7 ${clock.format(now)}` };
      const city = zone.slice(zone.lastIndexOf("/") + 1);
      haystacks.set(option, `${zone} ${city} ${longName} ${utc} ${utc.replace("UTC", "")}`.replace(/_/g, " ").toLowerCase());
      return [option];
    } catch {
      return [];
    }
  });
}
class BkInputTimeZone extends BkCombobox {
  static properties = {
    ...BkCombobox.properties,
    locale: {}
  };
  built = "";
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
  buildOptions(locale, minute) {
    if (common?.locale !== locale || common.minute !== minute)
      common = { locale, minute, options: zoneOptions(supportedZones(), locale) };
    const own = this.value;
    if (!own || common.options.some((o) => o.value === own))
      return common.options;
    return [...common.options, ...zoneOptions([own], locale)].sort((a, b) => a.value < b.value ? -1 : 1);
  }
  willUpdate(changed) {
    const minute = Math.floor(Date.now() / 6e4);
    const key = `${this.locale || this.i18n.locale}|${minute}`;
    if (this.options.length === 0 || this.built !== key && (changed.has("locale") || changed.has("expanded"))) {
      this.options = this.buildOptions(this.locale || this.i18n.locale, minute);
      this.built = key;
    }
    super.willUpdate(changed);
  }
}
define("bk-input-time-zone", BkInputTimeZone);
export {
  BkInputTimeZone
};
//# sourceMappingURL=bk-input-time-zone.js.map
