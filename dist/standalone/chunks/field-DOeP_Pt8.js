import { s as e, u as t } from "./define-D5nfJz_H.js";
// dist/internal/field.js
function n(e) {
	return t`<span class="req"><span aria-hidden="true">*</span><span class="sr-only"> (${e})</span></span>`;
}
function r(e) {
	return t`<span class="opt"> (${e})</span>`;
}
function i(i) {
	let a = i.error ? t`<div class="error" part="error" id="error">${i.error}</div>` : i.hint ? t`<div class="hint" part="hint" id="hint">${i.hint}</div>` : e;
	return t`<div class="field" part="field">
    ${i.label ? t`<div class="label-row"><label class="label" part="label" id="label" for=${i.labelFor}>${i.label}${i.required ? n(i.requiredText || "required") : i.optional ? r(i.optionalText || "optional") : e}</label><slot name="label-end"></slot></div>` : e}
    ${i.control}
    ${i.footEnd ? t`<div class="foot">${a}<div class="foot-end">${i.footEnd}</div></div>` : a}
  </div>`;
}
var a = (e, t) => t ? "error" : e ? "hint" : void 0;
export { i as n, n as r, a as t };
