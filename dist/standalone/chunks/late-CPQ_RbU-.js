import "./lit-D8x-qXgH.js";
import { n as e } from "./define-6OfuRn5c.js";
// dist/internal/late.js
var t = class {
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
	load(t) {
		if (customElements.get(t)) return;
		let n = this.parts[t];
		if (n) return n();
		e.has(t) || (e.add(t), console.warn(`@bk2k/ui: a feature needs <${t}>, but no code defines it. Add: import "@bk2k/ui/${t}.js";`));
	}
};
function n(...e) {
	let t = e.filter((e) => !!e);
	return t.length ? Promise.all(t) : void 0;
}
export { n, t };
