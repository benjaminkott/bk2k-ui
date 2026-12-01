import { html, nothing, type TemplateResult } from "lit";

/**
 * The required marker: a visible asterisk for sighted users plus visually hidden text (i18n
 * `required`) so screen readers announce it as part of the label. Needs `srOnly` (included in
 * `fieldStyles`) and styles `.req`.
 */
export function requiredMarker(text: string) {
  return html`<span class="req"><span aria-hidden="true">*</span><span class="sr-only"> (${text})</span></span>`;
}

/** The marker of a field that may stay empty: the word in brackets after the label (i18n `optional`), quiet. */
export function optionalMarker(text: string) {
  return html`<span class="opt"> (${text})</span>`;
}

/**
 * Wraps a control in label, hint and error. The ids let the control point aria-describedby at the
 * hint/error; `labelFor` ties the `<label>` to the inner native control. `requiredText` is the
 * announced text of the required marker (FormControl's `requiredText`). `optional` marks a field that may stay empty
 * (`optionalText`, FormControl's); a required field never shows it.
 */
export function fieldTemplate(o: {
  label?: string; hint?: string; error?: string; required?: boolean; requiredText?: string; optional?: boolean; optionalText?: string; labelFor: string; control: TemplateResult;
  /** Content at the end of the row below the box, for example a character counter (class="foot-end"). */
  footEnd?: TemplateResult;
}) {
  const message = o.error ? html`<div class="error" part="error" id="error">${o.error}</div>`
    : o.hint ? html`<div class="hint" part="hint" id="hint">${o.hint}</div>` : nothing;
  return html`<div class="field" part="field">
    ${o.label ? html`<div class="label-row"><label class="label" part="label" id="label" for=${o.labelFor}>${o.label}${o.required ? requiredMarker(o.requiredText || "required") : o.optional ? optionalMarker(o.optionalText || "optional") : nothing}</label><slot name="label-end"></slot></div>` : nothing}
    ${o.control}
    ${o.footEnd ? html`<div class="foot">${message}<div class="foot-end">${o.footEnd}</div></div>` : message}
  </div>`;
}

/** aria-describedby value matching fieldTemplate's ids. */
export const describedBy = (hint?: string, error?: string) => (error ? "error" : hint ? "hint" : undefined);
