import "./tokens-D0Kf98Cj.js";
import "./lit-D8x-qXgH.js";
import { n as e, r as t } from "./define-CBhrubD1.js";
// dist/internal/late.js
var n = class {
	parts;
	loaded = !1;
	promise;
	tags;
	constructor(t, ...n) {
		this.parts = t, this.tags = n;
		for (let r of n) t[r] && e.add(r);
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
		let n = this.parts[e];
		if (n) return n();
		t.has(e) || (t.add(e), console.warn(`@bk2k/ui: a feature needs <${e}>, but no code defines it. Add: import "@bk2k/ui/${e}.js";`));
	}
};
function r(...e) {
	let t = e.filter((e) => !!e);
	return t.length ? Promise.all(t) : void 0;
}
export { r as n, n as t };
