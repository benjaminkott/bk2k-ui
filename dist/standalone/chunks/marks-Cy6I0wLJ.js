import { l as e, n as t, s as n } from "./lit-CWIsG8Ds.js";
import { t as r } from "./style-map-Fcud7uZw.js";
import { t as i } from "./i18n-Csf_c5bL.js";
import { i as a, o, s } from "./frame-o04z-ViS.js";
// dist/charts/marks.js
function c(e) {
	let t = [];
	for (let n of e.children) {
		if (n.localName !== "bk-chart-mark") continue;
		let e = n, r = (e) => e != null && e !== "";
		(r(e.value) || r(e.from) && r(e.to)) && t.push({
			axis: e.axis === "category" ? "category" : "value",
			value: r(e.value) ? e.value : void 0,
			from: r(e.from) ? e.from : void 0,
			to: r(e.to) ? e.to : void 0,
			label: e.label ?? "",
			tone: e.tone || "neutral"
		});
	}
	return t;
}
var l = (e) => e === "neutral" ? "var(--bk-chart-reference)" : `var(--bk-${e}-text)`;
function u(e) {
	let t = 1e400, n = -1e400;
	for (let r of e) if (r.axis === "value") for (let e of [
		r.value,
		r.from,
		r.to
	]) {
		let r = s(e);
		r !== null && (t = Math.min(t, r), n = Math.max(n, r));
	}
	return t <= n ? [t, n] : null;
}
function d(e, t, n, r) {
	if (!t.length) return "";
	let a = (e, t) => e.axis === "value" ? n(s(t) ?? NaN) : r(t), o = t.map((t) => {
		let n = t.label || i(e, "chartReference");
		return t.value === void 0 ? i(e, "chartMarkRange", {
			label: n,
			from: a(t, t.from),
			to: a(t, t.to)
		}) : i(e, "chartMarkAt", {
			label: n,
			value: a(t, t.value)
		});
	});
	return i(e, "chartSummaryMarks", { marks: o.join("; ") });
}
function f(e, c, u) {
	let d = [], f = [], m = [], h = (e, t, n) => {
		let r = o(e, c.fs, c.font), i = n ? t - 4 - r : t + 4, a = i + r, s = 0;
		for (; (m[s] ?? []).some(([e, t]) => i < t + 4 && a > e - 4);) s++;
		return (m[s] ??= []).push([i, a]), {
			y: c.y0 + c.fs + s * (c.fs + 4),
			flip: n
		};
	};
	for (let m of e) {
		let e = r({ "--_bk-chart-c": l(m.tone) }), g = m.label || (m.axis === "value" && m.value !== void 0 ? i(u, "chartReference") : ""), _, v;
		if (m.axis === "value") {
			let e = s(m.value ?? m.from), t = s(m.value ?? m.to);
			if (e === null || t === null) continue;
			_ = c.value(e), v = c.value(t);
		} else {
			let e = c.span(m.value ?? m.from), t = c.span(m.value ?? m.to);
			if (!e || !t) continue;
			_ = m.value === void 0 ? Math.min(e[0], t[0]) : (e[0] + e[1]) / 2, v = m.value === void 0 ? Math.max(e[1], t[1]) : _;
		}
		let y = Math.min(_, v), b = Math.max(_, v), x = m.axis === "value" ? c.vertical : !c.vertical, [S, C] = x ? [c.y0, c.y1] : [c.x0, c.x1];
		if (b < S - .5 || y > C + .5) continue;
		let w = Math.max(S, y), T = Math.min(C, b);
		if (m.value !== void 0) {
			let r = Math.round((y + b) / 2) + .5;
			if (x) {
				let i = a(m.axis === "value" ? `${g} ${c.fmt(s(m.value))}`.trim() : g, c.x1 - c.x0 - c.inset, c.fs, c.font);
				if (c.labelAt === "start") {
					let t = p(m.axis === "value" ? `${g} ${c.fmt(s(m.value))}`.trim() : g, c.labelMax ?? c.x1 - c.x0 - c.inset, c.fs, c.font);
					f.push(n`<g style=${e}><line class="mark-line" x1=${c.x0} x2=${c.x1} y1=${r} y2=${r}></line>
            ${t.map((e, i) => n`<text class="mark-label" x=${c.x0 + c.inset} y=${r - c.inset - 2 - (t.length - 1 - i) * Math.round(c.fs * 1.3)}>${e}</text>`)}</g>`);
					continue;
				}
				f.push(n`<g style=${e}><line class="mark-line" x1=${c.x0} x2=${c.x1} y1=${r} y2=${r}></line>
          ${i ? n`<text class="mark-label" x=${c.x1 - c.inset} y=${r - c.inset - 2} text-anchor="end">${i}</text>` : t}</g>`);
			} else {
				let i = g ? a(g, c.x1 - c.x0, c.fs, c.font) : "", s = r + 8 + o(i, c.fs, c.font) > c.x1, l = i ? h(i, r, s) : null;
				f.push(n`<g style=${e}><line class="mark-line" x1=${r} x2=${r} y1=${c.y0} y2=${c.y1}></line>
          ${l ? n`<text class="mark-label" x=${s ? r - 4 : r + 4} y=${l.y} text-anchor=${s ? "end" : "start"}>${i}</text>` : t}</g>`);
			}
		} else if (x) d.push(n`<g style=${e}><rect class="mark-band" x=${c.x0} y=${w} width=${c.x1 - c.x0} height=${Math.max(1, T - w)}></rect>
        ${g ? n`<text class="mark-label" x=${c.x1 - c.inset} y=${w + c.fs + c.inset} text-anchor="end">${a(g, c.x1 - c.x0 - 2 * c.inset, c.fs, c.font)}</text>` : t}</g>`);
		else {
			let r = g ? a(g, Math.max(0, T - w - 8), c.fs, c.font) : "", i = r ? h(r, w, !1) : null;
			d.push(n`<g style=${e}><rect class="mark-band" x=${w} y=${c.y0} width=${Math.max(1, T - w)} height=${c.y1 - c.y0}></rect>
        ${i ? n`<text class="mark-label" x=${w + 4} y=${i.y}>${r}</text>` : t}</g>`);
		}
	}
	return {
		back: d,
		front: f
	};
}
function p(e, t, n, r) {
	let i = [], s = "";
	for (let a of e.split(/\s+/).filter(Boolean)) {
		let e = s ? `${s} ${a}` : a;
		s && o(e, n, r) > t ? (i.push(s), s = a) : s = e;
	}
	return s && i.push(s), i.map((e) => a(e, t, n, r));
}
var m = e`
  .mark-line { stroke: var(--_bk-chart-c); stroke-width: 1; stroke-dasharray: 4 3; shape-rendering: crispEdges; }
  .mark-band { fill: var(--_bk-chart-c); opacity: var(--bk-chart-band-opacity); stroke: none; }
  .mark-label { fill: var(--_bk-chart-c); paint-order: stroke; stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: 3px; stroke-linejoin: round; }
  @media (forced-colors: active) {
    .mark-line { stroke: GrayText; } .mark-band { fill: GrayText; } .mark-label { fill: CanvasText; stroke: Canvas; }
  }
`;
export { f as a, c as i, m as n, d as r, u as t };
