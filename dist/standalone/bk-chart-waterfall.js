import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/style-map-BYZZXTL2.js";
import { c, l, t as s } from "./chunks/i18n-PfFKELlG.js";
import { r as u } from "./chunks/chart-tokens-DCSknDEU.js";
import { t as o } from "./chunks/i18n-BwRPzBYY.js";
import { a } from "./chunks/scale-OaxuIBya.js";
import { t as d } from "./chunks/define-WfZfIn-y.js";
import { n as f } from "./chunks/events-CslF_ewR.js";
import { C as p, t as m } from "./chunks/styles-BFPFCrrC.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./chunks/arrow-right-D7mIa3R6.js";
import "./chunks/description-f66FNSjr.js";
// dist/components/bk-chart-waterfall.js
l("en", "components/bk-chart-waterfall", {
	chartNoData: "No data",
	waterfallDuration: "Duration",
	waterfallRange: "from {from} to {to}",
	waterfallStep: "Step",
	waterfallTime: "Time"
}), c("components/bk-chart-waterfall", { de: () => import("./chunks/bk-chart-waterfall-2k3bTtqe.js") }), u();
var h = class extends n {
	static properties = {
		spans: { attribute: !1 },
		label: {},
		selected: { reflect: !0 },
		closed: { state: !0 },
		focusId: { state: !0 }
	};
	rows = [];
	visible = [];
	i18n = new s(this);
	constructor() {
		super(), this.spans = [], this.closed = /* @__PURE__ */ new Set();
	}
	static styles = [
		m,
		p,
		r`
    :host {
      display: block; min-width: 0; container-type: inline-size;
      --_bk-chart-waterfall-pad: var(--bk-row-pad);
      font-size: var(--bk-type-small); color: var(--bk-text);
      --_bk-wf-label: var(--bk-chart-waterfall-label-color, var(--bk-chart-label, var(--bk-text-muted)));
    }
    .grid {
      display: grid; column-gap: var(--bk-chart-waterfall-gap, var(--bk-space-3));
      grid-template-columns: var(--bk-chart-waterfall-name-width, minmax(8rem, 30%)) minmax(0, 1fr) auto;
    }
    .row {
      display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center;
      padding: var(--_bk-chart-waterfall-pad) var(--bk-row-pad-inline); border-radius: var(--bk-radius-row, var(--bk-radius-sm));
    }
    .row + .row { border-block-start: var(--bk-chart-waterfall-divider, var(--bk-border-width) solid var(--bk-line)); }
    .span { cursor: pointer; }
    @media (hover: hover) { .span:hover { background: var(--bk-hover); } }
    .span:focus { outline: none; }
    .span:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .span[aria-selected="true"] { background: var(--bk-chart-waterfall-selected-bg, var(--bk-selected)); }
    .head { padding-block: var(--bk-space-1); color: var(--_bk-wf-label); font-size: var(--bk-text-xs); }
    .name { display: flex; align-items: center; gap: var(--bk-space-1); min-width: 0; padding-inline-start: calc(var(--_bk-chart-waterfall-level) * var(--bk-chart-waterfall-indent, var(--bk-space-4))); }
    .toggle {
      flex: none; display: inline-grid; place-items: center; inline-size: var(--bk-icon-sm); block-size: var(--bk-icon-sm);
      color: var(--bk-text-faint); --bk-icon-size: var(--bk-icon-sm); transition: rotate var(--bk-duration-fast) var(--bk-ease);
    }
    .toggle.open { rotate: 90deg; }
    :host(:dir(rtl)) .toggle { scale: -1 1; }
    :host(:dir(rtl)) .toggle.open { rotate: -90deg; }
    .toggle.leaf { visibility: hidden; }
    .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .description { color: var(--bk-text-muted); margin-inline-start: var(--bk-space-1); }
    /* The time lines: one hairline at each tick, drawn as a background so a row costs no extra nodes. */
    .track {
      position: relative; block-size: max(var(--bk-chart-waterfall-bar-height, var(--bk-chart-segment-thin)), 1lh);
      background: repeating-linear-gradient(to right, var(--bk-chart-waterfall-grid, var(--bk-chart-grid, var(--bk-line))) 0 var(--bk-border-width), transparent var(--bk-border-width) var(--_bk-chart-waterfall-step));
    }
    :host(:dir(rtl)) .track { background: repeating-linear-gradient(to left, var(--bk-chart-waterfall-grid, var(--bk-chart-grid, var(--bk-line))) 0 var(--bk-border-width), transparent var(--bk-border-width) var(--_bk-chart-waterfall-step)); }
    .bar {
      position: absolute; inset-block: 0; margin-block: auto; block-size: var(--bk-chart-waterfall-bar-height, var(--bk-chart-segment-thin));
      inset-inline-start: var(--_bk-chart-waterfall-from); inline-size: max(var(--_bk-chart-waterfall-width), var(--bk-border-width));
      border-radius: var(--bk-chart-waterfall-bar-radius, var(--bk-radius-xs)); background: var(--_bk-wf-color, var(--bk-chart-waterfall-bar, var(--bk-chart-single)));
    }
    .ticks { display: block; position: relative; block-size: 1lh; }
    .tick { position: absolute; inset-inline-start: var(--_bk-chart-waterfall-at); translate: -50% 0; white-space: nowrap; font-variant-numeric: tabular-nums; }
    :host(:dir(rtl)) .tick { translate: 50% 0; }
    .tick:first-child { translate: 0 0; }
    .tick:last-child { translate: -100% 0; }
    :host(:dir(rtl)) .tick:last-child { translate: 100% 0; }
    .duration { text-align: end; white-space: nowrap; font-variant-numeric: tabular-nums; color: var(--_bk-wf-label); }
    .empty { grid-column: 1 / -1; padding: var(--_bk-chart-waterfall-pad) var(--bk-row-pad-inline); color: var(--bk-text-muted); }
    /* Narrow: the time lines give way to the bar alone (thresholds can't be tokens). */
    @container (max-width: 24rem) { .grid { grid-template-columns: minmax(0, 1fr) minmax(4rem, 1fr) auto; } .description { display: none; } }
    @media (forced-colors: active) {
      .bar { background: CanvasText; }
      .span[aria-selected="true"] { outline: var(--bk-border-width) solid Highlight; }
    }
  `
	];
	willUpdate(e) {
		if (e.has("spans")) {
			let e = (this.spans ?? []).filter((e) => e && Number.isFinite(e.start) && Number.isFinite(e.end)), t = new Set(e.map((e) => e.id)), n = /* @__PURE__ */ new Map();
			for (let r of e) {
				let e = r.parent && t.has(r.parent) && r.parent !== r.id ? r.parent : void 0;
				n.has(e) || n.set(e, []), n.get(e).push(r);
			}
			let r = [], i = /* @__PURE__ */ new Set(), c = (e, t) => {
				let l = n.get(e) ?? [];
				l.forEach((s, u) => {
					i.has(s.id) || (i.add(s.id), r.push({
						span: s,
						level: t,
						children: n.get(s.id)?.length ?? 0,
						posinset: u + 1,
						setsize: l.length,
						parent: e
					}), c(s.id, t + 1));
				});
			};
			c(void 0, 1), this.rows = r;
		}
		let t = /* @__PURE__ */ new Set();
		this.visible = this.rows.filter((e) => e.parent && (t.has(e.parent) || this.closed.has(e.parent)) ? (t.add(e.span.id), !1) : !0), this.visible.some((e) => e.span.id === this.focusId) || (this.focusId = this.visible.find((e) => e.span.id === this.selected)?.span.id ?? this.visible[0]?.span.id);
	}
	duration(e) {
		let t = e >= 1e3;
		return new Intl.NumberFormat(this.i18n.locale, {
			style: "unit",
			unit: t ? "second" : "millisecond",
			unitDisplay: "short",
			maximumFractionDigits: t ? e >= 1e4 ? 0 : 1 : 0
		}).format(t ? e / 1e3 : e);
	}
	toggle(e, t) {
		let n = new Set(this.closed), r = !n.has(e);
		(t ?? !r) !== r && (r ? n.add(e) : n.delete(e), this.closed = n);
	}
	select(e) {
		this.selected = e.span.id, this.focusId = e.span.id, f(this, "select", { span: e.span });
	}
	moveTo(e) {
		e && (this.focusId = e, this.updateComplete.then(() => this.renderRoot.querySelector(`[data-id="${CSS.escape(e)}"]`)?.focus()));
	}
	onKeydown(e, t) {
		let n = this.visible, r = n.indexOf(t), i = getComputedStyle(this).direction === "rtl" ? {
			ArrowLeft: "ArrowRight",
			ArrowRight: "ArrowLeft"
		}[e.key] ?? e.key : e.key, c = t.children > 0 && !this.closed.has(t.span.id), l = !0;
		i === "ArrowDown" ? this.moveTo(n[r + 1]?.span.id) : i === "ArrowUp" ? this.moveTo(n[r - 1]?.span.id) : i === "Home" ? this.moveTo(n[0]?.span.id) : i === "End" ? this.moveTo(n[n.length - 1]?.span.id) : i === "ArrowRight" ? t.children && !c ? this.toggle(t.span.id, !0) : c && this.moveTo(n[r + 1]?.span.id) : i === "ArrowLeft" ? c ? this.toggle(t.span.id, !1) : this.moveTo(t.parent) : e.key === "Enter" || e.key === " " ? this.select(t) : l = !1, l && e.preventDefault();
	}
	render() {
		let n = this.visible, r = this.i18n.locale, c = Math.max(0, ...this.rows.map((e) => e.span.end)), l = a(0, c || 1, 5), s = l.max || 1, u = (e) => `${Math.max(0, e) / s * 100}%`;
		return e`<div class="grid" part="grid" role="treegrid" aria-label=${this.label ?? t} aria-readonly="true">
      <div class="row head" part="row" role="row">
        <span role="columnheader">${this.i18n.t("waterfallStep")}</span>
        <span role="columnheader"><span class="sr-only">${this.i18n.t("waterfallTime")}</span>
          <span class="ticks" aria-hidden="true">${l.ticks.map((t) => e`<span class="tick" style=${i({ "--_bk-chart-waterfall-at": u(t) })}>${this.duration(t)}</span>`)}</span></span>
        <span role="columnheader" class="duration">${this.i18n.t("waterfallDuration")}</span>
      </div>
      ${n.length ? n.map((n) => {
			let r = n.span, c = n.children > 0 && !this.closed.has(r.id), s = r.tone ? r.tone === "neutral" ? "var(--bk-neutral-solid)" : `var(--bk-${r.tone}-solid)` : void 0;
			return e`<div class="row span" part="row" role="row" data-id=${r.id} aria-level=${n.level} aria-posinset=${n.posinset} aria-setsize=${n.setsize}
            aria-expanded=${n.children ? String(c) : t} aria-selected=${String(this.selected === r.id)}
            tabindex=${this.focusId === r.id ? "0" : "-1"} @keydown=${(e) => this.onKeydown(e, n)}
            @click=${() => this.select(n)} @focus=${() => {
				this.focusId = r.id;
			}}>
          <span class="name" part="name" role="gridcell" style=${i({ "--_bk-chart-waterfall-level": String(n.level - 1) })}>
            <bk-icon class="toggle ${c ? "open" : ""} ${n.children ? "" : "leaf"}" name="arrow-right" aria-hidden="true"
              @click=${(e) => {
				n.children && (e.stopPropagation(), this.toggle(r.id));
			}}></bk-icon>
            <span class="text" title=${r.name}>${r.name}${r.description ? e`<span class="description">${r.description}</span>` : t}</span>
          </span>
          <span class="track" role="gridcell" style=${i({ "--_bk-chart-waterfall-step": u(l.step) })}>
            <span class="sr-only">${this.i18n.t("waterfallRange", {
				from: this.duration(r.start),
				to: this.duration(r.end)
			})}</span>
            <span class="bar" part="bar" aria-hidden="true" style=${i({
				"--_bk-chart-waterfall-from": u(r.start),
				"--_bk-chart-waterfall-width": u(r.end - r.start),
				"--_bk-wf-color": s
			})}></span>
          </span>
          <span class="duration" part="duration" role="gridcell">${this.duration(Math.max(0, r.end - r.start))}</span>
        </div>`;
		}) : e`<div class="empty" role="row"><span role="gridcell">${o(r, "chartNoData")}</span></div>`}
    </div>`;
	}
};
d("bk-chart-waterfall", h);
export { h as BkChartWaterfall };
