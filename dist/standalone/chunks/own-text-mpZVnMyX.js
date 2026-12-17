// dist/internal/own-text.js
function e(e, t = "") {
	return Array.from(e.childNodes).filter((e) => e.nodeType === Node.TEXT_NODE || e.nodeType === Node.ELEMENT_NODE && !e.hasAttribute("slot")).map((e) => e.textContent ?? "").join(t);
}
export { e as t };
