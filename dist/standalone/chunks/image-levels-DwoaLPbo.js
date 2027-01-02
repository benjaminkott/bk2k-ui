// dist/internal/image-levels.js
function e(e, t = 64) {
	let { data: n } = e, r = Math.max(1, n.length / 4), i = [
		0,
		1,
		2
	].map(() => Array(t).fill(0)), a = [
		0,
		0,
		0
	], o = [
		0,
		0,
		0
	];
	for (let e = 0; e < n.length; e += 4) for (let r = 0; r < 3; r++) {
		let s = n[e + r];
		s >= 254 ? o[r]++ : s <= 2 && a[r]++, i[r][Math.min(t - 1, Math.floor(s / 256 * t))]++;
	}
	let s = (e) => e.map((e) => e / r);
	return {
		red: i[0],
		green: i[1],
		blue: i[2],
		low: s(a),
		high: s(o)
	};
}
export { e as t };
