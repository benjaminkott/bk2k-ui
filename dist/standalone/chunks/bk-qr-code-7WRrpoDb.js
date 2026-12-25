import "./tokens-yUStV4Ic.js";
import { a as e, n as t, t as n, u as r } from "./lit-CE6ENMV5.js";
import { t as i } from "./define-bCbYtSG7.js";
import { c as a, l as o, t as s } from "./i18n-D3y5_9G0.js";
import { C, t as l } from "./styles-X0gPQvC3.js";
// dist/internal/qr.js
var u = {
	L: 0,
	M: 1,
	Q: 2,
	H: 3
}, d = {
	L: 1,
	M: 0,
	Q: 3,
	H: 2
}, f = [
	[
		-1,
		7,
		10,
		15,
		20,
		26,
		18,
		20,
		24,
		30,
		18,
		20,
		24,
		26,
		30,
		22,
		24,
		28,
		30,
		28,
		28,
		28,
		28,
		30,
		30,
		26,
		28,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30
	],
	[
		-1,
		10,
		16,
		26,
		18,
		24,
		16,
		18,
		22,
		22,
		26,
		30,
		22,
		22,
		24,
		24,
		28,
		28,
		26,
		26,
		26,
		26,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28,
		28
	],
	[
		-1,
		13,
		22,
		18,
		26,
		18,
		24,
		18,
		22,
		20,
		24,
		28,
		26,
		24,
		20,
		30,
		24,
		28,
		28,
		26,
		30,
		28,
		30,
		30,
		30,
		30,
		28,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30
	],
	[
		-1,
		17,
		28,
		22,
		16,
		22,
		28,
		26,
		26,
		24,
		28,
		24,
		28,
		22,
		24,
		24,
		30,
		28,
		28,
		26,
		28,
		30,
		24,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30,
		30
	]
], p = [
	[
		-1,
		1,
		1,
		1,
		1,
		1,
		2,
		2,
		2,
		2,
		4,
		4,
		4,
		4,
		4,
		6,
		6,
		6,
		6,
		7,
		8,
		8,
		9,
		9,
		10,
		12,
		12,
		12,
		13,
		14,
		15,
		16,
		17,
		18,
		19,
		19,
		20,
		21,
		22,
		24,
		25
	],
	[
		-1,
		1,
		1,
		1,
		2,
		2,
		4,
		4,
		4,
		5,
		5,
		5,
		8,
		9,
		9,
		10,
		10,
		11,
		13,
		14,
		16,
		17,
		17,
		18,
		20,
		21,
		23,
		25,
		26,
		28,
		29,
		31,
		33,
		35,
		37,
		38,
		40,
		43,
		45,
		47,
		49
	],
	[
		-1,
		1,
		1,
		2,
		2,
		4,
		4,
		6,
		6,
		8,
		8,
		8,
		10,
		12,
		16,
		12,
		17,
		16,
		18,
		21,
		20,
		23,
		23,
		25,
		27,
		29,
		34,
		34,
		35,
		38,
		40,
		43,
		45,
		48,
		51,
		53,
		56,
		59,
		62,
		65,
		68
	],
	[
		-1,
		1,
		1,
		2,
		4,
		4,
		4,
		5,
		6,
		8,
		8,
		11,
		11,
		16,
		16,
		18,
		16,
		19,
		21,
		25,
		25,
		25,
		34,
		30,
		32,
		35,
		37,
		40,
		42,
		45,
		48,
		51,
		54,
		57,
		60,
		63,
		66,
		70,
		74,
		77,
		81
	]
];
function m(e) {
	let t = (16 * e + 128) * e + 64;
	if (e >= 2) {
		let n = Math.floor(e / 7) + 2;
		t -= (25 * n - 10) * n - 55, e >= 7 && (t -= 36);
	}
	return t;
}
function h(e, t) {
	let n = u[t];
	return Math.floor(m(e) / 8) - f[n][e] * p[n][e];
}
var g = (e) => [...new TextEncoder().encode(e)], _ = /* @__PURE__ */ new Uint8Array(512), v = /* @__PURE__ */ new Uint8Array(256);
{
	let e = 1;
	for (let t = 0; t < 255; t++) _[t] = e, v[e] = t, (e <<= 1) & 256 && (e ^= 285);
	for (let e = 255; e < 512; e++) _[e] = _[e - 255];
}
var y = (e, t) => e && t ? _[v[e] + v[t]] : 0;
function b(e, t) {
	let n = Array(t.length).fill(0);
	for (let r of e) {
		let e = r ^ n.shift();
		n.push(0), t.forEach((t, r) => n[r] ^= y(t, e));
	}
	return n;
}
var x = (e, t) => !!(e >>> t & 1), S = [
	(e, t) => (e + t) % 2 == 0,
	(e, t) => t % 2 == 0,
	(e) => e % 3 == 0,
	(e, t) => (e + t) % 3 == 0,
	(e, t) => (Math.floor(e / 3) + Math.floor(t / 2)) % 2 == 0,
	(e, t) => e * t % 2 + e * t % 3 == 0,
	(e, t) => (e * t % 2 + e * t % 3) % 2 == 0,
	(e, t) => ((e + t) % 2 + e * t % 3) % 2 == 0
];
function c(e, t, n, r) {
	let i = d[n] << 3 | r, a = i;
	for (let e = 0; e < 10; e++) a = a << 1 ^ (a >>> 9) * 1335;
	let o = (i << 10 | a) ^ 21522;
	for (let t = 0; t <= 5; t++) e(8, t, x(o, t));
	e(8, 7, x(o, 6)), e(8, 8, x(o, 7)), e(7, 8, x(o, 8));
	for (let t = 9; t < 15; t++) e(14 - t, 8, x(o, t));
	for (let n = 0; n < 8; n++) e(t - 1 - n, 8, x(o, n));
	for (let n = 8; n < 15; n++) e(8, t - 15 + n, x(o, n));
	e(8, t - 8, !0);
}
function w(e) {
	let t = e.length, n = 0, r = (e) => {
		for (let r = 0; r < t; r++) {
			let i = 1;
			for (let a = 1; a < t; a++) e(r, a) === e(r, a - 1) ? i++ : (i >= 5 && (n += i - 2), i = 1);
			i >= 5 && (n += i - 2);
			for (let i = 0; i + 11 <= t; i++) {
				let t = Array.from({ length: 11 }, (t, n) => e(r, i + n)), a = [
					!0,
					!1,
					!0,
					!0,
					!0,
					!1,
					!0
				];
				!a.every((e, n) => t[n + 4] === e) || t[0] || t[1] || t[2] || t[3] || (n += 40), !a.every((e, n) => t[n] === e) || t[7] || t[8] || t[9] || t[10] || (n += 40);
			}
		}
	};
	r((t, n) => e[t][n]), r((t, n) => e[n][t]);
	for (let r = 0; r < t - 1; r++) for (let i = 0; i < t - 1; i++) e[r][i] === e[r][i + 1] && e[r][i] === e[r + 1][i] && e[r][i] === e[r + 1][i + 1] && (n += 3);
	let i = 0;
	for (let t of e) for (let e of t) e && i++;
	return n += (Math.ceil(Math.abs(i * 20 - t * t * 10) / (t * t)) - 1) * 10;
}
function T(e, t = "M", n) {
	let r = g(e), i = 1;
	for (;; i++) {
		if (i > 40) throw RangeError("The text is too long for a QR code");
		let e = h(i, t);
		if (Math.ceil((4 + (i < 10 ? 8 : 16) + r.length * 8) / 8) <= e) break;
	}
	let a = function(e, t, n) {
		let r = u[n], i = p[r][t], a = f[r][t], o = Math.floor(m(t) / 8), s = i - o % i, C = Math.floor(o / i), l = function(e) {
			let t = Array(e).fill(0);
			t[e - 1] = 1;
			let n = 1;
			for (let r = 0; r < e; r++) {
				for (let r = 0; r < e; r++) t[r] = y(t[r], n), r + 1 < e && (t[r] ^= t[r + 1]);
				n = y(n, 2);
			}
			return t;
		}(a), d = [];
		for (let t = 0, n = 0; t < i; t++) {
			let r = e.slice(n, n + C - a + (t < s ? 0 : 1));
			n += r.length;
			let i = b(r, l);
			t < s && r.push(0), d.push(r.concat(i));
		}
		let h = [];
		for (let e = 0; e < d[0].length; e++) d.forEach((t, n) => {
			(e !== C - a || n >= s) && h.push(t[e]);
		});
		return h;
	}(function(e, t, n) {
		let r = [], i = (e, t) => {
			for (let n = t - 1; n >= 0; n--) r.push(e >>> n & 1);
		};
		i(4, 4), i(e.length, t < 10 ? 8 : 16);
		for (let t of e) i(t, 8);
		i(0, Math.min(4, n * 8 - r.length)), i(0, (8 - r.length % 8) % 8);
		let a = [];
		for (let e = 0; e < r.length; e += 8) a.push(parseInt(r.slice(e, e + 8).join(""), 2));
		for (let e = 236; a.length < n; e ^= 253) a.push(e);
		return a;
	}(r, i, h(i, t)), i, t), { size: o, modules: s, fixed: C } = function(e) {
		let t = e * 4 + 17, n = Array.from({ length: t }, () => Array(t).fill(!1)), r = Array.from({ length: t }, () => Array(t).fill(!1)), i = (e, t, i) => {
			n[t][e] = i, r[t][e] = !0;
		};
		for (let e = 0; e < t; e++) i(6, e, e % 2 == 0), i(e, 6, e % 2 == 0);
		for (let [e, n] of [
			[3, 3],
			[t - 4, 3],
			[3, t - 4]
		]) for (let r = -4; r <= 4; r++) for (let a = -4; a <= 4; a++) {
			let o = e + a, s = n + r;
			o >= 0 && o < t && s >= 0 && s < t && i(o, s, Math.max(Math.abs(a), Math.abs(r)) !== 2 && Math.max(Math.abs(a), Math.abs(r)) !== 4);
		}
		let a = function(e, t) {
			if (e === 1) return [];
			let n = Math.floor(e / 7) + 2, r = e === 32 ? 26 : Math.ceil((e * 4 + 4) / (n * 2 - 2)) * 2, i = [6];
			for (let e = t - 7; i.length < n; e -= r) i.splice(1, 0, e);
			return i;
		}(e, t);
		if (a.forEach((e, t) => a.forEach((n, r) => {
			if (!(t === 0 && r === 0 || t === 0 && r === a.length - 1 || t === a.length - 1 && r === 0)) for (let t = -2; t <= 2; t++) for (let r = -2; r <= 2; r++) i(n + r, e + t, Math.max(Math.abs(r), Math.abs(t)) !== 1);
		})), c(i, t, "L", 0), e >= 7) {
			let n = e;
			for (let e = 0; e < 12; e++) n = n << 1 ^ (n >>> 11) * 7973;
			let r = e << 12 | n;
			for (let e = 0; e < 18; e++) {
				let n = x(r, e), a = t - 11 + e % 3, o = Math.floor(e / 3);
				i(a, o, n), i(o, a, n);
			}
		}
		return {
			size: t,
			modules: n,
			fixed: r
		};
	}(i), l = 0;
	for (let e = o - 1; e >= 1; e -= 2) {
		e === 6 && (e = 5);
		for (let t = 0; t < o; t++) for (let n = 0; n < 2; n++) {
			let r = e - n, i = e + 1 & 2 ? t : o - 1 - t;
			!C[i][r] && l < a.length * 8 && (s[i][r] = x(a[l >>> 3], 7 - (l & 7)), l++);
		}
	}
	let d = (e) => {
		let n = s.map((t, n) => t.map((t, r) => C[n][r] ? t : t !== S[e](r, n)));
		return c((e, t, r) => {
			n[t][e] = r;
		}, o, t, e), n;
	};
	if (n !== void 0) return {
		size: o,
		version: i,
		mask: n,
		modules: d(n)
	};
	let _ = 0, v = 1e400, T = [];
	for (let e = 0; e < 8; e++) {
		let t = d(e), n = w(t);
		n < v && (_ = e, v = n, T = t);
	}
	return {
		size: o,
		version: i,
		mask: _,
		modules: T
	};
}
function E(e, t = 0) {
	let n = [];
	return e.modules.forEach((e, r) => {
		for (let i = 0; i < e.length; i++) {
			if (!e[i]) continue;
			let a = i;
			for (; a + 1 < e.length && e[a + 1];) a++;
			n.push(`M${i + t} ${r + t}h${a - i + 1}v1h-${a - i + 1}z`), i = a;
		}
	}), n.join("");
}
// dist/i18n/parts/load/components/bk-qr-code.js
o("en", "components/bk-qr-code", { qrCode: "QR code" }), a("components/bk-qr-code", { de: () => import("./bk-qr-code-BwVti_Ws.js") });
// dist/components/bk-qr-code.js
var D = 4, O = class extends n {
	static properties = {
		value: {},
		errorCorrection: {
			attribute: "error-correction",
			reflect: !0,
			useDefault: !0
		},
		label: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		invalid: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new s(this);
	code;
	path = "";
	constructor() {
		super(), this.value = "", this.errorCorrection = "M", this.size = "md", this.invalid = !1;
	}
	static styles = [
		l,
		C,
		r`
    :host { display: inline-block; vertical-align: middle; --_bk-qr-code-size: var(--bk-qr-code-size, calc(3 * var(--bk-space-16))); }
    :host([size="sm"]) { --_bk-qr-code-size: var(--bk-qr-code-size, calc(2 * var(--bk-space-16))); }
    :host([size="lg"]) { --_bk-qr-code-size: var(--bk-qr-code-size, calc(4 * var(--bk-space-16))); }
    /* Dark on light in both themes and in forced colours: scanners need it. */
    svg {
      display: block; inline-size: var(--_bk-qr-code-size); block-size: var(--_bk-qr-code-size); shape-rendering: crispEdges; forced-color-adjust: none;
      color: var(--bk-qr-code-fg, black); background: var(--bk-qr-code-bg, white); border-radius: var(--bk-qr-code-radius, var(--bk-radius-md));
      print-color-adjust: exact;
    }
    path { fill: currentColor; }
  `
	];
	willUpdate(e) {
		if (e.has("value") || e.has("errorCorrection")) try {
			this.code = T(this.value ?? "", [
				"L",
				"M",
				"Q",
				"H"
			].includes(this.errorCorrection) ? this.errorCorrection : "M"), this.path = E(this.code, D), this.invalid = !1;
		} catch {
			this.code = void 0, this.path = "", this.invalid = !!this.value;
		}
	}
	toSVG() {
		let e = this.code;
		if (!e) return "";
		let t = this.renderRoot.querySelector("svg"), n = t && getComputedStyle(t), r = e.size + 8;
		return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r} ${r}" width="${r * 8}" height="${r * 8}" shape-rendering="crispEdges"><rect width="${r}" height="${r}" fill="${n?.backgroundColor ?? "white"}"/><path d="${this.path}" fill="${n?.color ?? "black"}"/></svg>`;
	}
	render() {
		let n = this.code;
		if (!n) return t;
		let r = n.size + 8;
		return e`<svg part="svg" viewBox="0 0 ${r} ${r}" role="img" aria-label=${this.label || this.i18n.t("qrCode")}><path d=${this.path}></path></svg>
      <span class="sr-only">${this.value}</span>`;
	}
};
i("bk-qr-code", O);
export { O as t };
