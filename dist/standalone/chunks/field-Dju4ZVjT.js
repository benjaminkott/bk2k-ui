import { a as e, n as t } from "./lit-DhzMfPbw.js";
// dist/internal/field.js
function n(t) {
	return e`<span class="req"><span aria-hidden="true">*</span><span class="sr-only"> (${t})</span></span>`;
}
function r(r) {
	let i = e`<div class="hint" part="hint" id="hint" ?hidden=${!r.hint || !!r.error}><slot name="hint">${typeof r.hint == "string" ? r.hint : t}</slot></div>`, a = r.error ? e`<div class="error" part="error" id="error">${r.error}</div>${i}` : i;
	return e`<div class="field" part="field">
    ${r.label ? e`<div class="label-row"><label class="label" part="label" id="label" for=${r.labelFor}>${r.label}${r.required ? n(r.requiredText || "required") : r.optional ? function(t) {
		return e`<span class="opt"> (${t})</span>`;
	}(r.optionalText || "optional") : t}</label><slot name="label-end"></slot></div>` : t}
    ${r.control}
    ${r.footEnd ? e`<div class="foot">${a}<div class="foot-end">${r.footEnd}</div></div>` : a}
  </div>`;
}
var i = (e, t) => t ? "error" : e ? "hint" : void 0;
export { r as n, n as r, i as t };
