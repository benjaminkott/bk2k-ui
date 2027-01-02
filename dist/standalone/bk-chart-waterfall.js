import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { B as e, X as t, _ as n, at as r, c, lt as f, nt as o, q as s, t as i } from "./chunks/base-BHYrK8c5.js";
import { t as l } from "./chunks/common-DByvcmBg.js";
import { T as u } from "./chunks/look-DOEVNJBy.js";
import { t as d } from "./chunks/i18n-BTuH5lqA.js";
import { a } from "./chunks/scale-OaxuIBya.js";
import { _ as p } from "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/components/bk-chart-waterfall.js
c("en", "components/bk-chart-waterfall", {
	chartNoData: "No data",
	waterfallDuration: "Duration",
	waterfallRange: "from {from} to {to}",
	waterfallStep: "Step",
	waterfallTime: "Time"
}), u();
var m = class extends t {
	static properties = {
		spans: { attribute: !1 },
		label: {},
		selected: { reflect: !0 },
		closed: { state: !0 },
		focusId: { state: !0 }
	};
	rows = [];
	visible = [];
	i18n = new i(this);
	constructor() {
		super(), this.spans = [], this.closed = /* @__PURE__ */ new Set();
	}
	static styles = [
		n,
		e,
		f`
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
			let r = [], c = /* @__PURE__ */ new Set(), f = (e, t) => {
				let o = n.get(e) ?? [];
				o.forEach((s, i) => {
					c.has(s.id) || (c.add(s.id), r.push({
						span: s,
						level: t,
						children: n.get(s.id)?.length ?? 0,
						posinset: i + 1,
						setsize: o.length,
						parent: e
					}), f(s.id, t + 1));
				});
			};
			f(void 0, 1), this.rows = r;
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
		this.selected = e.span.id, this.focusId = e.span.id, p(this, "select", { span: e.span });
	}
	moveTo(e) {
		e && (this.focusId = e, this.updateComplete.then(() => this.renderRoot.querySelector(`[data-id="${CSS.escape(e)}"]`)?.focus()));
	}
	onKeydown(e, t) {
		let n = this.visible, r = n.indexOf(t), c = getComputedStyle(this).direction === "rtl" ? {
			ArrowLeft: "ArrowRight",
			ArrowRight: "ArrowLeft"
		}[e.key] ?? e.key : e.key, f = t.children > 0 && !this.closed.has(t.span.id), o = !0;
		c === "ArrowDown" ? this.moveTo(n[r + 1]?.span.id) : c === "ArrowUp" ? this.moveTo(n[r - 1]?.span.id) : c === "Home" ? this.moveTo(n[0]?.span.id) : c === "End" ? this.moveTo(n[n.length - 1]?.span.id) : c === "ArrowRight" ? t.children && !f ? this.toggle(t.span.id, !0) : f && this.moveTo(n[r + 1]?.span.id) : c === "ArrowLeft" ? f ? this.toggle(t.span.id, !1) : this.moveTo(t.parent) : e.key === "Enter" || e.key === " " ? this.select(t) : o = !1, o && e.preventDefault();
	}
	render() {
		let e = this.visible, t = this.i18n.locale, n = Math.max(0, ...this.rows.map((e) => e.span.end)), c = a(0, n || 1, 5), f = c.max || 1, s = (e) => `${Math.max(0, e) / f * 100}%`;
		return r`<div class="grid" part="grid" role="treegrid" aria-label=${this.label ?? o} aria-readonly="true">
      <div class="row head" part="row" role="row">
        <span role="columnheader">${this.i18n.t("waterfallStep")}</span>
        <span role="columnheader"><span class="sr-only">${this.i18n.t("waterfallTime")}</span>
          <span class="ticks" aria-hidden="true">${c.ticks.map((e) => r`<span class="tick" style=${l({ "--_bk-chart-waterfall-at": s(e) })}>${this.duration(e)}</span>`)}</span></span>
        <span role="columnheader" class="duration">${this.i18n.t("waterfallDuration")}</span>
      </div>
      ${e.length ? e.map((e) => {
			let t = e.span, n = e.children > 0 && !this.closed.has(t.id), f = t.tone ? t.tone === "neutral" ? "var(--bk-neutral-solid)" : `var(--bk-${t.tone}-solid)` : void 0;
			return r`<div class="row span" part="row" role="row" data-id=${t.id} aria-level=${e.level} aria-posinset=${e.posinset} aria-setsize=${e.setsize}
            aria-expanded=${e.children ? String(n) : o} aria-selected=${String(this.selected === t.id)}
            tabindex=${this.focusId === t.id ? "0" : "-1"} @keydown=${(t) => this.onKeydown(t, e)}
            @click=${() => this.select(e)} @focus=${() => {
				this.focusId = t.id;
			}}>
          <span class="name" part="name" role="gridcell" style=${l({ "--_bk-chart-waterfall-level": String(e.level - 1) })}>
            <bk-icon class="toggle ${n ? "open" : ""} ${e.children ? "" : "leaf"}" name="arrow-right" aria-hidden="true"
              @click=${(n) => {
				e.children && (n.stopPropagation(), this.toggle(t.id));
			}}></bk-icon>
            <span class="text" title=${t.name}>${t.name}${t.description ? r`<span class="description">${t.description}</span>` : o}</span>
          </span>
          <span class="track" role="gridcell" style=${l({ "--_bk-chart-waterfall-step": s(c.step) })}>
            <span class="sr-only">${this.i18n.t("waterfallRange", {
				from: this.duration(t.start),
				to: this.duration(t.end)
			})}</span>
            <span class="bar" part="bar" aria-hidden="true" style=${l({
				"--_bk-chart-waterfall-from": s(t.start),
				"--_bk-chart-waterfall-width": s(t.end - t.start),
				"--_bk-wf-color": f
			})}></span>
          </span>
          <span class="duration" part="duration" role="gridcell">${this.duration(Math.max(0, t.end - t.start))}</span>
        </div>`;
		}) : r`<div class="empty" role="row"><span role="gridcell">${d(t, "chartNoData")}</span></div>`}
    </div>`;
	}
};
s("bk-chart-waterfall", m);
export { m as BkChartWaterfall };
