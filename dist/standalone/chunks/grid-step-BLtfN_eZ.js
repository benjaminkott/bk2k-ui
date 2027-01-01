// dist/internal/grid-step.js
function e(e, t, n, r) {
	let i = e.indexOf(t), a = (t) => e[(i + t + e.length) % e.length];
	if (n === "ArrowRight" || n === "ArrowLeft") return a(n === "ArrowRight" === r ? -1 : 1);
	if (n !== "ArrowDown" && n !== "ArrowUp") return;
	let o = n === "ArrowDown" ? 1 : -1, s = [];
	for (let t of e) {
		let e = t.getBoundingClientRect(), n = s.at(-1);
		n && Math.abs(n[0].box.top - e.top) < 2 ? n.push({
			item: t,
			box: e
		}) : s.push([{
			item: t,
			box: e
		}]);
	}
	if (s.length < 2) return a(o);
	let c = s.findIndex((e) => e.some(({ item: e }) => e === t)), { left: l } = t.getBoundingClientRect(), u = ({ box: e }) => Math.abs(e.left - l);
	return s[(c + o + s.length) % s.length].reduce((e, t) => u(t) < u(e) ? t : e).item;
}
export { e as t };
