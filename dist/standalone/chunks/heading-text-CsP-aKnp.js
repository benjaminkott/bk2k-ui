import "./lit-CE6ENMV5.js";
import "./tokens-B-dk20vn.js";
import { o as e } from "./define-DhPnT8na.js";
// dist/internal/heading-text.js
function t(t) {
	let n = e(t);
	if (n) {
		let e = Array.from(n.children).filter((e) => e.getAttribute("slot") === "heading").map((e) => e.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
		if (e) return e;
	}
	return t.heading;
}
export { t };
