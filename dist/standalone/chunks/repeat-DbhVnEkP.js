import { i } from "./lit-CE6ENMV5.js";
import { n, r, t } from "./directive-CwRgozUW.js";
import { a, n as e, o, r as s, t as c } from "./directive-helpers-D1DWc3JQ.js";
// node_modules/lit-html/directives/repeat.js
var l = (i, n, r) => {
	let t = /* @__PURE__ */ new Map();
	for (let a = n; a <= r; a++) t.set(i[a], a);
	return t;
}, u = t(class extends n {
	constructor(i) {
		if (super(i), i.type !== r.CHILD) throw Error("repeat() can only be used in text expressions");
	}
	dt(i, n, r) {
		let t;
		r === void 0 ? r = n : n !== void 0 && (t = n);
		let a = [], e = [], o = 0;
		for (let n of i) a[o] = t ? t(n, o) : o, e[o] = r(n, o), o++;
		return {
			values: e,
			keys: a
		};
	}
	render(i, n, r) {
		return this.dt(i, n, r).values;
	}
	update(n, [r, t, u]) {
		let d = c(n), { values: f, keys: p } = this.dt(r, t, u);
		if (!Array.isArray(d)) return this.ut = p, f;
		let m = this.ut ??= [], h = [], g, _, v = 0, y = d.length - 1, b = 0, x = f.length - 1;
		for (; v <= y && b <= x;) if (d[v] === null) v++;
		else if (d[y] === null) y--;
		else if (m[v] === p[b]) h[b] = a(d[v], f[b]), v++, b++;
		else if (m[y] === p[x]) h[x] = a(d[y], f[x]), y--, x--;
		else if (m[v] === p[x]) h[x] = a(d[v], f[x]), o(n, h[x + 1], d[v]), v++, x--;
		else if (m[y] === p[b]) h[b] = a(d[y], f[b]), o(n, d[v], d[y]), y--, b++;
		else if (g === void 0 && (g = l(p, b, x), _ = l(m, v, y)), g.has(m[v])) {
			if (g.has(m[y])) {
				let i = _.get(p[b]), r = i === void 0 ? null : d[i];
				if (r === null) {
					let i = o(n, d[v]);
					a(i, f[b]), h[b] = i;
				} else h[b] = a(r, f[b]), o(n, d[v], r), d[i] = null;
				b++;
			} else e(d[y]), y--;
		} else e(d[v]), v++;
		for (; b <= x;) {
			let i = o(n, h[x + 1]);
			a(i, f[b]), h[b++] = i;
		}
		for (; v <= y;) {
			let i = d[v++];
			i !== null && e(i);
		}
		return this.ut = p, s(n, h), i;
	}
});
export { u as t };
