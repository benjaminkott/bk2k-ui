import { type LitElement, type TemplateResult } from "lit";
import "../components/bk-swatch.js";
/** A swatch: a CSS colour, or a colour with a name (the accessible name of its button). */
export type ColorSwatch = string | {
    color: string;
    label?: string;
};
/** One button of the row. An empty `color` stands for no colour and shows an empty swatch. */
export interface SwatchItem {
    color: string;
    label: string;
}
export interface SwatchRow {
    /** The element that renders the row: the focus follows the choice after its update. */
    host: LitElement;
    items: SwatchItem[];
    /** Index of the chosen item, or -1. */
    checked: number;
    disabled: boolean;
    /** Name of the group, or the id of the element that names it (`labelledby`). */
    label?: string;
    labelledby?: string;
    describedby?: string;
    required?: boolean;
    invalid?: boolean;
    shape?: "square" | "circle";
    pick: (index: number) => void;
}
/**
 * Styles of the row. `prefix` is the start of the component's tokens: `<prefix>-gap` is the space between the
 * swatches, `<prefix>-radius` the corner radius of a button. `--_bk-swatch-row-size` is the size of a button
 * (default --bk-target-min).
 */
export declare const swatchRowStyles: (prefix: string) => import("lit").CSSResult;
/** The radio group. One button is in the tab order: the chosen one, else the first. */
export declare function swatchRow(o: SwatchRow): TemplateResult;
//# sourceMappingURL=swatches.d.ts.map