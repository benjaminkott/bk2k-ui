import { nothing, type TemplateResult } from "lit";
/**
 * The required marker: a visible asterisk for sighted users plus visually hidden text (i18n
 * `required`) so screen readers announce it as part of the label. Needs `srOnly` (included in
 * `fieldStyles`) and styles `.req`.
 */
export declare function requiredMarker(text: string): TemplateResult<1>;
/** The marker of a field that may stay empty: the word in brackets after the label (i18n `optional`), quiet. */
export declare function optionalMarker(text: string): TemplateResult<1>;
/**
 * Wraps a control in label, hint and error. The ids let the control point aria-describedby at the
 * hint/error; `labelFor` ties the `<label>` to the inner native control. `requiredText` is the
 * announced text of the required marker (FormControl's `requiredText`). `optional` marks a field that may stay empty
 * (`optionalText`, FormControl's); a required field never shows it.
 *
 * The hint element wraps the `hint` slot, and the `hint` text is the fallback of the slot. The control points
 * aria-describedby at the wrapper, so the description includes slotted content from the light DOM. Pass
 * FormControl's `fieldHint(this.hint)` as `hint`: true while the slot has content. The wrapper stays in the
 * tree to track the slot; it is hidden while there is no hint or an error shows.
 */
export declare function fieldTemplate(o: {
    label?: string;
    hint?: string | boolean;
    error?: string;
    required?: boolean;
    requiredText?: string;
    optional?: boolean;
    optionalText?: string;
    labelFor: string;
    control: TemplateResult;
    /** A control at the end of the row of the label, after the `label-end` slot. */
    labelAction?: TemplateResult | typeof nothing;
    /** Content at the end of the row below the box, for example a character counter (class="foot-end"). */
    footEnd?: TemplateResult;
}): TemplateResult<1>;
/** aria-describedby value matching fieldTemplate's ids. `hint` is FormControl's `fieldHint(this.hint)`. */
export declare const describedBy: (hint?: string | boolean, error?: string) => "error" | "hint" | undefined;
//# sourceMappingURL=field.d.ts.map