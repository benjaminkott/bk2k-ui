import "./tokens-D0Kf98Cj.js";
import "./define-CBhrubD1.js";
import { a as e, n as t, u as n } from "./lit-D8x-qXgH.js";
import { t as r } from "./late-hs83bZBu.js";
// dist/internal/handle-menu.js
var i = new r({
	"bk-menu-context": () => import("../bk-menu-context.js"),
	"bk-menu-item": () => import("../bk-menu-item.js"),
	"bk-menu-divider": () => import("../bk-menu-divider.js")
}, "bk-menu-context", "bk-menu-item", "bk-menu-divider");
function a() {
	return i.start();
}
function o(n, r) {
	return a(), e`<bk-menu-context class="handle-menu" label=${n} @select=${(e) => {
		e.stopPropagation(), r.find((t) => t.key === e.detail.value)?.run();
	}}>${r.map((n) => e`${n.divider ? e`<bk-menu-divider></bk-menu-divider>` : t}<bk-menu-item value=${n.key} ?disabled=${n.disabled}>${n.label}</bk-menu-item>`)}</bk-menu-context>`;
}
var s = n`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
  /* The menu loads late: until then its items stay out of view. */
  .handle-menu:not(:defined) { display: none; }
`;
async function c(e, t, n) {
	await a(), await e.updateComplete;
	let r = e.renderRoot.querySelector(".handle-menu");
	if (!r) return;
	await r.updateComplete;
	let i = t.getBoundingClientRect();
	await r.showAt(n?.x ?? i.left, n?.y ?? i.bottom, t);
}
export { c as i, s as n, a as r, o as t };
