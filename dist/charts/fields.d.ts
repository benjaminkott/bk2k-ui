import { type ChartRow } from "./frame.js";
/** A field of the row that the tooltip lists without drawing it: `key` is the row field. */
export interface ChartField {
    key: string;
    /** Name in the tooltip, the table and the accessible name (default: the key). */
    label?: string;
    /** Intl.NumberFormat options of this field (default: the plain number format of the locale). */
    format?: Intl.NumberFormatOptions;
}
/** The attribute lists the keys, separated by spaces. The property takes keys and `ChartField` objects. */
export declare const tooltipFieldsConverter: {
    fromAttribute(value: string | null): ChartField[];
};
/** The fields in effect: keys become `{ key }`, and entries without a key are dropped. */
export declare function resolveFields(fields: readonly (string | ChartField)[] | undefined): ChartField[];
/** The name of a field. */
export declare const fieldLabel: (f: ChartField) => string;
/** The value of a field in a row as text: numbers with Intl in `locale`, dates as dates, a missing value as a dash. */
export declare function fieldValue(locale: string, row: ChartRow | undefined, f: ChartField): string;
//# sourceMappingURL=fields.d.ts.map