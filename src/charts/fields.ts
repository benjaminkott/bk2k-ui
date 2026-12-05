/**
 * Extra fields of a data row for the tooltip, the data table and the screen-reader text of a mark.
 * The chart does not draw them as series. Shared by the charts that have a `tooltip-fields` attribute.
 */
import { formatTime, formatValue } from "./format.js";
import { num, type ChartRow } from "./frame.js";

/** A field of the row that the tooltip lists without drawing it: `key` is the row field. */
export interface ChartField {
  key: string;
  /** Name in the tooltip, the table and the accessible name (default: the key). */
  label?: string;
  /** Intl.NumberFormat options of this field (default: the plain number format of the locale). */
  format?: Intl.NumberFormatOptions;
}

/** The attribute lists the keys, separated by spaces. The property takes keys and `ChartField` objects. */
export const tooltipFieldsConverter = {
  fromAttribute(value: string | null): ChartField[] {
    return (value ?? "").split(/\s+/).filter(Boolean).map((key) => ({ key }));
  },
};

/** The fields in effect: keys become `{ key }`, and entries without a key are dropped. */
export function resolveFields(fields: readonly (string | ChartField)[] | undefined): ChartField[] {
  return (fields ?? []).map((f) => (typeof f === "string" ? { key: f } : f)).filter((f) => f && f.key);
}

/** The name of a field. */
export const fieldLabel = (f: ChartField) => f.label || f.key;

/** The value of a field in a row as text: numbers with Intl in `locale`, dates as dates, a missing value as a dash. */
export function fieldValue(locale: string, row: ChartRow | undefined, f: ChartField): string {
  const v = row?.[f.key];
  if (v instanceof Date) return formatTime(locale, v.getTime());
  const n = num(v);
  if (n !== null) return formatValue(locale, n, f.format);
  return v === undefined || v === null || v === "" ? "–" : String(v);
}
