import type { LocalizeController } from "../i18n.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/internal/counter.js";
import "#bk/i18n/parts/de/internal/counter.js";
import "#bk/i18n/parts/load/internal/counter.js";
// end of texts

/** The share of `maxlength` from which a character counter warns. */
export const COUNTER_WARN = 0.9;

/** `0` far from the limit, `1` from 90 % of `maxlength`, `2` at the limit or over it. */
export type CounterLevel = 0 | 1 | 2;

/** The level of a character counter. Without a valid `max` the level is always `0`. */
export function counterLevel(count: number, max: number | undefined): CounterLevel {
  if (max === undefined || !(max >= 0)) return 0;
  if (count >= max) return 2;
  return count >= Math.ceil(max * COUNTER_WARN) ? 1 : 0;
}

/**
 * The state of a character counter: the texts and the level. `update()` runs in `willUpdate()`. It
 * sets `live`, the polite announcement, once when the level rises (90 % of `maxlength`, then the
 * limit), and clears it when the level falls. With `announce` false (the first render) it stays silent. The count itself is in the description of the field.
 */
export class CounterState {
  level: CounterLevel = 0;
  /** The text of the live region: "N characters left" when the level just rose, else "". */
  live = "";
  /** The visible counter text: `12 / 80`, or only the count. */
  visible = "";
  /** The description of the field: "12 of 80 characters". */
  label = "";

  update(i18n: LocalizeController, count: number, max: number | undefined, announce = true) {
    const valid = max !== undefined && max >= 0 ? max : undefined;
    const fmt = new Intl.NumberFormat(i18n.locale);
    const c = fmt.format(count);
    const m = valid === undefined ? "" : fmt.format(valid);
    const level = counterLevel(count, valid);
    this.visible = valid === undefined ? c : i18n.t("characterCount", { count: c, max: m });
    this.label = i18n.t("characterCountLabel", { count: c, max: m });
    if (level > this.level && announce) {
      const left = Math.max(0, valid! - count);
      this.live = i18n.t("charactersLeft", { count: left, left: fmt.format(left) });
    } else if (level < this.level || !announce) this.live = "";
    this.level = level;
  }
}
