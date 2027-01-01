import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./state-C5jUTwtS.js";
import "./guard-Ft5dnAg_.js";
import { c as e, ct as t, ot as n, tt as r } from "./base-s3v2ML2a.js";
import { t as i } from "./common-_JV9Pund.js";
import { t as a } from "./i18n-yWptGl5P.js";
import { i as c, o, s } from "./frame-DydNTUPa.js";
// dist/i18n/parts/en/charts/marks.js
e("en", "charts/marks", {
	chartMarkAt: "{label} at {value}",
	chartMarkRange: "{label} from {from} to {to}",
	chartReference: "Reference",
	chartSummaryMarks: "Marked: {marks}."
});
// dist/charts/marks.js
function l(e) {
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
			short: e.short ?? "",
			tone: e.tone || "neutral",
			active: !!e.active,
			el: n
		});
	}
	return t;
}
var u = (e) => e === "neutral" ? "var(--bk-chart-reference)" : `var(--bk-${e}-text)`;
function d(e) {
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
function f(e, t, n, r) {
	if (!t.length) return "";
	let i = (e, t) => e.axis === "value" ? n(s(t) ?? NaN) : r(t), c = t.map((t) => {
		let n = t.label || t.short || a(e, "chartReference");
		return t.value === void 0 ? a(e, "chartMarkRange", {
			label: n,
			from: i(t, t.from),
			to: i(t, t.to)
		}) : a(e, "chartMarkAt", {
			label: n,
			value: i(t, t.value)
		});
	});
	return a(e, "chartSummaryMarks", { marks: c.join("; ") });
}
function p(e, t, l) {
	let d = [], f = [], p = [], h = [], g = [], _ = Math.round(t.fs + 6), v = (e, n) => {
		let r = Math.max(_, Math.ceil(o(e, t.fs, t.font)) + 8), i = Math.round(Math.min(Math.max(n - r / 2, t.x0), t.x1 - r)), a = i + r, c = Math.max(1, ((t.hitMin ?? 0) - r) / 2), s = 0;
		for (; (g[s] ?? []).some(([e, t]) => i - c < t && a + c > e);) s++;
		return (g[s] ??= []).push([i - c, a + c]), {
			x: i,
			y: Math.round(t.y0) + s * (_ + 2),
			w: r,
			h: _
		};
	}, y = (e, n, r) => {
		let i = o(e, t.fs, t.font), a = r ? n - 4 - i : n + 4, c = a + i, s = 0;
		for (; (h[s] ?? []).some(([e, t]) => a < t + 4 && c > e - 4);) s++;
		return (h[s] ??= []).push([a, c]), {
			y: t.y0 + t.fs + s * (t.fs + 4),
			flip: r
		};
	};
	for (let h of e) {
		let e = { "--_bk-chart-c": u(h.tone) }, g = h.active ? "mark active" : "mark", _ = h.label || (h.axis === "value" && h.value !== void 0 ? a(l, "chartReference") : ""), b, x;
		if (h.axis === "value") {
			let e = s(h.value ?? h.from), n = s(h.value ?? h.to);
			if (e === null || n === null) continue;
			b = t.value(e), x = t.value(n);
		} else {
			let e = t.span(h.value ?? h.from), n = t.span(h.value ?? h.to);
			if (!e || !n) continue;
			b = h.value === void 0 ? Math.min(e[0], n[0]) : (e[0] + e[1]) / 2, x = h.value === void 0 ? Math.max(e[1], n[1]) : b;
		}
		let S = Math.min(b, x), C = Math.max(b, x), w = h.axis === "value" ? t.vertical : !t.vertical, [T, E] = w ? [t.y0, t.y1] : [t.x0, t.x1];
		if (C < T - .5 || S > E + .5) continue;
		let D = Math.max(T, S), O = Math.min(E, C);
		if (h.value !== void 0) {
			let a = Math.round((S + C) / 2) + .5;
			if (w) {
				let o = c(h.axis === "value" ? `${_} ${t.fmt(s(h.value))}`.trim() : _, t.x1 - t.x0 - t.inset, t.fs, t.font);
				if (t.labelAt === "start") {
					let r = m(h.axis === "value" ? `${_} ${t.fmt(s(h.value))}`.trim() : _, t.labelMax ?? t.x1 - t.x0 - t.inset, t.fs, t.font);
					f.push(n`<g style=${i(e)}><line class="mark-line" x1=${t.x0} x2=${t.x1} y1=${a} y2=${a}></line>
            ${r.map((e, i) => n`<text class="mark-label" x=${t.x0 + t.inset} y=${a - t.inset - 2 - (r.length - 1 - i) * Math.round(t.fs * 1.3)}>${e}</text>`)}</g>`);
					continue;
				}
				f.push(n`<g style=${i(e)}><line class="mark-line" x1=${t.x0} x2=${t.x1} y1=${a} y2=${a}></line>
          ${o ? n`<text class="mark-label" x=${t.x1 - t.inset} y=${a - t.inset - 2} text-anchor="end">${o}</text>` : r}</g>`);
			} else if (h.short) {
				let r = v(h.short, a);
				f.push(n`<g class=${g} style=${i(e)}><line class="mark-line" x1=${a} x2=${a} y1=${t.y0} y2=${t.y1}></line>
          <rect class="mark-pill" x=${r.x + .5} y=${r.y + .5} width=${r.w - 1} height=${r.h - 1} rx=${(r.h - 1) / 2}></rect>
          <text class="mark-short" x=${r.x + r.w / 2} y=${r.y + r.h / 2} dy="0.35em" text-anchor="middle">${h.short}</text></g>`), h.axis === "category" && p.push({
					spec: h,
					x: a,
					box: r
				});
			} else {
				let s = _ ? c(_, t.x1 - t.x0, t.fs, t.font) : "", l = a + 8 + o(s, t.fs, t.font) > t.x1, u = s ? y(s, a, l) : null;
				if (f.push(n`<g class=${g} style=${i(e)}><line class="mark-line" x1=${a} x2=${a} y1=${t.y0} y2=${t.y1}></line>
          ${u ? n`<text class="mark-label" x=${l ? a - 4 : a + 4} y=${u.y} text-anchor=${l ? "end" : "start"}>${s}</text>` : r}</g>`), h.axis === "category") {
					let e = u ? o(s, t.fs, t.font) : 0;
					p.push({
						spec: h,
						x: a,
						box: u ? {
							x: l ? a - 4 - e : a,
							y: u.y - t.fs,
							w: e + 4,
							h: t.fs + 4
						} : {
							x: a,
							y: t.y0,
							w: 0,
							h: 0
						}
					});
				}
			}
		} else if (w) d.push(n`<g style=${i(e)}><rect class="mark-band" x=${t.x0} y=${D} width=${t.x1 - t.x0} height=${Math.max(1, O - D)}></rect>
        ${_ ? n`<text class="mark-label" x=${t.x1 - t.inset} y=${D + t.fs + t.inset} text-anchor="end">${c(_, t.x1 - t.x0 - 2 * t.inset, t.fs, t.font)}</text>` : r}</g>`);
		else {
			let a = _ ? c(_, Math.max(0, O - D - 8), t.fs, t.font) : "", o = a ? y(a, D, !1) : null;
			d.push(n`<g style=${i(e)}><rect class="mark-band" x=${D} y=${t.y0} width=${Math.max(1, O - D)} height=${t.y1 - t.y0}></rect>
        ${o ? n`<text class="mark-label" x=${D + 4} y=${o.y}>${a}</text>` : r}</g>`);
		}
	}
	return p.sort((e, t) => e.x - t.x), {
		back: d,
		front: f,
		points: p
	};
}
function m(e, t, n, r) {
	let i = [], a = "";
	for (let c of e.split(/\s+/).filter(Boolean)) {
		let e = a ? `${a} ${c}` : c;
		a && o(e, n, r) > t ? (i.push(a), a = c) : a = e;
	}
	return a && i.push(a), i.map((e) => c(e, t, n, r));
}
var h = t`
  .mark-line { stroke: var(--_bk-chart-c); stroke-width: 1; stroke-dasharray: 4 3; shape-rendering: crispEdges; }
  .mark-band { fill: var(--_bk-chart-c); opacity: var(--bk-chart-band-opacity); stroke: none; }
  .mark-label { fill: var(--_bk-chart-c); paint-order: stroke; stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: 3px; stroke-linejoin: round; }
  .mark-pill { fill: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke: var(--_bk-chart-c); stroke-width: 1; }
  .mark-short { fill: var(--_bk-chart-c); font-weight: var(--bk-weight-semibold); }
  .mark.active .mark-line { stroke-width: var(--bk-chart-line-width); stroke-dasharray: none; }
  .mark.active .mark-label { font-weight: var(--bk-weight-semibold); }
  .mark.active .mark-pill { fill: var(--_bk-chart-c); }
  .mark.active .mark-short { fill: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); }
  @media (forced-colors: active) {
    .mark-line { stroke: GrayText; } .mark-band { fill: GrayText; } .mark-label { fill: CanvasText; stroke: Canvas; }
    .mark-pill { fill: Canvas; stroke: CanvasText; } .mark-short { fill: CanvasText; }
    .mark.active .mark-line { stroke: Highlight; } .mark.active .mark-pill { fill: Highlight; stroke: Highlight; } .mark.active .mark-short { fill: HighlightText; }
  }
`;
export { l as a, f as i, d as n, p as o, h as r, u as t };
