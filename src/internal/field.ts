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
 *
 * The hint element wraps the `hint` slot, and the `hint` text is the fallback of the slot. The control points
 * aria-describedby at the wrapper, so the description includes slotted content from the light DOM. Pass
 * FormControl's `fieldHint(this.hint)` as `hint`: true while the slot has content. The wrapper stays in the
 * tree to track the slot; it is hidden while there is no hint or an error shows.
 */
export function fieldTemplate(o: {
  label?: string; hint?: string | boolean; error?: string; required?: boolean; requiredText?: string; optional?: boolean; optionalText?: string; labelFor: string; control: TemplateResult;
  /** A control at the end of the row of the label, after the `label-end` slot. */
  labelAction?: TemplateResult | typeof nothing;
  /** Content at the end of the row below the box, for example a character counter (class="foot-end"). */
  footEnd?: TemplateResult;
}) {
  const hint = html`<div class="hint" part="hint" id="hint" ?hidden=${!o.hint || !!o.error}><slot name="hint">${typeof o.hint === "string" ? o.hint : nothing}</slot></div>`;
  const message = o.error ? html`<div class="error" part="error" id="error">${o.error}</div>${hint}` : hint;
  return html`<div class="field" part="field">
    ${o.label ? html`<div class="label-row"><label class="label" part="label" id="label" for=${o.labelFor}>${o.label}${o.required ? requiredMarker(o.requiredText || "required") : o.optional ? optionalMarker(o.optionalText || "optional") : nothing}</label><slot name="label-end"></slot>${o.labelAction ?? nothing}</div>` : nothing}
    ${o.control}
    ${o.footEnd ? html`<div class="foot">${message}<div class="foot-end">${o.footEnd}</div></div>` : message}
  </div>`;
}

/** aria-describedby value matching fieldTemplate's ids. `hint` is FormControl's `fieldHint(this.hint)`. */
export const describedBy = (hint?: string | boolean, error?: string) => (error ? "error" : hint ? "hint" : undefined);
