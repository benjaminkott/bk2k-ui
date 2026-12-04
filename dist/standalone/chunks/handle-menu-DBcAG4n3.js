import { a as e, l as t, n } from "./lit-CWIsG8Ds.js";
import "../bk-menu-context.js";
import "../bk-menu-item.js";
import "../bk-menu-divider.js";
// dist/internal/handle-menu.js
function r(t, r) {
	return e`<bk-menu-context class="handle-menu" label=${t} @select=${(e) => {
		e.stopPropagation(), r.find((t) => t.key === e.detail.value)?.run();
	}}>${r.map((t) => e`${t.divider ? e`<bk-menu-divider></bk-menu-divider>` : n}<bk-menu-item value=${t.key} ?disabled=${t.disabled}>${t.label}</bk-menu-item>`)}</bk-menu-context>`;
}
var i = t`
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
