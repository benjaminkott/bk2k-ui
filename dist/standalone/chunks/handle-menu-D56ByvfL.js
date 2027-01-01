import "./look-DOEVNJBy.js";
import "./state-C5jUTwtS.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./common-B4VP6NqQ.js";
import { ct as e, it as t, tt as n } from "./base-DaKMC_vQ.js";
import { u as r } from "./parts-BT-EPJbj.js";
// dist/internal/handle-menu.js
var i = new r({
	"bk-menu-context": () => import("../bk-menu-context.js"),
	"bk-menu-item": () => import("../bk-menu-item.js"),
	"bk-menu-divider": () => import("../bk-menu-divider.js")
}, "bk-menu-context", "bk-menu-item", "bk-menu-divider");
function a() {
	return i.start();
}
function o(e, r) {
	return a(), t`<bk-menu-context class="handle-menu" label=${e} @select=${(e) => {
		e.stopPropagation(), r.find((t) => t.key === e.detail.value)?.run();
	}}>${r.map((e) => t`${e.divider ? t`<bk-menu-divider></bk-menu-divider>` : n}<bk-menu-item value=${e.key} icon=${e.icon} ?disabled=${e.disabled}>${e.label}</bk-menu-item>`)}</bk-menu-context>`;
}
var s = e`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
  /* The menu loads late: until then its items stay out of view. */
  .handle-menu:not(:defined) { display: none; }
`;
async function c(e, t, n) {
	await a(), await new Promise((e) => setTimeout(e)), await e.updateComplete;
	let r = e.renderRoot.querySelector(".handle-menu");
	if (!r) return;
	await r.updateComplete;
	let i = t.getBoundingClientRect();
	await r.showAt(n?.x ?? i.left, n?.y ?? i.bottom, t);
}
export { c as i, s as n, a as r, o as t };
