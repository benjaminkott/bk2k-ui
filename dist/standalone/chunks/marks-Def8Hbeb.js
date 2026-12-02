import { f as e, p as t, s as n } from "./define-D5nfJz_H.js";
import { t as r } from "./style-map-DzClbCDo.js";
import { t as i } from "./i18n-sSc56_Ui.js";
import { i as a, o, s } from "./frame-grQJkJaX.js";
// dist/charts/brush.js
var c = class {
	apply;
	anchor = null;
	head = 0;
	down = null;
	moved = !1;
	constructor(e) {
		this.apply = e;
	}
	get selecting() {
		return this.anchor !== null;
	}
	get span() {
		return this.anchor === null ? null : [Math.min(this.anchor, this.head), Math.max(this.anchor, this.head)];
	}
	pointerDown(e) {
		this.down = e, this.moved = !1;
	}
	pointerMove(e) {
		return this.down !== null && e !== this.down && !this.moved && (this.moved = !0, this.anchor === null && (this.anchor = this.down)), this.anchor !== null && e !== this.head && (this.head = e, !0);
	}
	pointerUp(e) {
		this.down !== null && (this.down = null, this.moved ? this.commit(e) : this.anchor === null ? (this.anchor = e, this.head = e) : this.commit(e));
	}
	extend(e, t) {
		this.anchor ??= e, this.head = t;
	}
	follow(e) {
		this.anchor !== null && (this.head = e);
	}
	commit(e = this.head) {
		if (this.anchor === null) return !1;
		let t = Math.min(this.anchor, e), n = Math.max(this.anchor, e);
		return this.cancel(), n > t && this.apply(t, n), !0;
	}
	cancel() {
		let e = this.anchor !== null;
		return this.anchor = null, this.down = null, this.moved = !1, e;
	}
};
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
			tone: e.tone || "neutral"
		});
	}
	return t;
}
var u = (e) => e === "neutral" ? "var(--bk-chart-reference)" : `var(--bk-${e}-text)`;
function d(e) {
	let t = Infinity, n = -Infinity;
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
function p(t, c, l) {
	let d = [], f = [], p = [], m = (e, t, n) => {
		let r = o(e, c.fs, c.font), i = n ? t - 4 - r : t + 4, a = i + r, s = 0;
		for (; (p[s] ?? []).some(([e, t]) => i < t + 4 && a > e - 4);) s++;
		return (p[s] ??= []).push([i, a]), {
			y: c.y0 + c.fs + s * (c.fs + 4),
			flip: n
		};
	};
	for (let p of t) {
		let t = r({ "--_bk-chart-c": u(p.tone) }), h = p.label || (p.axis === "value" && p.value !== void 0 ? i(l, "chartReference") : ""), g, _;
		if (p.axis === "value") {
			let e = s(p.value ?? p.from), t = s(p.value ?? p.to);
			if (e === null || t === null) continue;
			g = c.value(e), _ = c.value(t);
		} else {
			let e = c.span(p.value ?? p.from), t = c.span(p.value ?? p.to);
			if (!e || !t) continue;
			g = p.value === void 0 ? Math.min(e[0], t[0]) : (e[0] + e[1]) / 2, _ = p.value === void 0 ? Math.max(e[1], t[1]) : g;
		}
		let v = Math.min(g, _), y = Math.max(g, _), b = p.axis === "value" ? c.vertical : !c.vertical, [x, S] = b ? [c.y0, c.y1] : [c.x0, c.x1];
		if (y < x - .5 || v > S + .5) continue;
		let C = Math.max(x, v), w = Math.min(S, y);
		if (p.value !== void 0) {
			let r = Math.round((v + y) / 2) + .5;
			if (b) {
				let i = a(p.axis === "value" ? `${h} ${c.fmt(s(p.value))}`.trim() : h, c.x1 - c.x0 - c.inset, c.fs, c.font);
				f.push(e`<g style=${t}><line class="mark-line" x1=${c.x0} x2=${c.x1} y1=${r} y2=${r}></line>
          ${i ? e`<text class="mark-label" x=${c.x1 - c.inset} y=${r - c.inset - 2} text-anchor="end">${i}</text>` : n}</g>`);
			} else {
				let i = h ? a(h, c.x1 - c.x0, c.fs, c.font) : "", s = r + 8 + o(i, c.fs, c.font) > c.x1, l = i ? m(i, r, s) : null;
				f.push(e`<g style=${t}><line class="mark-line" x1=${r} x2=${r} y1=${c.y0} y2=${c.y1}></line>
          ${l ? e`<text class="mark-label" x=${s ? r - 4 : r + 4} y=${l.y} text-anchor=${s ? "end" : "start"}>${i}</text>` : n}</g>`);
			}
		} else if (b) d.push(e`<g style=${t}><rect class="mark-band" x=${c.x0} y=${C} width=${c.x1 - c.x0} height=${Math.max(1, w - C)}></rect>
        ${h ? e`<text class="mark-label" x=${c.x1 - c.inset} y=${C + c.fs + c.inset} text-anchor="end">${a(h, c.x1 - c.x0 - 2 * c.inset, c.fs, c.font)}</text>` : n}</g>`);
		else {
			let r = h ? a(h, Math.max(0, w - C - 8), c.fs, c.font) : "", i = r ? m(r, C, !1) : null;
			d.push(e`<g style=${t}><rect class="mark-band" x=${C} y=${c.y0} width=${Math.max(1, w - C)} height=${c.y1 - c.y0}></rect>
        ${i ? e`<text class="mark-label" x=${C + 4} y=${i.y}>${r}</text>` : n}</g>`);
		}
	}
	return {
		back: d,
		front: f
	};
}
var m = t`
  .mark-line { stroke: var(--_bk-chart-c); stroke-width: 1; stroke-dasharray: 4 3; shape-rendering: crispEdges; }
  .mark-band { fill: var(--_bk-chart-c); opacity: var(--bk-chart-band-opacity); stroke: none; }
  .mark-label { fill: var(--_bk-chart-c); paint-order: stroke; stroke: var(--bk-chart-surface); stroke-width: 3px; stroke-linejoin: round; }
  @media (forced-colors: active) {
    .mark-line { stroke: GrayText; } .mark-band { fill: GrayText; } .mark-label { fill: CanvasText; stroke: Canvas; }
  }
`;
export { p as a, l as i, m as n, c as o, f as r, d as t };
