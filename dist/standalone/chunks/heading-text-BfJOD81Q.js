import "./lit-DhzMfPbw.js";
import "./tokens-B_UORkn_.js";
import { i as e } from "./define-DqLHte68.js";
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
