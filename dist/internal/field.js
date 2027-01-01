import { html, nothing } from "lit";
function requiredMarker(text) {
  return html`<span class="req"><span aria-hidden="true">*</span><span class="sr-only"> (${text})</span></span>`;
}
function optionalMarker(text) {
  return html`<span class="opt"> (${text})</span>`;
}
function fieldTemplate(o) {
  const hint = html`<div class="hint" part="hint" id="hint" ?hidden=${!o.hint || !!o.error}><slot name="hint">${typeof o.hint === "string" ? o.hint : nothing}</slot></div>`;
  const message = o.error ? html`<div class="error" part="error" id="error">${o.error}</div>${hint}` : hint;
  return html`<div class="field" part="field">
    ${o.label ? html`<div class="label-row"><label class="label" part="label" id="label" for=${o.labelFor}>${o.label}${o.required ? requiredMarker(o.requiredText || "required") : o.optional ? optionalMarker(o.optionalText || "optional") : nothing}</label><slot name="label-end"></slot>${o.labelAction ?? nothing}</div>` : nothing}
    ${o.control}
    ${o.footEnd ? html`<div class="foot">${message}<div class="foot-end">${o.footEnd}</div></div>` : message}
  </div>`;
}
const describedBy = (hint, error) => error ? "error" : hint ? "hint" : void 0;
export {
  describedBy,
  fieldTemplate,
  optionalMarker,
  requiredMarker
};
//# sourceMappingURL=field.js.map
