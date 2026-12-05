import { a as e, n as t, u as n } from "./lit-D8x-qXgH.js";
// dist/internal/late.js
var r = /* @__PURE__ */ new Set(), i = class {
	parts;
	loaded = !1;
	promise;
	tags;
	constructor(e, ...t) {
		this.parts = e, this.tags = t;
	}
	start() {
		if (!this.loaded) return this.promise ??= Promise.all(this.tags.map((e) => this.load(e))).then(() => {
			this.loaded = !0;
		}, (e) => {
			this.loaded = !0, console.error(e);
		}), this.promise;
	}
	load(e) {
		if (customElements.get(e)) return;
		let t = this.parts[e];
		if (t) return t();
		r.has(e) || (r.add(e), console.warn(`@bk2k/ui: a feature needs <${e}>, but no code defines it. Add: import "@bk2k/ui/${e}.js";`));
	}
};
function a(...e) {
	let t = e.filter((e) => !!e);
	return t.length ? Promise.all(t) : void 0;
}
// dist/internal/handle-menu.js
var o = new i({
	"bk-menu-context": () => import("../bk-menu-context.js"),
	"bk-menu-item": () => import("../bk-menu-item.js"),
	"bk-menu-divider": () => import("../bk-menu-divider.js")
}, "bk-menu-context", "bk-menu-item", "bk-menu-divider");
function s() {
	return o.start();
}
function c(n, r) {
	return s(), e`<bk-menu-context class="handle-menu" label=${n} @select=${(e) => {
		e.stopPropagation(), r.find((t) => t.key === e.detail.value)?.run();
	}}>${r.map((n) => e`${n.divider ? e`<bk-menu-divider></bk-menu-divider>` : t}<bk-menu-item value=${n.key} ?disabled=${n.disabled}>${n.label}</bk-menu-item>`)}</bk-menu-context>`;
}
var l = n`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
  /* The menu loads late: until then its items stay out of view. */
  .handle-menu:not(:defined) { display: none; }
`;
async function u(e, t, n) {
	await s(), await e.updateComplete;
	let r = e.renderRoot.querySelector(".handle-menu");
	if (!r) return;
	await r.updateComplete;
	let i = t.getBoundingClientRect();
	await r.showAt(n?.x ?? i.left, n?.y ?? i.bottom, t);
}
export { i as a, u as i, l as n, a as o, s as r, c as t };
