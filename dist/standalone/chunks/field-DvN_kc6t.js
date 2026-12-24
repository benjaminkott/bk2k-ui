import { a, n } from "./lit-CE6ENMV5.js";
// dist/internal/field.js
function t(n) {
	return a`<span class="req"><span aria-hidden="true">*</span><span class="sr-only"> (${n})</span></span>`;
}
function r(r) {
	let i = a`<div class="hint" part="hint" id="hint" ?hidden=${!r.hint || !!r.error}><slot name="hint">${typeof r.hint == "string" ? r.hint : n}</slot></div>`, e = r.error ? a`<div class="error" part="error" id="error">${r.error}</div>${i}` : i;
	return a`<div class="field" part="field">
    ${r.label ? a`<div class="label-row"><label class="label" part="label" id="label" for=${r.labelFor}>${r.label}${r.required ? t(r.requiredText || "required") : r.optional ? function(n) {
		return a`<span class="opt"> (${n})</span>`;
	}(r.optionalText || "optional") : n}</label><slot name="label-end"></slot></div>` : n}
    ${r.control}
    ${r.footEnd ? a`<div class="foot">${e}<div class="foot-end">${r.footEnd}</div></div>` : e}
  </div>`;
}
var i = (a, n) => n ? "error" : a ? "hint" : void 0;
export { r as n, t as r, i as t };
