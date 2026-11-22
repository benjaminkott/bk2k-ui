import { d as e, f as t, l as n, o as r } from "./define-DuHOzgPA.js";
import { t as i } from "./style-map-DHxavLGf.js";
import { p as a, u as o } from "./styles-DGcyDZbc.js";
import { o as s, r as c, t as l } from "./i18n-B8J8SuG6.js";
// dist/charts/frame.js
var u = {
	barMax: 24,
	radius: 4,
	gap: 2,
	lineWidth: 2,
	marker: 8,
	ring: 2,
	hitMin: 24,
	labelSize: 12,
	font: "system-ui, sans-serif"
};
function d(e, t, n = 2) {
	return e.color ? e.color : n === 1 && e.slot === void 0 ? "var(--bk-chart-single)" : s((e.slot ?? t + 1) - 1);
}
function f(e, t) {
	if (e.color) return 0;
	let n = e.slot ?? t + 1;
	return n >= 1 && n <= c ? n : 0;
}
function p(e, t, n) {
	if (e?.length) return e;
	let r = t?.[0];
	return r ? Object.keys(r).filter((e) => e !== n && m(r[e]) !== null).map((e) => ({
		key: e,
		label: e
	})) : [];
}
function m(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		return Number.isFinite(t) ? t : null;
	}
	return null;
}
var h, g = /* @__PURE__ */ new Map();
function _(e) {
	try {
		return globalThis.document?.fonts?.check(e) ?? !0;
	} catch {
		return !0;
	}
}
function v(e, t, n, r = 400) {
	let i = `${r}|${t}|${n}|${e}`, a = g.get(i);
	if (a !== void 0) return a;
	if (h === void 0) try {
		h = typeof OffscreenCanvas < "u" ? new OffscreenCanvas(1, 1).getContext("2d") : document.createElement("canvas").getContext("2d");
	} catch {
		h = null;
	}
	if (h) {
		if (h.font = `${r} ${t}px ${n}`, a = h.measureText(e).width, !_(h.font)) return a;
	} else a = e.length * t * .6;
	return g.size > 5e3 && g.clear(), g.set(i, a), a;
}
function y(e, t, n, r) {
	if (v(e, n, r) <= t) return e;
	let i = 0, a = e.length;
	for (; i < a;) {
		let o = i + a + 1 >> 1;
		v(e.slice(0, o) + "…", n, r) <= t ? i = o : a = o - 1;
	}
	return i ? e.slice(0, i) + "…" : "";
}
function b(e, t, n, r, i, a) {
	if (n <= 0 || r <= 0) return "";
	let o = a === "none" ? 0 : Math.max(0, Math.min(i, a === "top" || a === "bottom" ? Math.min(n / 2, r) : Math.min(r / 2, n)));
	if (!o) return `M${e},${t}h${n}v${r}h${-n}Z`;
	switch (a) {
		case "top": return `M${e},${t + r}V${t + o}Q${e},${t} ${e + o},${t}H${e + n - o}Q${e + n},${t} ${e + n},${t + o}V${t + r}Z`;
		case "bottom": return `M${e},${t}H${e + n}V${t + r - o}Q${e + n},${t + r} ${e + n - o},${t + r}H${e + o}Q${e},${t + r} ${e},${t + r - o}Z`;
		case "right": return `M${e},${t}H${e + n - o}Q${e + n},${t} ${e + n},${t + o}V${t + r - o}Q${e + n},${t + r} ${e + n - o},${t + r}H${e}Z`;
		default: return `M${e + n},${t}V${t + r}H${e + o}Q${e},${t + r} ${e},${t + r - o}V${t + o}Q${e},${t} ${e + o},${t}Z`;
	}
}
function x(e, t, n, r, i) {
	if (n <= 0 || r <= 0) return "";
	let a = Math.max(0, Math.min(i, n / 2, r / 2));
	return `M${e + a},${t}H${e + n - a}Q${e + n},${t} ${e + n},${t + a}V${t + r - a}Q${e + n},${t + r} ${e + n - a},${t + r}H${e + a}Q${e},${t + r} ${e},${t + r - a}V${t + a}Q${e},${t} ${e + a},${t}Z`;
}
var S = class {
	width = 0;
	height = 0;
	specs = u;
	tooltip = null;
	ro;
	el;
	tipPos = {
		left: 0,
		top: 0,
		below: !1,
		beside: !1,
		align: "center"
	};
	host;
	selector;
	constructor(e, t = ".plot") {
		this.host = e, this.selector = t, e.addController(this);
	}
	hostUpdated() {
		let e = this.host.renderRoot.querySelector(this.selector);
		e !== this.el && (this.ro ??= new ResizeObserver((e) => this.resized(e)), this.el && this.ro.unobserve(this.el), this.el = e, e && this.ro.observe(e));
		let t = this.host.renderRoot.querySelector(".tip");
		if (t?.showPopover) {
			let e = t.matches(":popover-open");
			this.tooltip && !e ? t.showPopover() : !this.tooltip && e && t.hidePopover();
		}
	}
	hostConnected() {
		globalThis.document?.fonts?.addEventListener("loadingdone", this.fontsLoaded);
	}
	hostDisconnected() {
		globalThis.document?.fonts?.removeEventListener("loadingdone", this.fontsLoaded), this.ro?.disconnect(), this.el = void 0, this.tooltip = null;
	}
	fontsLoaded = () => this.host.requestUpdate();
	resized(e) {
		let t = e[e.length - 1].contentRect, n = Math.round(t.width), r = Math.round(t.height);
		(n !== this.width || r !== this.height) && (this.width = n, this.height = r, this.readSpecs(), this.host.requestUpdate());
	}
	readSpecs() {
		let e = getComputedStyle(this.host), t = document.createElement("span");
		t.style.cssText = "position: absolute; visibility: hidden; pointer-events: none", (this.host.renderRoot ?? this.host).appendChild(t);
		let n = getComputedStyle(t), r = (e, r) => {
			t.style.marginLeft = `var(${e}, -1e6px)`;
			let i = parseFloat(n.marginLeft);
			return Number.isFinite(i) && i > -1e6 ? i : r;
		};
		this.specs = {
			barMax: r("--bk-chart-bar-max", 24),
			radius: r("--bk-chart-bar-radius", 4),
			gap: r("--bk-chart-surface-gap", 2),
			lineWidth: r("--bk-chart-line-width", 2),
			marker: r("--bk-chart-marker-size", 8),
			ring: r("--bk-chart-ring", 2),
			hitMin: r("--bk-chart-hit-min", 24),
			labelSize: r("--bk-chart-label-size", 12) || parseFloat(e.fontSize) * .85,
			font: e.fontFamily || u.font
		}, t.remove();
	}
	showTooltip(e) {
		if (e && this.el) {
			let t = this.el.getBoundingClientRect(), n = t.left + e.x, r = t.top + e.y, i = document.documentElement.clientWidth, a = e.placement === "beside";
			this.tipPos = {
				left: n,
				top: r,
				below: r < 96,
				beside: a,
				align: a ? n > i - 240 ? "end" : "start" : n < 120 ? "start" : n > i - 120 ? "end" : "center"
			};
		}
		this.tooltip = e, this.host.requestUpdate();
	}
	hideTooltip() {
		this.tooltip && (this.tooltip = null, this.host.requestUpdate());
	}
	renderTooltip() {
		let e = this.tooltip, t = this.tipPos, a = t.beside ? t.align === "end" ? "calc(-100% - 12px)" : "12px" : t.align === "start" ? "-12px" : t.align === "end" ? "calc(-100% + 12px)" : "-50%", o = t.beside ? "0" : t.below ? "12px" : "calc(-100% - 12px)", s = {
			left: `${t.left}px`,
			top: `${t.top}px`,
			transform: `translate(${a}, ${o})`
		};
		return n`<div class="tip" part="tooltip" popover="manual" aria-hidden="true" style=${i(s)}>
      ${e ? n`<div class="tip-title">${e.title}</div>
        ${e.rows.map((e) => n`<div class="tip-row ${e.active ? "active" : ""}">
          ${e.color ? n`<span class="key ${e.marker ?? "line"}" style=${i({ "--_c": e.color })}></span>` : r}
          <span class="tip-value">${e.value}</span><span class="tip-label">${e.label}</span>
        </div>`)}` : r}
    </div>`;
	}
};
function C(e, t) {
	return n`<table class=${t ? "sr-only" : "data"} part=${t ? r : "table"}>
    <caption class=${t ? r : "sr-only"}>${e.caption}</caption>
    <thead><tr>${e.columns.map((e, t) => n`<th scope="col" class=${t ? "num" : ""}>${e}</th>`)}</tr></thead>
    <tbody>${e.rows.map((e) => n`<tr>${e.map((e, t) => t ? n`<td class="num">${e}</td>` : n`<th scope="row">${e}</th>`)}</tr>`)}</tbody>
  </table>`;
}
function w(e, t, r) {
	return n`<div class="plot" part="plot"><svg width=${t} height=${r} aria-hidden="true">
    <text class="empty" x=${t / 2} y=${r / 2} text-anchor="middle">${l(e, "chartNoData")}</text></svg></div>`;
}
function T(e) {
	let t = !e.bare && (e.heading || e.description), i = e.heading ? e.level ? n`<div class="heading" id="heading" role="heading" aria-level=${e.level} part="heading">${e.heading}</div>` : n`<div class="heading" id="heading" part="heading">${e.heading}</div>` : r, a = e.bare ? r : n`<button type="button" class="toggle interactive" part="toggle" @click=${e.onToggle}>
    ${l(e.locale, e.table ? "chartShowChart" : "chartShowTable")}</button>`, o = t && !!e.heading, s = o ? void 0 : e.label || e.heading;
	return n`<figure part="figure" aria-labelledby=${o ? "heading" : r} aria-label=${s || r}
    aria-describedby=${t && e.description ? "description" : r}>
    ${t ? n`<div class="head">
      <div class="titles">${i}${e.description ? n`<p class="description" id="description" part="description">${e.description}</p>` : r}</div>
      ${a}
    </div>` : r}
    ${e.table ? C(e.model, !1) : n`${e.legend ?? r}${e.plot}${C(e.model, !0)}`}
    ${e.tooltip ?? r}
  </figure>`;
}
var E = () => e`<defs aria-hidden="true">${[
	2,
	3,
	4,
	5,
	6,
	7,
	8
].map((t) => {
	let n = [
		0,
		0,
		4,
		4,
		6,
		6,
		8,
		8,
		3
	][t], r = t % 2 ? 135 : 45;
	return e`<pattern id="bk-tex-${t}" width=${n} height=${n} patternUnits="userSpaceOnUse" patternTransform="rotate(${r})">
    <rect class="tex-bg" width=${n} height=${n}></rect><line class="tex-line" x1="0" y1="0" x2="0" y2=${n}></line></pattern>`;
})}</defs>`, D = [
	a,
	o,
	t`
  :host { display: block; min-width: 0; color: var(--bk-text); }
  figure { margin: 0; display: grid; gap: var(--bk-chart-gap, var(--bk-space-3)); min-width: 0; }
  .head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--bk-space-3); min-width: 0; }
  .titles { display: grid; gap: var(--bk-space-0); min-width: 0; }
  /* The heading has the type of a card heading: a chart in a card reads like the card next to it. */
  .heading {
    font-size: var(--bk-chart-heading-size, var(--bk-type-lead));
    font-weight: var(--bk-chart-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); font-family: var(--bk-font-heading, inherit);
    line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading); color: var(--bk-chart-heading-color, var(--bk-text));
  }
  .description { margin: 0; font-size: var(--bk-type-small); color: var(--bk-chart-description-color, var(--bk-text-muted)); line-height: var(--bk-leading-body); }
  .toggle {
    flex: none; font: inherit; font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium);
    color: var(--bk-chart-toggle-color, var(--bk-link)); background: none; border: 0;
    min-height: var(--bk-chart-hit-min); padding: 0 var(--bk-space-2); border-radius: var(--bk-radius-sm);
  }
  .plot { position: relative; min-width: 0; }
  svg { display: block; overflow: visible; font-family: inherit; }
  svg text { font-size: var(--bk-chart-label-size); fill: var(--bk-chart-label); }
  .tick { font-variant-numeric: tabular-nums; }
  .value-label { fill: var(--bk-chart-value); font-variant-numeric: tabular-nums; }
  .grid { stroke: var(--bk-chart-grid); stroke-width: 1; shape-rendering: crispEdges; }
  .axis { stroke: var(--bk-chart-axis); stroke-width: 1; shape-rendering: crispEdges; }
  .mark { fill: var(--_c); transition: fill var(--bk-duration-fast); }
  .mark.hot { fill: oklch(from var(--_c) calc(l + 0.07) c h); }
  .hit { fill: transparent; outline: none; cursor: default; }
  .hit:focus-visible { stroke: none; } /* a .ring drawn around the focused mark shows focus */
  .ring { fill: none; stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); pointer-events: none; }
  .empty { fill: var(--bk-text-muted); }
  .tex-bg { fill: Canvas; } .tex-line { stroke: CanvasText; stroke-width: 1.5; }

  table.data { width: 100%; border-collapse: collapse; font-size: var(--bk-type-small); }
  table.data th, table.data td {
    text-align: start; padding: var(--bk-row-pad-compact) var(--bk-space-2);
    border-bottom: var(--bk-border-width) solid var(--bk-line); font-weight: var(--bk-weight-regular);
  }
  table.data thead th { color: var(--bk-text-muted); font-weight: var(--bk-weight-medium); }
  table.data .num { text-align: end; font-variant-numeric: tabular-nums; }

  .tip {
    position: fixed; inset: auto; margin: 0; pointer-events: none; z-index: var(--bk-z-dropdown);
    min-width: max-content; max-width: var(--bk-chart-tooltip-max-width, var(--bk-popup-width-md));
    padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--bk-radius-md);
    background: var(--bk-chart-tooltip-bg, var(--bk-layer-overlay-bg)); color: var(--bk-text);
    border: var(--bk-border-width) solid var(--bk-chart-tooltip-border, var(--bk-layer-overlay-border));
    box-shadow: var(--bk-chart-tooltip-shadow, var(--bk-layer-overlay-shadow));
    font-size: var(--bk-text-xs); line-height: var(--bk-leading-tight);
  }
  .tip:not(:popover-open) { display: none; }
  .tip-title { color: var(--bk-text-muted); margin-bottom: var(--bk-space-1); }
  .tip-row { display: flex; align-items: center; gap: var(--bk-space-1-5); padding-block: var(--bk-space-0); }
  .tip-value { font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; color: var(--bk-text); }
  .tip-label { color: var(--bk-text-muted); }
  .tip-row.active .tip-label { color: var(--bk-text); }
  .key { flex: none; display: inline-block; width: var(--bk-space-3); background: var(--_c); }
  .key.line { height: var(--bk-chart-line-width); border-radius: var(--bk-radius-full); }
  .key.rect { height: var(--bk-space-2-5); border-radius: var(--bk-space-0); }

  @media (forced-colors: active) {
    .mark, .mark.hot { fill: CanvasText; }
    .mark[data-slot="2"] { fill: url(#bk-tex-2); } .mark[data-slot="3"] { fill: url(#bk-tex-3); }
    .mark[data-slot="4"] { fill: url(#bk-tex-4); } .mark[data-slot="5"] { fill: url(#bk-tex-5); }
    .mark[data-slot="6"] { fill: url(#bk-tex-6); } .mark[data-slot="7"] { fill: url(#bk-tex-7); }
    .mark[data-slot="8"] { fill: url(#bk-tex-8); }
    .grid, .axis { stroke: GrayText; }
    svg text { fill: CanvasText; }
    .ring { stroke: Highlight; }
    .key { background: CanvasText; }
  }
`
];
export { p as a, w as c, d, f, y as i, T as l, b as n, v as o, E as p, D as r, m as s, S as t, x as u };
