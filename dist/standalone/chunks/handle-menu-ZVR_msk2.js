import { a as e, n as t, u as n } from "./lit-D8x-qXgH.js";
// dist/internal/late.js
var r = class {
	load;
	loaded = !1;
	promise;
	constructor(e) {
		this.load = e;
	}
	start() {
		if (!this.loaded) return this.promise ??= this.load().then(() => {
			this.loaded = !0;
		}, (e) => {
			this.loaded = !0, console.error(e);
		}), this.promise;
	}
};
function i(...e) {
	let t = e.filter((e) => !!e);
	return t.length ? Promise.all(t) : void 0;
}
// dist/internal/handle-menu.js
var a = new r(() => Promise.all([
	import("../bk-menu-context.js"),
	import("../bk-menu-item.js"),
	import("../bk-menu-divider.js")
]));
function o() {
	return a.start();
}
function s(n, r) {
	return o(), e`<bk-menu-context class="handle-menu" label=${n} @select=${(e) => {
		e.stopPropagation(), r.find((t) => t.key === e.detail.value)?.run();
	}}>${r.map((n) => e`${n.divider ? e`<bk-menu-divider></bk-menu-divider>` : t}<bk-menu-item value=${n.key} ?disabled=${n.disabled}>${n.label}</bk-menu-item>`)}</bk-menu-context>`;
}
var c = n`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
  /* The menu loads late: until then its items stay out of view. */
  .handle-menu:not(:defined) { display: none; }
`;
async function l(e, t, n) {
	await o(), await e.updateComplete;
	let r = e.renderRoot.querySelector(".handle-menu");
	if (!r) return;
	await r.updateComplete;
	let i = t.getBoundingClientRect();
	await r.showAt(n?.x ?? i.left, n?.y ?? i.bottom, t);
}
export { r as a, l as i, c as n, i as o, o as r, s as t };
