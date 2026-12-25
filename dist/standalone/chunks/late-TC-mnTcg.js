import "./tokens-yUStV4Ic.js";
import "./lit-CE6ENMV5.js";
import { n, r } from "./define-bCbYtSG7.js";
// dist/internal/late.js
var e = class {
	parts;
	loaded = !1;
	promise;
	tags;
	constructor(r, ...e) {
		this.parts = r, this.tags = e;
		for (let t of e) r[t] && n.add(t);
	}
	start() {
		if (!this.loaded) return this.promise ??= Promise.all(this.tags.map((n) => this.load(n))).then(() => {
			this.loaded = !0;
		}, (n) => {
			this.loaded = !0, console.error(n);
		}), this.promise;
	}
	load(n) {
		if (customElements.get(n)) return;
		let e = this.parts[n];
		if (e) return e();
		r.has(n) || (r.add(n), console.warn(`@bk2k/ui: a feature needs <${n}>, but no code defines it. Add: import "@bk2k/ui/${n}.js";`));
	}
};
function t(...n) {
	let r = n.filter((n) => !!n);
	return r.length ? Promise.all(r) : void 0;
}
export { t as n, e as t };
