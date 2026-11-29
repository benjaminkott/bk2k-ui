import { p as e, s as t, u as n } from "./define-DLAUWXzs.js";
import "../bk-menu-context.js";
import "../bk-menu-item.js";
import "../bk-menu-divider.js";
// dist/internal/handle-menu.js
function r(e, r) {
	return n`<bk-menu-context class="handle-menu" label=${e} @select=${(e) => {
		e.stopPropagation(), r.find((t) => t.key === e.detail.value)?.run();
	}}>${r.map((e) => n`${e.divider ? n`<bk-menu-divider></bk-menu-divider>` : t}<bk-menu-item value=${e.key} ?disabled=${e.disabled}>${e.label}</bk-menu-item>`)}</bk-menu-context>`;
}
var i = e`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
`;
async function a(e, t, n) {
	await e.updateComplete;
	let r = e.renderRoot.querySelector(".handle-menu");
	if (!r) return;
	await r.updateComplete;
	let i = t.getBoundingClientRect();
	await r.showAt(n?.x ?? i.left, n?.y ?? i.bottom, t);
}
export { i as n, a as r, r as t };
