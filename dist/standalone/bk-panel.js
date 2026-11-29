import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-DLAUWXzs.js";
import { c as a } from "./chunks/anchor-_x6ZIAkL.js";
import { t as o } from "./chunks/i18n-Da_0Hx4k.js";
import { n as s, t as c } from "./chunks/busy-CX0tnl6m.js";
import { i as l } from "./chunks/events-DQ4e9cPN.js";
import { t as u } from "./chunks/state-XYmTmnOw.js";
import { t as d } from "./chunks/slots-CS9tU4ID.js";
import { d as f, l as p, t as m } from "./chunks/styles-cWiQpthe.js";
import "./bk-button.js";
// dist/components/bk-panel.js
var h = /* @__PURE__ */ new Set([
	"TEMPLATE",
	"SCRIPT",
	"STYLE"
]), g = /* @__PURE__ */ new Set([
	"bk-split",
	"bk-columns",
	"bk-pane"
]), _ = [
	"data-min",
	"data-min-inline",
	"data-min-block"
], v = class r extends e {
	static properties = {
		heading: {},
		description: {},
		level: { type: Number },
		density: { reflect: !0 },
		collapsible: {
			type: Boolean,
			reflect: !0
		},
		collapsed: {
			type: Boolean,
			reflect: !0
		},
		side: { reflect: !0 },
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
		strip: { state: !0 }
	};
	i18n = new o(this);
	slots = new d(this);
	busyState = new c(this, this.i18n);
	authored;
	stored = new u(this, () => this.persistKey && `panel:${this.persistKey}`, { onChange: (e) => {
		this.authored ??= this.collapsed, this.collapsed = typeof e == "boolean" ? e : this.authored;
	} });
	internals = this.attachInternals();
	split = null;
	restoreFr = 0;
	savedMin;
	keepSize = !1;
	yielded = !1;
	held = !1;
	roomWatch = new ResizeObserver(() => this.giveWay());
	overflow = new ResizeObserver(() => this.measureOverflow());
	sizer = new ResizeObserver(() => this.fitSplit());
	splitWatch = new MutationObserver(() => this.syncContext());
	constructor() {
		super(), this.heading = "", this.description = "", this.level = 2, this.density = "default", this.collapsible = !1, this.collapsed = !1, this.busy = !1, this.side = "start", this.collapseLabel = "", this.expandLabel = "", this.scrollable = !1, this.strip = !0;
	}
	static styles = [
		m,
		p,
		s,
		t`
    :host {
      display: flex; flex-direction: column; min-width: 0; min-height: 0; block-size: 100%;
      --_hh: var(--bk-panel-header-height, calc(var(--bk-control-md) + var(--bk-space-4)));
      --_px: var(--bk-panel-header-padding, var(--bk-space-4));
      --_py: var(--bk-panel-row-padding, var(--bk-row-pad-default));
      --_pad: var(--bk-panel-padding, var(--bk-space-4));
      --_hs: var(--bk-panel-heading-size, var(--bk-type-body));
      --_strip: var(--bk-panel-strip-width, var(--bk-control-lg));
      --_divider: var(--bk-panel-divider, var(--bk-border-width) solid var(--bk-line));
    }
    :host([density="compact"]) {
      --_hh: var(--bk-panel-header-height, var(--bk-control-lg));
      --_px: var(--bk-panel-header-padding, var(--bk-space-3));
      --_py: var(--bk-panel-row-padding, var(--bk-row-pad-compact));
      --_pad: var(--bk-panel-padding, var(--bk-space-3));
      --_hs: var(--bk-panel-heading-size, var(--bk-type-small));
    }
    :host([density="comfortable"]) {
      --_hh: var(--bk-panel-header-height, calc(var(--bk-control-md) + var(--bk-space-6)));
      --_py: var(--bk-panel-row-padding, var(--bk-row-pad-comfortable));
      --_pad: var(--bk-panel-padding, var(--bk-space-5));
    }
    /* A collapsed side column outside a split becomes as narrow as its strip. */
    :host([collapsed]:not(:state(in-split)):not(:state(header-only))) { inline-size: var(--_strip); flex: none; }
    :host([collapsed]:state(header-only)) { block-size: auto; }
    .panel {
      position: relative; display: flex; flex-direction: column; flex: 1; min-height: 0; min-width: 0; overflow: hidden;
      background: var(--bk-panel-bg, var(--bk-layer-raised-bg)); color: var(--bk-panel-fg, var(--bk-text));
      border: var(--bk-panel-border, none); border-radius: var(--bk-panel-radius, 0); box-shadow: var(--bk-panel-shadow, none);
    }

    .header {
      display: flex; align-items: center; gap: var(--bk-space-2); flex: none;
      min-height: var(--_hh); padding-block: var(--_py); padding-inline: var(--_px) var(--bk-space-2);
      background: var(--bk-panel-header-bg, var(--bk-panel-bg, var(--bk-layer-raised-bg))); border-bottom: var(--_divider);
    }
    .titles { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-0); }
    .heading {
      margin: 0; ${f} font-size: var(--_hs); font-weight: var(--bk-panel-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-leading-heading); color: inherit; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .desc {
      margin: 0; font-size: var(--bk-text-xs); line-height: var(--bk-leading-tight);
      color: var(--bk-panel-description-color, var(--bk-text-muted)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .actions { display: flex; align-items: center; gap: var(--bk-space-1); flex: none; }
    .toggle { flex: none; color: var(--bk-text-muted); }
    :host([side="end"]) .toggle { scale: -1 1; }

    .toolbar {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2); flex: none;
      padding: var(--_py) var(--_px); border-bottom: var(--_divider);
    }
    /* A scroll container is also the containing block: absolute content (sr-only text) must not escape it and scroll the page.
       No reserved gutter: a body that does not scroll keeps its padding even on both sides. */
    .body {
      position: relative; flex: 1; min-height: 0; overflow: auto; overscroll-behavior: contain;
      padding: var(--_pad); font-size: var(--bk-type-body); line-height: var(--bk-leading-body);
    }
    .body:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* A filler runs edge to edge and scrolls inside: the body is a flex column with the content as its rest. */
    :host([data-fills]) .body { display: flex; flex-direction: column; overflow: hidden; padding: 0; }
    :host([data-fills]) .content { display: flex; flex-direction: column; flex: 1; min-height: 0; min-width: 0; }
    :host([data-fills]) .content ::slotted(:is(bk-split, bk-columns, bk-pane)) { flex: 1; min-height: 0; min-width: 0; }
    :host([tone="neutral"]) { --_tone: var(--bk-neutral-soft); }
    :host([tone="accent"]) { --_tone: var(--bk-accent-soft); }
    :host([tone="info"]) { --_tone: var(--bk-info-soft); }
    :host([tone="success"]) { --_tone: var(--bk-success-soft); }
    :host([tone="warning"]) { --_tone: var(--bk-warning-soft); }
    :host([tone="danger"]) { --_tone: var(--bk-danger-soft); }
    :host([tone="attention"]) { --_tone: var(--bk-attention-soft); }
    :host([tone]) .header {
      background: linear-gradient(var(--bk-panel-tone-bg, var(--_tone)) 0 0), var(--bk-panel-header-bg, var(--bk-panel-bg, var(--bk-layer-raised-bg)));
    }
    .footer {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--bk-space-cluster); flex: none;
      padding: calc(var(--_py) + var(--bk-space-1)) var(--_px); border-top: var(--_divider);
      background: var(--bk-panel-footer-bg, var(--bk-panel-bg, var(--bk-layer-raised-bg)));
    }

    /* Collapsed: only the header (vertical layouts) or a strip with the heading on its side. */
    :host([collapsed]) .toolbar, :host([collapsed]) .body, :host([collapsed]) .footer { display: none; }
    :host([collapsed]:state(header-only)) .header { border-bottom: none; }
    .panel.strip .header {
      flex: 1; flex-direction: column; justify-content: flex-start; gap: var(--bk-space-3);
      inline-size: 100%; min-width: var(--_strip); padding: var(--bk-space-2) 0 var(--bk-space-4); border-bottom: none;
    }
    /* The whole strip expands a collapsible panel */
    :host([collapsible]) .panel.strip .header { cursor: pointer; }
    .panel.strip .toggle { order: -1; }
    .panel.strip .actions, .panel.strip .desc { display: none; }
    .panel.strip .titles { flex: none; display: block; }
    .panel.strip .heading {
      writing-mode: vertical-rl; max-block-size: 100%; color: var(--bk-text-muted);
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
		super.connectedCallback(), this.syncContext(), this.hasUpdated && this.observeBody();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.overflow.disconnect(), this.sizer.disconnect(), this.splitWatch.disconnect(), this.roomWatch.disconnect(), this.split?.removeEventListener("change", this.onSplitChange), this.split = null;
	}
	toggle(e) {
		let t = e ?? !this.collapsed;
		if (t === this.collapsed) return;
		this.yielded = !1;
		let n = t ? void 0 : this.roomOf(!0);
		if (this.held = !!n && n.need > n.room + .5, this.collapsed = t, this.stored.set(t), l(this, !t), n) for (let e of n.panes) e instanceof r && e !== this && (e.held = !1);
		this.nudge();
	}
	nudge() {
		this.updateComplete.then(() => {
			if (this.split) for (let e of this.panesOf(this.split)) e instanceof r && e !== this && e.giveWay();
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
		this.overflow.observe(e), this.overflow.observe(e.firstElementChild), this.checkFill();
	}
	checkFill = () => {
		let e = this.renderRoot.querySelector(".content slot")?.assignedElements() ?? [];
		this.toggleAttribute("data-fills", e.some((e) => g.has(e.localName) || Number.parseFloat(getComputedStyle(e).flexGrow) > 0));
	};
	updated(e) {
		let t = this.renderRoot.querySelector(".toggle");
		t && a(t, { expanded: !this.collapsed }), e.has("collapsed") && (this.collapsed ? this.syncSplit() : e.get("collapsed") === !0 && this.syncSplit(!0));
	}
	measureOverflow() {
		let e = this.scroller;
		if (!e) return;
		let t = e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
		t !== this.scrollable && (this.scrollable = t);
	}
	panesOf(e) {
		return [...e.children].filter((e) => e instanceof HTMLElement && !h.has(e.tagName));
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
		if (this.savedMin !== void 0) {
			for (let [e, t] of Object.entries(this.savedMin)) t === null ? this.removeAttribute(e) : this.setAttribute(e, t);
			this.savedMin = void 0;
		}
	}
	fitSplit() {
		let e = this.split;
		if (!e || !this.collapsed || e.hasAttribute("stacked") || e.hasAttribute("resizing")) return;
		let t = this.panesOf(e), n = t.indexOf(this), r = [...e.sizes ?? []];
		if (n < 0 || t.length < 2 || r.length !== t.length) return;
		let i = this.axisVertical, a = t.reduce((e, t) => e + (i ? t.offsetHeight : t.offsetWidth), 0);
		if (a <= 0) return;
		let o = this.collapsedSize(), s = r[n] * a;
		if (Math.abs(s - o) < 1.5) return;
		if (this.savedMin === void 0) {
			this.savedMin = {};
			for (let e of _) this.savedMin[e] = this.getAttribute(e), (e === "data-min" || this.hasAttribute(e)) && this.setAttribute(e, `${Math.ceil(o)}px`);
		}
		!this.restoreFr && s > o * 1.5 && (this.restoreFr = r[n]);
		let c = o / a, l = n + 1 < t.length ? n + 1 : n - 1;
		r[l] += r[n] - c, r[n] = c, e.sizes = r;
	}
	minPx(e, t, n = !1) {
		let i = e instanceof r ? e : void 0;
		if (i?.collapsed && !n) return i.collapsedSize();
		let a = [this.axisVertical ? "data-min-block" : "data-min-inline", "data-min"], o = i?.savedMin, s = a.map((t) => o && t in o ? o[t] : e.getAttribute(t)).find((e) => e != null)?.trim(), c = parseFloat(s ?? "");
		return !Number.isFinite(c) || c <= 0 ? 0 : s.endsWith("%") ? c / 100 * t : c;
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
		let { panes: t, room: n, need: i } = e, a = t.indexOf(this), o = (e) => e.filter((e) => e instanceof r);
		this.collapsed ? this.yielded && this.roomOf(!0).need <= n + .5 && !o(t.slice(a + 1)).some((e) => e.yielded) && this.yieldTo(!1) : i <= n + .5 ? this.held = !1 : !this.held && !o(t.slice(0, a)).some((e) => e.collapsible && !e.collapsed && !e.held) && this.yieldTo(!0);
	}
	yieldTo(e) {
		this.yielded = e, this.collapsed = e, l(this, !e), this.nudge();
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
		let e = this.slots, t = this.collapsed && this.strip, r = this.collapsed ? this.expandLabel || this.t("expandPanel") : this.collapseLabel || this.t("collapsePanel"), a = this.strip ? this.collapsed ? "sidebar-expand" : "sidebar-collapse" : this.collapsed ? "chevron-down" : "chevron-up", o = this.scrollable && !this.collapsed, s = o && !!this.heading;
		return i`<div class="panel ${t ? "strip" : ""}" part="base">
      <div class="header" part="header" ?inert=${this.busyState.inert} @click=${this.onHeaderClick}>
        <div class="titles">
          <slot name="header">
            ${this.heading ? i`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : n}
            ${this.description ? i`<p class="desc" part="description">${this.description}</p>` : n}
          </slot>
        </div>
        <div class="actions" part="actions" ?hidden=${!e.has("actions") || this.collapsed}><slot name="actions"></slot></div>
        ${this.collapsible ? i`<bk-button variant="ghost" class="toggle" part="toggle" size="sm" icon=${a} label=${r} @click=${() => this.toggle()}></bk-button>` : n}
      </div>
      <div class="toolbar" part="toolbar" ?inert=${this.busyState.inert} ?hidden=${!e.has("toolbar")}><slot name="toolbar"></slot></div>
      <div class="body" part="body" ?inert=${this.busyState.inert} role=${s ? "region" : n} tabindex=${o ? "0" : n}
          aria-label=${s ? this.heading : n}><div class="content"><slot @slotchange=${this.checkFill}></slot></div></div>
      <div class="footer" part="footer" ?inert=${this.busyState.inert} ?hidden=${!e.has("footer")}><slot name="footer"></slot></div>
      ${this.busyState.veil()}
    </div>`;
	}
};
r("bk-panel", v);
export { v as BkPanel };
