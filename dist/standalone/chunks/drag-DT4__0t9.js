// dist/internal/drag.js
var e = "input, textarea, select, [contenteditable]:not([contenteditable='false'])", t = `a[href], button, summary, label, ${e}, [role=button], [role=link], [role=menuitem], [role=checkbox], [role=switch], [role=tab], [role=slider], [role=textbox]`;
function n(e) {
	e.preventDefault();
}
function r(e) {
	e.preventDefault(), e.stopPropagation(), window.removeEventListener("click", r, !0);
}
function i() {
	window.addEventListener("click", r, !0), setTimeout(() => window.removeEventListener("click", r, !0), 0);
}
export { i, t as n, n as r, e as t };
