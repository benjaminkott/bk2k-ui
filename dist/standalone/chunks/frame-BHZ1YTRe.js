import "./tokens-B-dk20vn.js";
import "./directive-CwRgozUW.js";
import { a as e, n as t, s as n, u as r } from "./lit-CE6ENMV5.js";
import { r as i } from "./resolve-length-CwcuUiH_.js";
import { c as a } from "./define-DGRS8iyw.js";
import { t as o } from "./guard-Cd8hr6Ei.js";
import { t as s } from "./style-map-BYZZXTL2.js";
import { C, g, y } from "./styles-BzahBZEO.js";
import { t as d } from "./i18n-BoLYGHaZ.js";
import { a as f, n as p } from "./chart-tokens-Dj0XLP24.js";
import { c } from "./i18n-B_REup1t.js";
// dist/i18n/parts/en/charts/frame.js
c("en", "charts/frame", {
	chartNoData: "No data",
	chartShowChart: "Show as chart",
	chartShowTable: "Show as table",
	table: "Table"
});
// dist/charts/frame.js
var h = {
	barMax: 24,
	radius: 4,
	gap: 2,
	lineWidth: 2,
	marker: 8,
	ring: 2,
	hitMin: 24,
	bubbleMax: 40,
	labelSize: 12,
	clear: 4,
	indicator: 2,
	font: "system-ui, sans-serif"
};
function l(e, t, n = 2) {
	return e.color ? e.color : n === 1 && e.slot === void 0 ? "var(--bk-chart-single)" : f((e.slot ?? t + 1) - 1);
}
function _(e, t) {
	if (e.color) return 0;
	let n = e.slot ?? t + 1;
	return n >= 1 && n <= p ? n : 0;
}
function v(e, t) {
	return e.color || e.slot !== void 0 || !e.tone ? l(e, t) : `var(--bk-${e.tone}-solid)`;
}
function u(e, t) {
	return !e.color && e.slot === void 0 && e.tone ? 0 : _(e, t);
}
function b(e, t, n) {
	if (e?.length) return e;
	let r = t?.[0];
	return r ? Object.keys(r).filter((e) => e !== n && x(r[e]) !== null).map((e) => ({
		key: e,
		label: e
	})) : [];
}
function x(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e == "string" && e.trim() !== "") {
		let t = Number(e);
		return Number.isFinite(t) ? t : null;
	}
	return null;
}
var S, m = /* @__PURE__ */ new Map();
function w(e, t, n, r = 400) {
	let i = `${r}|${t}|${n}|${e}`, a = m.get(i);
	if (a !== void 0) return a;
	if (S === void 0) try {
		S = typeof OffscreenCanvas < "u" ? new OffscreenCanvas(1, 1).getContext("2d") : document.createElement("canvas").getContext("2d");
	} catch {
		S = null;
	}
	if (S) {
		if (S.font = `${r} ${t}px ${n}`, a = S.measureText(e).width, !function(e) {
			try {
				return globalThis.document?.fonts?.check(e) ?? !0;
			} catch {
				return !0;
			}
		}(S.font)) return a;
	} else a = e.length * t * .6;
	return m.size > 5e3 && m.clear(), m.set(i, a), a;
}
function T(e, t, n, r) {
	if (w(e, n, r) <= t) return e;
	let i = 0, a = e.length;
	for (; i < a;) {
		let o = i + a + 1 >> 1;
		w(e.slice(0, o) + "…", n, r) <= t ? i = o : a = o - 1;
	}
	return i ? e.slice(0, i) + "…" : "";
}
function E(e, t, n, r, i, a) {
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
function D(e, t, n, r, i) {
	if (n <= 0 || r <= 0) return "";
	let a = Math.max(0, Math.min(i, n / 2, r / 2));
	return `M${e + a},${t}H${e + n - a}Q${e + n},${t} ${e + n},${t + a}V${t + r - a}Q${e + n},${t + r} ${e + n - a},${t + r}H${e + a}Q${e},${t + r} ${e},${t + r - a}V${t + a}Q${e},${t} ${e + a},${t}Z`;
}
var O = class {
	ownHeight;
	width = 0;
	height = 0;
	specs = h;
	tooltip = null;
	extra = {};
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
	extraTokens;
	constructor(e, t = ".plot", n = {}, r = () => !1) {
		this.ownHeight = r, this.host = e, this.selector = t, this.extraTokens = n, this.extra = { ...n };
		let i = e.requestUpdate;
		e.requestUpdate = (...t) => {
			this.quiet || this.kept.clear(), i.apply(e, t);
		}, e.addController(this);
	}
	kept = /* @__PURE__ */ new Map();
	quiet = !1;
	repaint() {
		this.quiet = !0;
		try {
			this.host.requestUpdate();
		} finally {
			this.quiet = !1;
		}
	}
	keep(e, t) {
		return this.kept.has(e) || this.kept.set(e, t()), this.kept.get(e);
	}
	hostUpdated() {
		let e = this.host.renderRoot.querySelector(this.selector);
		e !== this.el && (this.ro ??= a((e) => this.resized(e)), this.el && this.ro.unobserve(this.el), this.el = e, e && this.ro.observe(e));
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
		globalThis.document?.fonts?.removeEventListener("loadingdone", this.fontsLoaded), this.ro?.disconnect(), this.el = void 0, this.tooltip = null, this.syncEscape();
	}
	fontsLoaded = () => this.host.requestUpdate();
	resized(e) {
		let t = e[e.length - 1].contentRect, n = Math.round(t.width), r = Math.round(t.height);
		if (n === this.width && r === this.height) return;
		let i = n === this.width && this.ownHeight();
		this.width = n, this.height = r, (!i || this.el?.querySelector("text.empty")) && (this.readSpecs(), this.host.requestUpdate());
	}
	readSpecs() {
		let e = i(this.host, {
			"--bk-chart-bar-max": 24,
			"--bk-chart-bar-radius": 4,
			"--bk-chart-surface-gap": 2,
			"--bk-chart-line-width": 2,
			"--bk-chart-marker-size": 8,
			"--bk-chart-ring": 2,
			"--bk-chart-hit-min": 24,
			"--bk-chart-bubble-max": 40,
			"--bk-chart-label-size": 12,
			"--bk-space-1": 4,
			"--bk-indicator-width": 2,
			"--bk-chart-indicator-width": NaN,
			...this.extraTokens
		}), t = getComputedStyle(this.host);
		this.specs = {
			barMax: e["--bk-chart-bar-max"],
			radius: e["--bk-chart-bar-radius"],
			gap: e["--bk-chart-surface-gap"],
			lineWidth: e["--bk-chart-line-width"],
			marker: e["--bk-chart-marker-size"],
			ring: e["--bk-chart-ring"],
			hitMin: e["--bk-chart-hit-min"],
			bubbleMax: e["--bk-chart-bubble-max"],
			labelSize: e["--bk-chart-label-size"] || parseFloat(t.fontSize) * .85,
			clear: e["--bk-space-1"],
			indicator: Math.max(1, e["--bk-chart-indicator-width"] || e["--bk-indicator-width"]),
			font: t.fontFamily || h.font
		}, this.extra = Object.fromEntries(Object.keys(this.extraTokens).map((t) => [t, e[t]]));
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
		this.tooltip = e, this.syncEscape(), this.repaint();
	}
	hideTooltip() {
		this.tooltip && (this.tooltip = null, this.syncEscape(), this.repaint());
	}
	onEscape = (e) => {
		e.key === "Escape" && this.hideTooltip();
	};
	escapeOn = !1;
	syncEscape() {
		let e = !!this.tooltip;
		e !== this.escapeOn && (this.escapeOn = e, e ? document.addEventListener("keydown", this.onEscape) : document.removeEventListener("keydown", this.onEscape));
	}
	renderTooltip() {
		let n = this.tooltip, r = this.tipPos, i = r.beside ? r.align === "end" ? "calc(-100% - 12px)" : "12px" : r.align === "start" ? "-12px" : r.align === "end" ? "calc(-100% + 12px)" : "-50%", a = r.beside ? "0" : r.below ? "12px" : "calc(-100% - 12px)", o = {
			left: `${r.left}px`,
			top: `${r.top}px`,
			transform: `translate(${i}, ${a})`
		};
		return e`<div class="tip" part="tooltip" popover="manual" aria-hidden="true" style=${s(o)}>
      ${n ? e`<div class="tip-title">${n.title}</div>
        ${n.rows.map((n) => e`<div class="tip-row ${n.active ? "active" : ""}">
          ${n.color ? e`<span class="key ${n.marker ?? "line"}" style=${s({ "--_bk-chart-c": n.color })}></span>` : t}
          <span class="tip-value">${n.value}</span><span class="tip-label">${n.label}</span>
        </div>`)}` : t}
    </div>`;
	}
};
function k(n, r) {
	let i = e`<table class=${r ? t : "data"} part=${r ? t : "table"}>
    <caption class=${r ? t : "sr-only"}>${n.caption}</caption>
    <thead><tr>${n.columns.map((t, n) => e`<th scope="col" class=${n ? "num" : ""}>${t}</th>`)}</tr></thead>
    <tbody>${n.rows.map((t) => e`<tr>${t.map((t, n) => n ? e`<td class="num">${t}</td>` : e`<th scope="row">${t}</th>`)}</tr>`)}</tbody>
  </table>`;
	return r ? e`<div class="sr-only">${i}</div>` : i;
}
function A(t, n, r) {
	return e`<div class="plot" part="plot"><svg width=${n} height=${r} aria-hidden="true">
    <text class="empty" x=${n / 2} y=${r / 2} text-anchor="middle">${d(t, "chartNoData")}</text></svg></div>`;
}
function j(n) {
	let r = !n.bare && (n.heading || n.description), i = n.heading ? n.level ? e`<div class="heading" id="heading" role="heading" aria-level=${n.level} part="heading">${n.heading}</div>` : e`<div class="heading" id="heading" part="heading">${n.heading}</div>` : t, a = n.bare ? t : e`<button type="button" class="toggle interactive" part="toggle" @click=${n.onToggle}>
    ${d(n.locale, n.table ? "chartShowChart" : "chartShowTable")}</button>`, s = r && !!n.heading, C = s ? void 0 : n.label || n.heading;
	return e`<figure part="figure" aria-labelledby=${s ? "heading" : t} aria-label=${C || t}
    aria-describedby=${[r && n.description ? "description" : "", n.summary ? "summary" : ""].filter(Boolean).join(" ") || t}>
    ${r ? e`<div class="head">
      <div class="titles">${i}${n.description ? e`<p class="description" id="description" part="description">${n.description}</p>` : t}</div>
      ${a}
    </div>` : t}
    ${n.tools ?? t}
    ${n.table ? k(n.model, !1) : e`${n.legend ?? t}${n.plot}${o([n.model], () => k(n.model, !0))}`}
    ${n.summary ? e`<p class=${n.showSummary ? "summary" : "sr-only"} id="summary" part=${n.showSummary ? "summary" : t}>${n.summary}</p>` : t}
    ${n.status === void 0 ? t : e`<div class="sr-only" role="status">${n.status}</div>`}
    ${n.tooltip ?? t}
  </figure>`;
}
var M = () => n`<defs aria-hidden="true">${[
	2,
	3,
	4,
	5,
	6,
	7,
	8
].map((e) => {
	let t = [
		0,
		0,
		4,
		4,
		6,
		6,
		8,
		8,
		3
	][e], r = e % 2 ? 135 : 45;
	return n`<pattern id="bk-tex-${e}" width=${t} height=${t} patternUnits="userSpaceOnUse" patternTransform="rotate(${r})">
    <rect class="tex-bg" width=${t} height=${t}></rect><line class="tex-line" x1="0" y1="0" x2="0" y2=${t}></line></pattern>`;
})}</defs>`, N = [
	C,
	y,
	r`
  :host { display: block; min-width: 0; color: var(--bk-text); }
  figure { margin: 0; display: grid; gap: var(--bk-chart-gap, var(--bk-space-3)); min-width: 0; }
  .head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--bk-space-3); min-width: 0; }
  .titles { display: grid; gap: var(--bk-space-0); min-width: 0; }
  /* The heading has the type of a card heading: a chart in a card reads like the card next to it. */
  .heading {
    font-size: var(--bk-chart-heading-size, var(--bk-type-lead));
    font-weight: var(--bk-chart-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); ${g}
    line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading); color: var(--bk-chart-heading-color, var(--bk-text));
  }
  .description { margin: 0; font-size: var(--bk-type-small); color: var(--bk-chart-description-color, var(--bk-text-muted)); line-height: var(--bk-line-height-body); }
  .summary { margin: 0; font-size: var(--bk-type-small); color: var(--bk-chart-summary-color, var(--bk-text-muted)); line-height: var(--bk-line-height-body); }
  .tools { display: flex; justify-content: flex-end; }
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
  .mark { fill: var(--_bk-chart-c); transition: fill var(--bk-duration-fast); }
  .mark.hot { fill: oklch(from var(--_bk-chart-c) calc(l + 0.07) c h); }
  .hit { fill: transparent; outline: none; cursor: default; }
  .hit:focus-visible { stroke: none; } /* a .ring drawn around the focused mark shows focus */
  .ring { fill: none; stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); pointer-events: none; }
  .empty { fill: var(--bk-text-muted); }
  .tex-bg { fill: Canvas; } .tex-line { stroke: CanvasText; stroke-width: 1.5; }

  table.data { width: 100%; border-collapse: collapse; font-size: var(--bk-type-small); }
  table.data th, table.data td {
    text-align: start; padding: var(--bk-space-1) var(--bk-space-2);
    border-bottom: var(--bk-border-width) solid var(--bk-line); font-weight: var(--bk-weight-regular);
  }
  /* Like bk-table: lines separate the rows, the last row has none (the container gives the end). */
  table.data tbody tr:last-child > * { border-bottom: 0; }
  table.data thead th { color: var(--bk-text-muted); font-weight: var(--bk-weight-medium); }
  table.data .num { text-align: end; font-variant-numeric: tabular-nums; }

  .tip {
    position: fixed; inset: auto; margin: 0; pointer-events: none; z-index: var(--bk-z-dropdown);
    min-width: max-content; max-width: var(--bk-chart-tooltip-max-width, var(--bk-popup-width-md));
    padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--bk-radius-md);
    background: var(--bk-chart-tooltip-bg, var(--bk-layer-overlay-bg)); color: var(--bk-text);
    border: var(--bk-border-width) solid var(--bk-chart-tooltip-border, var(--bk-layer-overlay-border));
    box-shadow: var(--bk-chart-tooltip-shadow, var(--bk-layer-overlay-shadow));
    font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight);
  }
  .tip:not(:popover-open) { display: none; }
  .tip-title { color: var(--bk-text-muted); margin-bottom: var(--bk-space-1); }
  .tip-row { display: flex; align-items: center; gap: var(--bk-space-1-5); padding-block: var(--bk-space-0); }
  .tip-value { font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; color: var(--bk-text); }
  .tip-label { color: var(--bk-text-muted); }
  .tip-row.active .tip-label { color: var(--bk-text); }
  .key { flex: none; display: inline-block; width: var(--bk-space-3); background: var(--_bk-chart-c); }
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
export { b as a, v as c, j as d, D as f, M as h, T as i, u as l, _ as m, E as n, w as o, l as p, N as r, x as s, O as t, A as u };
