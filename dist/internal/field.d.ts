import { type TemplateResult } from "lit";
/**
 * The required marker: a visible asterisk for sighted users plus visually hidden text (i18n
 * `required`) so screen readers announce it as part of the label. Needs `srOnly` (included in
 * `fieldStyles`) and styles `.req`.
 */
export declare function requiredMarker(text: string): TemplateResult<1>;
/**
 * Wraps a control in label, hint and error. The ids let the control point aria-describedby at the
 * hint/error; `labelFor` ties the `<label>` to the inner native control. `requiredText` is the
 * announced text of the required marker (FormControl's `requiredText`).
 */
export declare function fieldTemplate(o: {
    label?: string;
    hint?: string;
    error?: string;
    required?: boolean;
    requiredText?: string;
    labelFor: string;
    control: TemplateResult;
    /** Content at the end of the row below the box, e.g. a character counter (class="foot-end"). */
    footEnd?: TemplateResult;
}): TemplateResult<1>;
/** aria-describedby value matching fieldTemplate's ids. */
export declare const describedBy: (hint?: string, error?: string) => "error" | "hint" | undefined;
//# sourceMappingURL=field.d.ts.map