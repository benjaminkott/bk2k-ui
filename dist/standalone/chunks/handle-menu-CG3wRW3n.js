import "./tokens-B-dk20vn.js";
import "./define-Bsyxro1s.js";
import { a, n, u as r } from "./lit-CE6ENMV5.js";
import { t } from "./late-BamYK50P.js";
// dist/internal/handle-menu.js
var i = new t({
	"bk-menu-context": () => import("../bk-menu-context.js"),
	"bk-menu-item": () => import("../bk-menu-item.js"),
	"bk-menu-divider": () => import("../bk-menu-divider.js")
}, "bk-menu-context", "bk-menu-item", "bk-menu-divider");
function e() {
	return i.start();
}
function o(r, t) {
	return e(), a`<bk-menu-context class="handle-menu" label=${r} @select=${(a) => {
		a.stopPropagation(), t.find((n) => n.key === a.detail.value)?.run();
	}}>${t.map((r) => a`${r.divider ? a`<bk-menu-divider></bk-menu-divider>` : n}<bk-menu-item value=${r.key} icon=${r.icon} ?disabled=${r.disabled}>${r.label}</bk-menu-item>`)}</bk-menu-context>`;
}
var s = r`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
  /* The menu loads late: until then its items stay out of view. */
  .handle-menu:not(:defined) { display: none; }
`;
async function c(a, n, r) {
	await e(), await a.updateComplete;
	let t = a.renderRoot.querySelector(".handle-menu");
	if (!t) return;
	await t.updateComplete;
	let i = n.getBoundingClientRect();
	await t.showAt(r?.x ?? i.left, r?.y ?? i.bottom, n);
}
export { c as i, s as n, e as r, o as t };
