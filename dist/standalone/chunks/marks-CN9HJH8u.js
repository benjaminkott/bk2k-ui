import "./directive-CwRgozUW.js";
import "./resolve-length-CwcuUiH_.js";
import "./tokens-B-dk20vn.js";
import "./define-DGRS8iyw.js";
import "./guard-Cd8hr6Ei.js";
import "./styles-BzahBZEO.js";
import "./chart-tokens-Dj0XLP24.js";
import { n as e, s as t, u as n } from "./lit-CE6ENMV5.js";
import { t as r } from "./style-map-BYZZXTL2.js";
import { t as i } from "./i18n-BoLYGHaZ.js";
import { i as a, o, s } from "./frame-BHZ1YTRe.js";
import { c } from "./i18n-B_REup1t.js";
// dist/i18n/parts/en/charts/marks.js
c("en", "charts/marks", {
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
	let a = (e, t) => e.axis === "value" ? n(s(t) ?? NaN) : r(t), o = t.map((t) => {
		let n = t.label || t.short || i(e, "chartReference");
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
function p(n, c, l) {
	let d = [], f = [], p = [], h = [], g = [], _ = Math.round(c.fs + 6), v = (e, t) => {
		let n = Math.max(_, Math.ceil(o(e, c.fs, c.font)) + 8), r = Math.round(Math.min(Math.max(t - n / 2, c.x0), c.x1 - n)), i = r + n, a = Math.max(1, ((c.hitMin ?? 0) - n) / 2), s = 0;
		for (; (g[s] ?? []).some(([e, t]) => r - a < t && i + a > e);) s++;
		return (g[s] ??= []).push([r - a, i + a]), {
			x: r,
			y: Math.round(c.y0) + s * (_ + 2),
			w: n,
			h: _
		};
	}, y = (e, t, n) => {
		let r = o(e, c.fs, c.font), i = n ? t - 4 - r : t + 4, a = i + r, s = 0;
		for (; (h[s] ?? []).some(([e, t]) => i < t + 4 && a > e - 4);) s++;
		return (h[s] ??= []).push([i, a]), {
			y: c.y0 + c.fs + s * (c.fs + 4),
			flip: n
		};
	};
	for (let h of n) {
		let n = { "--_bk-chart-c": u(h.tone) }, g = h.active ? "mark active" : "mark", _ = h.label || (h.axis === "value" && h.value !== void 0 ? i(l, "chartReference") : ""), b, x;
		if (h.axis === "value") {
			let e = s(h.value ?? h.from), t = s(h.value ?? h.to);
			if (e === null || t === null) continue;
			b = c.value(e), x = c.value(t);
		} else {
			let e = c.span(h.value ?? h.from), t = c.span(h.value ?? h.to);
			if (!e || !t) continue;
			b = h.value === void 0 ? Math.min(e[0], t[0]) : (e[0] + e[1]) / 2, x = h.value === void 0 ? Math.max(e[1], t[1]) : b;
		}
		let S = Math.min(b, x), C = Math.max(b, x), w = h.axis === "value" ? c.vertical : !c.vertical, [T, E] = w ? [c.y0, c.y1] : [c.x0, c.x1];
		if (C < T - .5 || S > E + .5) continue;
		let D = Math.max(T, S), O = Math.min(E, C);
		if (h.value !== void 0) {
			let i = Math.round((S + C) / 2) + .5;
			if (w) {
				let o = a(h.axis === "value" ? `${_} ${c.fmt(s(h.value))}`.trim() : _, c.x1 - c.x0 - c.inset, c.fs, c.font);
				if (c.labelAt === "start") {
					let e = m(h.axis === "value" ? `${_} ${c.fmt(s(h.value))}`.trim() : _, c.labelMax ?? c.x1 - c.x0 - c.inset, c.fs, c.font);
					f.push(t`<g style=${r(n)}><line class="mark-line" x1=${c.x0} x2=${c.x1} y1=${i} y2=${i}></line>
            ${e.map((n, r) => t`<text class="mark-label" x=${c.x0 + c.inset} y=${i - c.inset - 2 - (e.length - 1 - r) * Math.round(c.fs * 1.3)}>${n}</text>`)}</g>`);
					continue;
				}
				f.push(t`<g style=${r(n)}><line class="mark-line" x1=${c.x0} x2=${c.x1} y1=${i} y2=${i}></line>
          ${o ? t`<text class="mark-label" x=${c.x1 - c.inset} y=${i - c.inset - 2} text-anchor="end">${o}</text>` : e}</g>`);
			} else if (h.short) {
				let e = v(h.short, i);
				f.push(t`<g class=${g} style=${r(n)}><line class="mark-line" x1=${i} x2=${i} y1=${c.y0} y2=${c.y1}></line>
          <rect class="mark-pill" x=${e.x + .5} y=${e.y + .5} width=${e.w - 1} height=${e.h - 1} rx=${(e.h - 1) / 2}></rect>
          <text class="mark-short" x=${e.x + e.w / 2} y=${e.y + e.h / 2} dy="0.35em" text-anchor="middle">${h.short}</text></g>`), h.axis === "category" && p.push({
					spec: h,
					x: i,
					box: e
				});
			} else {
				let s = _ ? a(_, c.x1 - c.x0, c.fs, c.font) : "", l = i + 8 + o(s, c.fs, c.font) > c.x1, u = s ? y(s, i, l) : null;
				if (f.push(t`<g class=${g} style=${r(n)}><line class="mark-line" x1=${i} x2=${i} y1=${c.y0} y2=${c.y1}></line>
          ${u ? t`<text class="mark-label" x=${l ? i - 4 : i + 4} y=${u.y} text-anchor=${l ? "end" : "start"}>${s}</text>` : e}</g>`), h.axis === "category") {
					let e = u ? o(s, c.fs, c.font) : 0;
					p.push({
						spec: h,
						x: i,
						box: u ? {
							x: l ? i - 4 - e : i,
							y: u.y - c.fs,
							w: e + 4,
							h: c.fs + 4
						} : {
							x: i,
							y: c.y0,
							w: 0,
							h: 0
						}
					});
				}
			}
		} else if (w) d.push(t`<g style=${r(n)}><rect class="mark-band" x=${c.x0} y=${D} width=${c.x1 - c.x0} height=${Math.max(1, O - D)}></rect>
        ${_ ? t`<text class="mark-label" x=${c.x1 - c.inset} y=${D + c.fs + c.inset} text-anchor="end">${a(_, c.x1 - c.x0 - 2 * c.inset, c.fs, c.font)}</text>` : e}</g>`);
		else {
			let i = _ ? a(_, Math.max(0, O - D - 8), c.fs, c.font) : "", o = i ? y(i, D, !1) : null;
			d.push(t`<g style=${r(n)}><rect class="mark-band" x=${D} y=${c.y0} width=${Math.max(1, O - D)} height=${c.y1 - c.y0}></rect>
        ${o ? t`<text class="mark-label" x=${D + 4} y=${o.y}>${i}</text>` : e}</g>`);
		}
	}
	return p.sort((e, t) => e.x - t.x), {
		back: d,
		front: f,
		points: p
	};
}
function m(e, t, n, r) {
	let i = [], s = "";
	for (let a of e.split(/\s+/).filter(Boolean)) {
		let e = s ? `${s} ${a}` : a;
		s && o(e, n, r) > t ? (i.push(s), s = a) : s = e;
	}
	return s && i.push(s), i.map((e) => a(e, t, n, r));
}
var h = n`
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
