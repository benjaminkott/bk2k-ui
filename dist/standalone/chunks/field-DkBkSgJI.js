import { a as e, n as t } from "./lit-D8x-qXgH.js";
// dist/internal/field.js
function n(t) {
	return e`<span class="req"><span aria-hidden="true">*</span><span class="sr-only"> (${t})</span></span>`;
}
function r(t) {
	return e`<span class="opt"> (${t})</span>`;
}
function i(i) {
	let a = e`<div class="hint" part="hint" id="hint" ?hidden=${!i.hint || !!i.error}><slot name="hint">${typeof i.hint == "string" ? i.hint : t}</slot></div>`, o = i.error ? e`<div class="error" part="error" id="error">${i.error}</div>${a}` : a;
	return e`<div class="field" part="field">
    ${i.label ? e`<div class="label-row"><label class="label" part="label" id="label" for=${i.labelFor}>${i.label}${i.required ? n(i.requiredText || "required") : i.optional ? r(i.optionalText || "optional") : t}</label><slot name="label-end"></slot></div>` : t}
    ${i.control}
    ${i.footEnd ? e`<div class="foot">${o}<div class="foot-end">${i.footEnd}</div></div>` : o}
  </div>`;
}
var a = (e, t) => t ? "error" : e ? "hint" : void 0;
export { i as n, n as r, a as t };
