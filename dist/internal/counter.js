import "#bk/i18n/parts/en/internal/counter.js";
import "#bk/i18n/parts/de/internal/counter.js";
import "#bk/i18n/parts/load/internal/counter.js";
const COUNTER_WARN = 0.9;
function counterLevel(count, max) {
  if (max === void 0 || !(max >= 0))
    return 0;
  if (count >= max)
    return 2;
  return count >= Math.ceil(max * COUNTER_WARN) ? 1 : 0;
}
class CounterState {
  level = 0;
  /** The text of the live region: "N characters left" when the level just rose, else "". */
  live = "";
  /** The visible counter text: `12 / 80`, or only the count. */
  visible = "";
  /** The description of the field: "12 of 80 characters". */
  label = "";
  update(i18n, count, max, announce = true) {
    const valid = max !== void 0 && max >= 0 ? max : void 0;
    const fmt = new Intl.NumberFormat(i18n.locale);
    const c = fmt.format(count);
    const m = valid === void 0 ? "" : fmt.format(valid);
    const level = counterLevel(count, valid);
    this.visible = valid === void 0 ? c : i18n.t("characterCount", { count: c, max: m });
    this.label = i18n.t("characterCountLabel", { count: c, max: m });
    if (level > this.level && announce) {
      const left = Math.max(0, valid - count);
      this.live = i18n.t("charactersLeft", { count: left, left: fmt.format(left) });
    } else if (level < this.level || !announce)
      this.live = "";
    this.level = level;
  }
}
export {
  COUNTER_WARN,
  CounterState,
  counterLevel
};
//# sourceMappingURL=counter.js.map
