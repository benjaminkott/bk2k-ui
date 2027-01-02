import "./rolldown-runtime-BMBA7GOT.js";
import "./look-DOEVNJBy.js";
import "./icons-shared-D12Y9uf9.js";
import { c as e } from "./base-BHYrK8c5.js";
// dist/i18n/parts/en/internal/image-adjust.js
e("en", "internal/image-adjust", {
	editorFilterCool: "Cool",
	editorFilterFade: "Fade",
	editorFilterMono: "Mono",
	editorFilterNoir: "Noir",
	editorFilterOriginal: "Original",
	editorFilterVintage: "Vintage",
	editorFilterVivid: "Vivid",
	editorFilterWarm: "Warm"
});
// dist/internal/image-adjust.js
var t = [
	"brightness",
	"contrast",
	"highlights",
	"shadows",
	"saturation",
	"warmth",
	"vignette"
], n = {
	brightness: 0,
	contrast: 0,
	highlights: 0,
	shadows: 0,
	saturation: 0,
	warmth: 0,
	vignette: 0
}, r = [
	{
		name: "editorFilterOriginal",
		values: {}
	},
	{
		name: "editorFilterVivid",
		values: {
			brightness: 5,
			contrast: 15,
			saturation: 35
		}
	},
	{
		name: "editorFilterWarm",
		values: {
			warmth: 35,
			saturation: 10
		}
	},
	{
		name: "editorFilterCool",
		values: {
			warmth: -35,
			contrast: 5
		}
	},
	{
		name: "editorFilterFade",
		values: {
			contrast: -25,
			shadows: 25,
			saturation: -20
		}
	},
	{
		name: "editorFilterVintage",
		values: {
			warmth: 25,
			saturation: -30,
			contrast: -10,
			vignette: 35
		}
	},
	{
		name: "editorFilterMono",
		values: {
			saturation: -100,
			contrast: 10
		}
	},
	{
		name: "editorFilterNoir",
		values: {
			saturation: -100,
			contrast: 45,
			shadows: -20,
			vignette: 30
		}
	}
], i = (e) => t.every((t) => !e[t]), a = (e, t, n) => {
	let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
	return r * r * (3 - 2 * r);
};
function o(e, t, n = {
	x: 0,
	y: 0,
	w: e.width,
	h: e.height
}) {
	if (i(t)) return;
	let r = e.data, o = e.width, s = 1 + t.brightness / 100, c = 1 + t.contrast / 100, l = 1 + t.saturation / 100, u = t.highlights / 100 * .35, d = t.shadows / 100 * .35, f = t.warmth / 100 * .12, p = t.vignette / 100 * .85, m = n.x + n.w / 2, h = n.y + n.h / 2, g = n.w / 2 || 1, _ = n.h / 2 || 1;
	for (let e = 0; e < r.length; e += 4) {
		let t = r[e] / 255 * s, n = r[e + 1] / 255 * s, i = r[e + 2] / 255 * s;
		if (t = (t - .5) * c + .5, n = (n - .5) * c + .5, i = (i - .5) * c + .5, u || d) {
			let e = .2126 * t + .7152 * n + .0722 * i, r = u * a(.5, 1, e) + d * (1 - a(0, .5, e));
			t += r, n += r, i += r;
		}
		if (f && (t += f, i -= f), l !== 1) {
			let e = .2126 * t + .7152 * n + .0722 * i;
			t = e + (t - e) * l, n = e + (n - e) * l, i = e + (i - e) * l;
		}
		if (p) {
			let r = e / 4 % o, s = Math.floor(e / 4 / o), c = 1 - p * a(.45, 1.25, Math.hypot((r - m) / g, (s - h) / _));
			t *= c, n *= c, i *= c;
		}
		r[e] = t * 255, r[e + 1] = n * 255, r[e + 2] = i * 255;
	}
}
function s(e, r) {
	let i = { ...n };
	for (let n of t) i[n] = Math.round((e.values[n] ?? 0) * (r / 100));
	return i;
}
function c(e) {
	if (i(e)) return {
		index: 0,
		strength: 100
	};
	for (let n = 1; n < r.length; n++) {
		let i = r[n], a = t.reduce((e, t) => Math.abs(i.values[t] ?? 0) > Math.abs(i.values[e] ?? 0) ? t : e, t[0]), o = Math.round(e[a] / (i.values[a] ?? 1) * 100);
		if (o < 1 || o > 100) continue;
		let c = s(i, o);
		if (t.every((t) => Math.abs(c[t] - e[t]) <= 1)) return {
			index: n,
			strength: o
		};
	}
}
// dist/image-edits.js
var l = {
	rotate: 0,
	flipX: !1,
	flipY: !1,
	angle: 0,
	ratio: "",
	crop: null,
	focus: null,
	viewports: {},
	...n
};
function u(e, t, n = {}) {
	let r = {
		...l,
		...t
	}, [i, a] = "naturalWidth" in e ? [e.naturalWidth, e.naturalHeight] : [e.width, e.height], s = m(i, a, r), c = h(s.w, s.h, p(r.ratio, s), null), u = r.crop ?? {
		x: Math.round(c.x),
		y: Math.round(c.y),
		width: Math.round(c.w),
		height: Math.round(c.h)
	}, d = Math.max(1, Math.round(n.width ?? u.width)), _ = Math.max(1, Math.round(d * (u.height / u.width))), v = Math.min(1, 2 * d / u.width), y = g(document.createElement("canvas"), e, i, a, r, v), b = Object.assign(document.createElement("canvas"), {
		width: d,
		height: _
	}), x = b.getContext("2d", { willReadFrequently: !0 });
	x.drawImage(y, u.x * v, u.y * v, u.width * v, u.height * v, 0, 0, d, _);
	let S = x.getImageData(0, 0, d, _);
	return o(S, f(r)), x.putImageData(S, 0, 0), b;
}
var d = (e) => e * Math.PI / 180, f = (e) => Object.fromEntries(t.map((t) => [t, e[t]]));
function p(e, t) {
	if (e === "original") return t ? t.w / t.h : void 0;
	let [n, r] = e.split("/").map(Number), i = r ? n / r : n;
	return Number.isFinite(i) && i > 0 ? i : void 0;
}
function m(e, t, n) {
	let [r, i] = n.rotate % 180 ? [t, e] : [e, t], a = Math.abs(Math.cos(d(n.angle))), o = Math.abs(Math.sin(d(n.angle))), s = Math.min(r / (r * a + i * o), i / (r * o + i * a));
	return {
		w: r * s,
		h: i * s
	};
}
function h(e, t, n, r) {
	if (!n) return {
		x: 0,
		y: 0,
		w: e,
		h: t
	};
	let i = Math.min(e, t * n), a = i / n, o = r ?? {
		x: .5,
		y: .5
	};
	return {
		x: Math.min(e - i, Math.max(0, o.x * e - i / 2)),
		y: Math.min(t - a, Math.max(0, o.y * t - a / 2)),
		w: i,
		h: a
	};
}
function g(e, t, n, r, i, a) {
	let o = m(n, r, i);
	e.width = Math.max(1, Math.round(o.w * a)), e.height = Math.max(1, Math.round(o.h * a));
	let s = e.getContext("2d", { willReadFrequently: !0 });
	return s.translate(e.width / 2, e.height / 2), s.scale(a, a), s.rotate(d(i.rotate + i.angle)), s.scale(i.flipX ? -1 : 1, i.flipY ? -1 : 1), s.drawImage(t, -n / 2, -r / 2, n, r), e;
}
export { p as a, o as c, r as d, i as f, l as i, t as l, n as m, h as n, u as o, c as p, g as r, m as s, f as t, s as u };
