// dist/internal/color/oklch.js
var e = (e, t = 1) => e === "none" ? 0 : e.endsWith("%") ? parseFloat(e) / 100 * t : parseFloat(e), t = (e) => e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055, n = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4, r = (e) => Math.min(1, Math.max(0, e));
function i({ l: e, c: n, h: r, alpha: i }) {
	let a = n * Math.cos(r * Math.PI / 180), o = n * Math.sin(r * Math.PI / 180), s = (e + .3963377774 * a + .2158037573 * o) ** 3, c = (e - .1055613458 * a - .0638541728 * o) ** 3, l = (e - .0894841775 * a - 1.291485548 * o) ** 3, [u, d, f] = [
		4.0767416621 * s - 3.3077115913 * c + .2309699292 * l,
		-1.2684380046 * s + 2.6097574011 * c - .3413193965 * l,
		-.0041960863 * s - .7034186147 * c + 1.707614701 * l
	].map((e) => Math.sign(e) * t(Math.abs(e)));
	return [
		u,
		d,
		f,
		i
	];
}
function a([e, t, r, i]) {
	let [a, o, s] = [
		e,
		t,
		r
	].map(n), c = Math.cbrt(.4122214708 * a + .5363325363 * o + .0514459929 * s), l = Math.cbrt(.2119034982 * a + .6806995451 * o + .1073969566 * s), u = Math.cbrt(.0883024619 * a + .2817188376 * o + .6299787005 * s), d = .2104542553 * c + .793617785 * l - .0040720468 * u, f = 1.9779984951 * c - 2.428592205 * l + .4505937099 * u, p = .0259040371 * c + .7827717662 * l - .808675766 * u, m = Math.hypot(f, p);
	return {
		l: d,
		c: m,
		h: m < 1e-4 ? 0 : (Math.atan2(p, f) * 180 / Math.PI + 360) % 360,
		alpha: i
	};
}
function o(t) {
	let n = t.trim().toLowerCase();
	if (n === "transparent") return [
		0,
		0,
		0,
		0
	];
	let a = /^#([0-9a-f]{3,8})$/.exec(n);
	if (a) {
		let e = a[1];
		if ((e.length === 3 || e.length === 4) && (e = [...e].map((e) => e + e).join("")), e.length !== 6 && e.length !== 8) return null;
		let t = (t) => parseInt(e.slice(t, t + 2), 16) / 255;
		return [
			t(0),
			t(2),
			t(4),
			e.length === 8 ? t(6) : 1
		];
	}
	if (a = /^(rgba?|oklch|color)\((.*)\)$/.exec(n), !a) return null;
	let o = a[2].replace(/[,/]/g, " ").split(/\s+/).filter(Boolean);
	if (a[1] === "color") {
		if (o.shift() !== "srgb") return null;
		let [t, n, i, a = "1"] = o;
		return [
			r(e(t, 1)),
			r(e(n, 1)),
			r(e(i, 1)),
			e(a, 1)
		];
	}
	if (a[1] === "oklch") {
		let [t, n, a, s = "1"] = o, c = i({
			l: e(t, 1),
			c: e(n, .4),
			h: e(a),
			alpha: e(s, 1)
		});
		return [
			r(c[0]),
			r(c[1]),
			r(c[2]),
			c[3]
		];
	}
	let [s, c, l, u = "1"] = o;
	return [
		e(s, 255) / 255,
		e(c, 255) / 255,
		e(l, 255) / 255,
		e(u, 1)
	];
}
var s = ([e, t, i]) => .2126 * n(r(e)) + .7152 * n(r(t)) + .0722 * n(r(i));
function c(e, t) {
	let [n, r] = [s(e), s(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
}
var l = (e, t) => {
	let n = Math.abs(((e - t) % 360 + 360) % 360);
	return Math.min(n, 360 - n);
};
export { a, o as i, l as n, i as r, c as t };
