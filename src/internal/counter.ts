import { css, html } from "lit";
import type { LocalizeController, MessageKey } from "../i18n.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/internal/counter.js";
import "#bk/i18n/parts/de/internal/counter.js";
import "#bk/i18n/parts/load/internal/counter.js";
// end of texts

/** The share of the limit from which a counter warns. */
export const COUNTER_WARN = 0.9;

/** `0` far from the limit, `1` from 90 % of the limit, `2` at the limit or over it. */
export type CounterLevel = 0 | 1 | 2;

/** The level of a counter. Without a valid `max` the level is always `0` (a removed attribute gives `null`). */
export function counterLevel(count: number, max: number | null | undefined): CounterLevel {
  if (max == null || !(max >= 0)) return 0;
  if (count >= max) return 2;
  return count >= Math.ceil(max * COUNTER_WARN) ? 1 : 0;
}

/**
 * The state of the counter of a field: the texts and the level. `update()` runs in `willUpdate()`. It
 * sets `live`, the polite announcement, once when the level rises (90 % of the limit, then the
 * limit), and clears it when the level falls. With `announce` false (the first render) it stays silent.
 * The count itself is in the description of the field. The counter counts characters. A field that counts
 * something else gives the keys of its own texts.
 */
export class CounterState {
  level: CounterLevel = 0;
  /** The text of the live region: "N characters left" when the level just rose, else "". */
  live = "";
  /** The visible counter text: `12 / 80`, or only the count. */
  visible = "";
  /** The description of the field: "12 of 80 characters". */
  label = "";

  constructor(
    private labelKey: MessageKey = "characterCountLabel",
    private leftKey: MessageKey = "charactersLeft",
  ) {}

  update(i18n: LocalizeController, count: number, max: number | null | undefined, announce = true) {
    const valid = max != null && max >= 0 ? max : undefined;
    const fmt = new Intl.NumberFormat(i18n.locale);
    const c = fmt.format(count);
    const m = valid === undefined ? "" : fmt.format(valid);
    const level = counterLevel(count, valid);
    this.visible = valid === undefined ? c : i18n.t("characterCount", { count: c, max: m });
    this.label = i18n.t(this.labelKey, { count: c, max: m });
    if (level > this.level && announce) {
      const left = Math.max(0, valid! - count);
      this.live = i18n.t(this.leftKey, { count: left, left: fmt.format(left) });
    } else if (level < this.level || !announce) this.live = "";
    this.level = level;
  }
}

/** The counter at the end of the row below the box (`footEnd` of fieldTemplate). The control points aria-describedby at `counter`. */
export function counterTemplate(counter: CounterState) {
  return html`<span class=${counter.level === 2 ? "limit" : counter.level === 1 ? "warn" : ""} part="counter" aria-hidden="true">${counter.visible}</span>
    <span class="sr-only" id="counter">${counter.label}</span><span class="sr-only" aria-live="polite">${counter.live}</span>`;
}

/** The colours of the counter: --bk-input-counter-color, -warning-color and -limit-color. */
export const counterStyles = css`
  .foot-end { color: var(--bk-input-counter-color, var(--bk-field-hint-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
  .foot-end .warn { color: var(--bk-input-counter-warning-color, var(--bk-warning-text)); }
  .foot-end .limit { color: var(--bk-input-counter-limit-color, var(--bk-danger-text)); }
`;
