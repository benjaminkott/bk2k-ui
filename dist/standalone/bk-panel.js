import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { $ as e, D as t, K as n, M as r, Q as i, W as a, Y as o, _, c, ct as l, it as u, t as d, tt as f, y } from "./chunks/base-s3v2ML2a.js";
import { K as m, at as h, ct as g, nt as s } from "./chunks/common-_JV9Pund.js";
import { n as v, t as p } from "./chunks/busy-pTkhL8zB.js";
import { y as b } from "./chunks/state-C5jUTwtS.js";
import { A as x } from "./chunks/parts-Dij-JSZL.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/i18n/parts/en/components/bk-panel.js
c("en", "components/bk-panel", {
	collapsePanel: "Collapse panel",
	content: "Content",
	expandPanel: "Expand panel"
});
// dist/components/bk-panel.js
var S = /* @__PURE__ */ new Set([
	"TEMPLATE",
	"SCRIPT",
	"STYLE"
]);
function C(e) {
	if (e.localName === "bk-button") return e.getAttribute("variant") === "ghost";
	let t = e.localName === "bk-menu" ? e.querySelector(":scope > [slot=\"trigger\"]") : e.localName === "bk-button-group" ? e.lastElementChild : null;
	return !!t && C(t);
}
var w = /* @__PURE__ */ new Set([
	"bk-split",
	"bk-columns",
	"bk-pane",
	"bk-split-grid",
	"bk-message-list",
	"bk-stage"
]), T = class n extends o {
	static properties = {
		heading: {},
		description: {},
		level: { type: Number },
		collapsible: {
			type: Boolean,
			reflect: !0
		},
		collapsed: {
			type: Boolean,
			reflect: !0
		},
		side: {
			reflect: !0,
			useDefault: !0
		},
		tone: { reflect: !0 },
		collapseLabel: { attribute: "collapse-label" },
		expandLabel: { attribute: "expand-label" },
		persistKey: { attribute: "persist-key" },
		busy: {
			type: Boolean,
			reflect: !0
		},
		busyLabel: { attribute: "busy-label" },
		scrollable: { state: !0 },
		ghostEnd: { state: !0 },
		strip: { state: !0 }
	};
	i18n = new d(this);
	slots = new a(this);
	authored;
	stored = new x(this, () => this.persistKey && `panel:${this.persistKey}`, { onChange: (e) => {
		this.authored ??= this.collapsed, this.collapsed = typeof e == "boolean" ? e : this.authored;
	} });
	internals = this.attachInternals();
	busyState = new p(this, this.i18n, this.internals);
	split = null;
	restoreFr = 0;
	splitMin;
	keepSize = !1;
	yielded = !1;
	held = !1;
	roomWatch = e(() => this.giveWay());
	overflow = e(() => this.measureOverflow());
	sizer = e(() => this.fitSplit());
	endWatch = i(() => this.checkEnd());
	splitWatch = i(() => this.syncContext());
	constructor() {
		super(), this.heading = "", this.description = "", this.level = 2, this.collapsible = !1, this.collapsed = !1, this.busy = !1, this.side = "start", this.collapseLabel = "", this.expandLabel = "", this.scrollable = !1, this.ghostEnd = !1, this.strip = !0;
	}
	static styles = [
		_,
		y,
		t,
		v,
		l`
    :host {
      display: flex; flex-direction: column; min-width: 0; min-height: 0; block-size: 100%;
      --_bk-panel-hh: var(--bk-panel-header-height, calc(var(--bk-control-md) + var(--bk-space-4)));
      --_bk-panel-px: var(--bk-panel-header-padding, var(--bk-padding-container, var(--bk-space-4)));
      --_bk-panel-py: var(--bk-panel-row-padding, var(--bk-row-pad));
      --_bk-panel-pad: var(--bk-panel-padding, var(--bk-padding-container, var(--bk-space-4)));
      --_bk-panel-hs: var(--bk-panel-heading-size, var(--bk-type-body));
      --_bk-panel-strip: var(--bk-panel-strip-width, var(--bk-control-lg));
      --_bk-panel-divider: var(--bk-panel-divider, var(--bk-border-width) solid var(--bk-line));
    }
    /* A collapsed side column outside a split becomes as narrow as its strip. */
    :host([collapsed]:not(:state(in-split)):not(:state(header-only))) { inline-size: var(--_bk-panel-strip); flex: none; }
    :host([collapsed]:state(header-only)) { block-size: auto; }
    /* The basis auto (here, on the body and on the content) keeps the height of the content in a popover or a dialog: there
       WebKit 26.0 resolves the basis 0% to 0. */
    .panel {
      position: relative; display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; min-width: 0; overflow: hidden;
      background: var(--bk-panel-bg, var(--bk-layer-raised-bg)); color: var(--bk-panel-fg, var(--bk-text));
      --bk-ground: var(--bk-panel-bg, var(--bk-layer-raised-bg)); --bk-ground-tint: transparent;
      border: var(--bk-panel-border, none); border-radius: var(--bk-panel-radius, 0); box-shadow: var(--bk-panel-shadow, none);
    }

    .header {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end;
      gap: var(--bk-panel-header-gap, var(--bk-space-cluster)); flex: none;
      min-height: var(--_bk-panel-hh); padding-block: var(--_bk-panel-py); padding-inline: var(--_bk-panel-px);
      background: var(--bk-panel-header-bg, var(--bk-panel-bg, var(--bk-layer-raised-bg))); border-bottom: var(--_bk-panel-divider);
    }
    /* A ghost button has padding around its icon or label: it goes closer to the edge, so what shows is in line with the content. */
    .header.ghost-end { padding-inline-end: min(var(--bk-space-2), var(--_bk-panel-px)); }
    .titles { flex: 1 1 var(--bk-panel-heading-min, var(--bk-measure-min)); min-width: 0; display: grid; gap: var(--bk-space-0); }
    .heading {
      margin: 0; ${r} font-size: var(--_bk-panel-hs); font-weight: var(--bk-panel-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-line-height-heading); color: inherit; overflow-wrap: anywhere;
    }
    .desc {
      margin: 0; font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight);
      color: var(--bk-panel-description-color, var(--bk-text-muted)); overflow-wrap: anywhere;
    }
    .controls, .actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end;
      gap: var(--bk-panel-actions-gap, var(--bk-space-1)); min-inline-size: 0; max-inline-size: 100%; }
    .controls { flex: 0 1 auto; flex-wrap: nowrap; align-items: flex-start;
      gap: var(--bk-panel-header-gap, var(--bk-space-cluster)); }
    .actions { flex: 0 1 auto; }
    .toggle { flex: none; color: var(--bk-text-muted); }
    :host([side="end"]) .toggle { scale: -1 1; }

    .toolbar {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2); flex: none;
      padding: var(--_bk-panel-py) var(--_bk-panel-px); border-bottom: var(--_bk-panel-divider);
    }
    /* A field in the toolbar fills the free width of the row; buttons and chips keep their size. A field narrower
       than --bk-measure-min goes to a line of its own. */
    .toolbar ::slotted(:is(bk-input-text, bk-input-search, bk-input-number, bk-input-date, bk-input-date-range, bk-input-time,
      bk-input-time-zone, bk-input-group, bk-select, bk-select-tree, bk-select-cascade, bk-combobox)) {
      flex: 1 1 var(--bk-measure-min); min-inline-size: 0;
    }
    /* A scroll container is also the containing block: absolute content (sr-only text) must not escape it and scroll the page.
       No reserved gutter: a body that does not scroll keeps its padding even on both sides. */
    .body {
      --_bk-table-container-edge: 0px;
      position: relative; flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain;
      padding: var(--_bk-panel-pad); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    .body:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* A filler runs edge to edge and scrolls inside: the body is a flex column with the content as its rest. */
    :host(:state(fills)) .body { --_bk-table-container-edge: initial; display: flex; flex-direction: column; overflow: hidden; padding: 0; }
    :host(:state(fills)) .content { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; min-width: 0; }
    /* Only the filler shrinks: its basis is its content, and the elements beside it keep their height. */
    :host(:state(fills)) .content ::slotted(*) { flex-shrink: 0; }
    :host(:state(fills)) .content ::slotted(:is(bk-split, bk-columns, bk-pane, bk-split-grid, bk-message-list, bk-stage)) { flex: 1 1 auto; min-height: 0; min-width: 0; }
    /* A conversation fills the body but keeps the padding of the body inside its scroller: the messages do not touch the edges. */
    .content ::slotted(bk-message-list) { --bk-message-list-padding: var(--_bk-panel-pad); }
    /* The frame of a stage keeps the same distance to the edges. */
    .content ::slotted(bk-stage) { --bk-stage-padding: var(--_bk-panel-pad); }
    :host([tone="neutral"]) { --_bk-panel-tone: var(--bk-neutral-soft); }
    :host([tone="accent"]) { --_bk-panel-tone: var(--bk-accent-soft); }
    :host([tone="info"]) { --_bk-panel-tone: var(--bk-info-soft); }
    :host([tone="success"]) { --_bk-panel-tone: var(--bk-success-soft); }
    :host([tone="warning"]) { --_bk-panel-tone: var(--bk-warning-soft); }
    :host([tone="danger"]) { --_bk-panel-tone: var(--bk-danger-soft); }
    :host([tone="attention"]) { --_bk-panel-tone: var(--bk-attention-soft); }
    :host([tone]) .header {
      background: linear-gradient(var(--bk-panel-tone-bg, var(--_bk-panel-tone)) 0 0), var(--bk-panel-header-bg, var(--bk-panel-bg, var(--bk-layer-raised-bg)));
    }
    .footer {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--bk-space-cluster); flex: none;
      padding: calc(var(--_bk-panel-py) + var(--bk-space-1)) var(--_bk-panel-px); border-top: var(--_bk-panel-divider);
      background: var(--bk-panel-footer-bg, var(--bk-panel-bg, var(--bk-layer-raised-bg)));
    }

    /* Collapsed: only the header (vertical layouts) or a strip with the heading on its side. */
    :host([collapsed]) .toolbar, :host([collapsed]) .body, :host([collapsed]) .footer { display: none; }
    :host([collapsed]:state(header-only)) .header { border-bottom: none; }
    .panel.strip .header {
      flex: 1; flex-direction: column; flex-wrap: nowrap; justify-content: flex-start; gap: var(--bk-space-3);
      inline-size: 100%; min-width: var(--_bk-panel-strip); padding: var(--bk-space-2) 0 var(--bk-space-4); border-bottom: none;
    }
    /* The whole strip expands a collapsible panel */
    :host([collapsible]) .panel.strip .header { cursor: pointer; }
    .panel.strip .controls { order: -1; flex: none; }
    .panel.strip .actions, .panel.strip .desc { display: none; }
    .panel.strip .titles { flex: none; display: block; }
    .panel.strip .heading {
      writing-mode: vertical-rl; max-block-size: 100%; color: var(--bk-text-muted);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      font-weight: var(--bk-weight-medium); font-size: var(--bk-type-small);
    }
    @media (hover: hover) { :host([collapsible]) .panel.strip .header:hover .heading { color: var(--bk-text); } }

    @media (forced-colors: active) {
      .panel { border: var(--bk-border-width) solid CanvasText; }
    }
  `
	];
	get scroller() {
		return this.renderRoot?.querySelector(".body") ?? null;
	}
	connectedCallback() {
		super.connectedCallback(), this.syncContext(), this.hasUpdated && (this.observeBody(), this.checkEnd());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.overflow.disconnect(), this.sizer.disconnect(), this.splitWatch.disconnect(), this.endWatch.disconnect(), this.roomWatch.disconnect(), this.split?.removeEventListener("change", this.onSplitChange), this.split = null;
	}
	toggle(e) {
		let t = e ?? !this.collapsed;
		if (t === this.collapsed) return;
		this.yielded = !1;
		let r = t ? void 0 : this.roomOf(!0);
		if (this.held = !!r && r.need > r.room + .5, this.collapsed = t, this.stored.set(t), b(this, !t), r) for (let e of r.panes) e instanceof n && e !== this && (e.held = !1);
		this.nudge();
	}
	nudge() {
		this.updateComplete.then(() => {
			if (this.split) for (let e of this.panesOf(this.split)) e instanceof n && e !== this && e.giveWay();
		});
	}
	t(e) {
		return this.i18n.t(e);
	}
	syncContext() {
		let e = this.parentElement, t = e?.localName === "bk-split" ? e : null;
		t !== this.split && (this.splitWatch.disconnect(), this.roomWatch.disconnect(), this.split?.removeEventListener("change", this.onSplitChange), this.split = t, t && (this.roomWatch.observe(t), this.splitWatch.observe(t, {
			attributes: !0,
			attributeFilter: [
				"orientation",
				"axis",
				"stacked"
			]
		}), t.addEventListener("change", this.onSplitChange)));
		let n = !!t && (t.axis === "vertical" || t.hasAttribute("stacked"));
		this.strip = !n, this.setState("in-split", !!t), this.setState("header-only", n), this.hasUpdated && this.collapsed && this.syncSplit(), this.yielded && this.giveWay();
	}
	setState(e, t) {
		try {
			t ? this.internals.states.add(e) : this.internals.states.delete(e);
		} catch {}
	}
	firstUpdated() {
		this.observeBody();
	}
	observeBody() {
		let e = this.scroller;
		this.overflow.observe(e), this.overflow.observe(e.firstElementChild), this.fill.request();
	}
	checkEnd = () => {
		let e = this.renderRoot.querySelector("slot[name=\"actions\"]")?.assignedElements({ flatten: !0 }) ?? [];
		this.endWatch.disconnect();
		for (let t of e) this.endWatch.observe(t, {
			attributes: !0,
			attributeFilter: ["hidden", "variant"],
			childList: !0,
			subtree: !0
		});
		let t = e.filter((e) => !e.hasAttribute("hidden")).at(-1);
		this.ghostEnd = !!t && C(t);
	};
	fill = new g(this, () => {
		let e = (this.renderRoot.querySelector(".content slot")?.assignedElements() ?? []).some((e) => w.has(e.localName) || Number.parseFloat(getComputedStyle(e).flexGrow) > 0);
		return () => {
			e ? this.internals.states.add("fills") : this.internals.states.delete("fills");
		};
	});
	updated(e) {
		let t = this.renderRoot.querySelector(".toggle");
		t && m(t, { expanded: !this.collapsed }), e.has("collapsed") && (this.collapsed ? this.syncSplit() : e.get("collapsed") === !0 && this.syncSplit(!0));
	}
	measureOverflow() {
		let e = this.scroller;
		if (!e) return;
		let t = e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
		t !== this.scrollable && (this.scrollable = t);
	}
	panesOf(e) {
		return [...e.children].filter((e) => e instanceof HTMLElement && !S.has(e.tagName));
	}
	get axisVertical() {
		return this.split?.axis === "vertical";
	}
	collapsedSize() {
		let e = this.renderRoot.querySelector(".header");
		if (this.axisVertical) return e?.offsetHeight || 44;
		let t = e?.parentElement?.classList.contains("strip") ? parseFloat(getComputedStyle(e).minWidth) : NaN;
		return Number.isFinite(t) && t > 0 ? t : 44;
	}
	onSplitChange = (e) => {
		e.target === this.split && this.collapsed && (this.axisVertical ? this.offsetHeight : this.offsetWidth) > this.collapsedSize() * 2 && (this.restoreFr = 0, this.keepSize = !0, this.toggle(!1));
	};
	syncSplit(e = !1) {
		let t = this.split;
		this.sizer.disconnect(), t && !t.hasAttribute("stacked") && (this.collapsed ? (this.sizer.observe(this), this.fitSplit()) : e && this.expandInSplit());
	}
	restoreMin() {
		this.splitMin !== void 0 && (this.splitMin = void 0, this.split?.requestUpdate());
	}
	fitSplit() {
		let e = this.split;
		if (!e || !this.collapsed || e.hasAttribute("stacked") || e.hasAttribute("resizing")) return;
		let t = this.panesOf(e), n = t.indexOf(this), r = [...e.sizes ?? []];
		if (n < 0 || t.length < 2 || r.length !== t.length) return;
		let i = this.axisVertical, a = t.reduce((e, t) => e + (i ? t.offsetHeight : t.offsetWidth), 0);
		if (a <= 0) return;
		let o = this.collapsedSize(), _ = r[n] * a;
		if (Math.abs(_ - o) < 1.5) return;
		this.splitMin = Math.ceil(o), !this.restoreFr && _ > o * 1.5 && (this.restoreFr = r[n]);
		let c = o / a, l = n + 1 < t.length ? n + 1 : n - 1;
		r[l] += r[n] - c, r[n] = c, e.sizes = r;
	}
	minPx(e, t, r = !1) {
		let i = e instanceof n ? e : void 0;
		if (i?.collapsed && !r) return i.collapsedSize();
		let a = [this.axisVertical ? "data-min-block" : "data-min-inline", "data-min"].map((t) => e.getAttribute(t)).find((e) => e != null)?.trim();
		if (s(a)) return h(e, a);
		let o = parseFloat(a ?? "");
		return a?.endsWith("%") && Number.isFinite(o) && o > 0 ? o / 100 * t : 0;
	}
	roomOf(e = !1) {
		let t = this.split;
		if (!t || t.hasAttribute("stacked") || t.hasAttribute("float-below")) return;
		let n = this.axisVertical, r = this.panesOf(t), i = r.reduce((e, t) => e + (n ? t.offsetHeight : t.offsetWidth), 0);
		if (!(i <= 0)) return {
			panes: r,
			room: i,
			need: r.reduce((t, n) => t + this.minPx(n, i, e && n === this), 0)
		};
	}
	giveWay() {
		if (!this.collapsible && !this.yielded) return;
		if (this.yielded && (!this.collapsed || this.split?.hasAttribute("stacked"))) {
			let e = this.collapsed;
			this.yielded = !1, e && this.yieldTo(!1);
			return;
		}
		let e = this.roomOf();
		if (!e) return;
		let { panes: t, room: r, need: i } = e, a = t.indexOf(this), o = (e) => e.filter((e) => e instanceof n);
		this.collapsed ? this.yielded && this.roomOf(!0).need <= r + .5 && !o(t.slice(a + 1)).some((e) => e.yielded) && this.yieldTo(!1) : i <= r + .5 ? this.held = !1 : !this.held && !o(t.slice(0, a)).some((e) => e.collapsible && !e.collapsed && !e.held) && this.yieldTo(!0);
	}
	yieldTo(e) {
		this.yielded = e, this.collapsed = e, b(this, !e), this.nudge();
	}
	expandInSplit() {
		let e = this.split;
		if (this.restoreMin(), this.keepSize) {
			this.keepSize = !1;
			return;
		}
		let t = this.panesOf(e), n = t.indexOf(this), r = [...e.sizes ?? []];
		if (n < 0 || r.length !== t.length) return;
		let i = this.restoreFr || 1 / t.length;
		if (this.restoreFr = 0, r[n] >= i) return;
		let a = n + 1 < t.length ? n + 1 : n - 1, o = Math.min(i - r[n], Math.max(0, r[a] - .1));
		r[n] += o, r[a] -= o, e.sizes = r;
	}
	onHeaderClick(e) {
		this.collapsed && this.strip && this.collapsible && (e.composedPath().some((e) => e instanceof Element && e.classList?.contains("toggle")) || this.toggle(!1));
	}
	render() {
		let e = this.slots, t = this.collapsed && this.strip, n = this.collapsed ? this.expandLabel || this.t("expandPanel") : this.collapseLabel || this.t("collapsePanel"), r = this.strip ? this.collapsed ? "sidebar-expand" : "sidebar-collapse" : this.collapsed ? "chevron-down" : "chevron-up", i = this.scrollable && !this.collapsed, a = i && !!this.heading;
		return u`<div class="panel ${t ? "strip" : ""}" part="base">
      <div class="header ${this.collapsible || this.ghostEnd ? "ghost-end" : ""}" part="header"
          ?hidden=${!this.heading && !this.description && !e.has("header") && !e.has("actions") && !this.collapsible && !this.collapsed}
          ?inert=${this.busyState.inert} @click=${this.onHeaderClick}>
        <div class="titles">
          <slot name="header">
            ${this.heading ? u`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : f}
            ${this.description ? u`<p class="desc" part="description">${this.description}</p>` : f}
          </slot>
        </div>
        <div class="controls" ?hidden=${!this.collapsible && (!e.has("actions") || this.collapsed)}>
          <div class="actions" part="actions" ?hidden=${!e.has("actions") || this.collapsed}><slot name="actions" @slotchange=${this.checkEnd}></slot></div>
          ${this.collapsible ? u`<bk-button variant="ghost" class="toggle" part="toggle" size="sm" icon=${r} label=${n} @click=${() => this.toggle()}></bk-button>` : f}
        </div>
      </div>
      <div class="toolbar" part="toolbar" ?inert=${this.busyState.inert} ?hidden=${!e.has("toolbar")}><slot name="toolbar"></slot></div>
      <div class="body" part="body" ?inert=${this.busyState.inert} role=${a ? "region" : f} tabindex=${i ? "0" : f}
          aria-label=${a ? this.heading : f}><div class="content"><slot @slotchange=${this.fill.request}></slot></div></div>
      <div class="footer" part="footer" ?inert=${this.busyState.inert} ?hidden=${!e.has("footer")}><slot name="footer"></slot></div>
      ${this.busyState.veil()}
    </div>`;
	}
};
n("bk-panel", T);
export { T as BkPanel };
