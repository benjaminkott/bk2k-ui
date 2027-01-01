import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import { rt as e } from "./base-DaKMC_vQ.js";
import { i, n, r } from "./common-YuB8hGS8.js";
import { _, g, h, m, p } from "./parts-QQiPdDw7.js";
// node_modules/lit-html/directives/repeat.js
var l = (e, i, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let _ = i; _ <= n; _++) r.set(e[_], _);
	return r;
}, u = n(class extends r {
	constructor(e) {
		if (super(e), e.type !== i.CHILD) throw Error("repeat() can only be used in text expressions");
	}
	dt(e, i, n) {
		let r;
		n === void 0 ? n = i : i !== void 0 && (r = i);
		let _ = [], g = [], h = 0;
		for (let i of e) _[h] = r ? r(i, h) : h, g[h] = n(i, h), h++;
		return {
			values: g,
			keys: _
		};
	}
	render(e, i, n) {
		return this.dt(e, i, n).values;
	}
	update(i, [n, r, u]) {
		let d = p(i), { values: f, keys: c } = this.dt(n, r, u);
		if (!Array.isArray(d)) return this.ut = c, f;
		let s = this.ut ??= [], o = [], a, t, v = 0, y = d.length - 1, b = 0, x = f.length - 1;
		for (; v <= y && b <= x;) if (d[v] === null) v++;
		else if (d[y] === null) y--;
		else if (s[v] === c[b]) o[b] = g(d[v], f[b]), v++, b++;
		else if (s[y] === c[x]) o[x] = g(d[y], f[x]), y--, x--;
		else if (s[v] === c[x]) o[x] = g(d[v], f[x]), _(i, o[x + 1], d[v]), v++, x--;
		else if (s[y] === c[b]) o[b] = g(d[y], f[b]), _(i, d[v], d[y]), y--, b++;
		else if (a === void 0 && (a = l(c, b, x), t = l(s, v, y)), a.has(s[v])) {
			if (a.has(s[y])) {
				let e = t.get(c[b]), n = e === void 0 ? null : d[e];
				if (n === null) {
					let e = _(i, d[v]);
					g(e, f[b]), o[b] = e;
				} else o[b] = g(n, f[b]), _(i, d[v], n), d[e] = null;
				b++;
			} else m(d[y]), y--;
		} else m(d[v]), v++;
		for (; b <= x;) {
			let e = _(i, o[x + 1]);
			g(e, f[b]), o[b++] = e;
		}
		for (; v <= y;) {
			let e = d[v++];
			e !== null && m(e);
		}
		return this.ut = c, h(i, o), e;
	}
});
export { u as t };
