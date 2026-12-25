import { formatTime, formatValue } from "./format.js";
import { num } from "./frame.js";
const tooltipFieldsConverter = {
  fromAttribute(value) {
    return (value ?? "").split(/\s+/).filter(Boolean).map((key) => ({ key }));
  }
};
function resolveFields(fields) {
  return (fields ?? []).map((f) => typeof f === "string" ? { key: f } : f).filter((f) => f && f.key);
}
const fieldLabel = (f) => f.label || f.key;
function fieldValue(locale, row, f) {
  const v = row?.[f.key];
  if (v instanceof Date)
    return formatTime(locale, v.getTime());
  const n = num(v);
  if (n !== null)
    return formatValue(locale, n, f.format);
  return v === void 0 || v === null || v === "" ? "\u2013" : String(v);
}
export {
  fieldLabel,
  fieldValue,
  resolveFields,
  tooltipFieldsConverter
};
//# sourceMappingURL=fields.js.map
