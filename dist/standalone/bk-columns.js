import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-bv_cwaDR.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/style-map-BMvn17E7.js";
import { a, o, t as s } from "./chunks/define-Bn9pvQ8I.js";
import { c, l, t as u } from "./chunks/i18n-BcvrIcOe.js";
import { t as d } from "./chunks/slots-CMcjrBqF.js";
import { n as f } from "./chunks/state-D6tbJjnn.js";
import { t as p } from "./chunks/styles-DasXxGNe.js";
// dist/i18n/parts/load/components/bk-columns.js
l("en", "components/bk-columns", {
	content: "Content",
	details: "Details",
	options: "Options"
}), c("components/bk-columns", { de: () => import("./chunks/bk-columns-D7tLFWMn.js") });
// dist/components/bk-columns.js
var m = [
	"start",
	"main",
	"end",
	"frame"
], h = [
	"wheel",
	"touchstart",
	"keydown",
	"pointerdown"
], g = (e, t) => e.size === t.size && [...e].every((e) => t.has(e)), _ = (e) => e && /^\d+(\.\d+)?$/.test(e.trim()) ? `${e.trim()}px` : e || void 0, v = class extends n {
	static properties = {
		startWidth: { attribute: "start-width" },
		endWidth: { attribute: "end-width" },
		splitAbove: {
			attribute: "split-above",
			type: Number
		},
		stackAbove: {
			attribute: "stack-above",
			type: Number
		},
		scrollKey: { attribute: "scroll-key" },
		startLabel: { attribute: "start-label" },
		mainLabel: { attribute: "main-label" },
		endLabel: { attribute: "end-label" },
		mode: {
			reflect: !0,
			useDefault: !0
		},
		narrow: {
			type: Boolean,
			attribute: !1
		},
		scrolling: { state: !0 },
		collapsedSides: { state: !0 },
		panelSides: { state: !0 }
	};
	i18n = new u(this);
	slots = new d(this);
	overflow = o(() => this.measureOverflow());
	width = 0;
	sizer = o(([e]) => {
		this.width = e.contentRect.width, this.updateMode();
	});
	watch = a(() => this.readCollapsed());
	constructor() {
		super(), this.splitAbove = 1024, this.stackAbove = 768, this.mode = "flow", this.narrow = !1, this.collapsedSides = /* @__PURE__ */ new Set(), this.panelSides = /* @__PURE__ */ new Set(), this.scrolling = /* @__PURE__ */ new Set();
	}
	static styles = [p, r`
    :host {
      display: block; min-width: 0;
      --_bk-columns-pad: var(--bk-columns-padding, var(--bk-space-6));
      --_bk-columns-gap: var(--bk-columns-gap, var(--bk-space-6));
      --_bk-columns-divider: var(--bk-columns-divider, var(--bk-border-width) solid var(--bk-line));
    }
    :host(:is([mode="flow"], :not([mode]))) { --_bk-columns-pad: var(--bk-columns-padding, var(--bk-space-4)); }
    .probe { block-size: 0; }

    /* flow: one column in the document; the page scrolls. */
    .frame { display: flex; flex-direction: column; gap: var(--_bk-columns-gap); padding: var(--_bk-columns-pad); }
    /* Scroll containers are also containing blocks: absolute content (sr-only text) must not escape them and scroll the page. */
    .frame, .col { position: relative; }
    .col { min-width: 0; display: flex; flex-direction: column; }
    .inner { display: flex; flex-direction: column; gap: var(--_bk-columns-gap); flex: 1 0 auto; min-height: 0; }
    .frame:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .content { inline-size: 100%; max-inline-size: var(--bk-columns-content-max-width, none); margin-inline: auto; display: flex; flex-direction: column; gap: var(--_bk-columns-gap); }

    /* stack: the columns stack and scroll together inside the element's height. */
    :host([mode="stack"]), :host([mode="split"]) { block-size: 100%; min-height: 0; }
    :host([mode="stack"]) .frame { block-size: 100%; overflow: hidden auto; overscroll-behavior: contain; scrollbar-gutter: stable; }

    /* split: one scroll container per column, each the element's height. */
    :host([mode="split"]) .frame {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: minmax(0, 1fr);
      block-size: 100%; gap: 0; padding: 0; overflow: hidden;
    }
    :host([mode="split"]) .col {
      block-size: 100%; padding: var(--_bk-columns-pad); overflow: hidden auto; overscroll-behavior: contain; scrollbar-gutter: stable;
    }
    :host([mode="split"]) .main { overflow-x: auto; }
    :host([mode="split"]) .start {
      inline-size: var(--_bk-columns-sw); border-inline-end: var(--_bk-columns-divider); background: var(--bk-columns-side-bg, transparent);
    }
    :host([mode="split"]) .end {
      inline-size: var(--_bk-columns-ew); border-inline-start: var(--_bk-columns-divider); background: var(--bk-columns-side-bg, transparent);
    }
    /* A collapsed panel in a side column: the column shrinks to it. */
    :host([mode="split"]) .col.fit { inline-size: auto; }
    /* Fixed tracks: a hidden start column must not let the others slide into its track. */
    :host([mode="split"]) .col.start { grid-column: 1; }
    :host([mode="split"]) .col.main { grid-column: 2; }
    :host([mode="split"]) .col.end { grid-column: 3; }
    :host([mode="split"]) .col.flush { padding: 0; overflow: hidden; scrollbar-gutter: auto; }
    .col:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    ::slotted([slot="start"]), ::slotted([slot="end"]) { min-width: 0; }
    :host([mode="split"]) ::slotted(bk-panel) { flex: 1; }
    :host([mode="split"]) .flush > .inner { block-size: 100%; }
    @media (forced-colors: active) {
      :host([mode="split"]) .start { border-inline-end: var(--bk-border-width) solid CanvasText; }
      :host([mode="split"]) .end { border-inline-start: var(--bk-border-width) solid CanvasText; }
    }
  `];
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.observeWidth(), this.watch.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["collapsed", "slot"]
		}), window.addEventListener("scroll", this.onWindowScroll, { passive: !0 });
		for (let e of h) window.addEventListener(e, this.onInput, {
			capture: !0,
			passive: !0
		});
		window.addEventListener("pointerup", this.onInput, {
			capture: !0,
			passive: !0
		}), window.addEventListener("pointercancel", this.onInput, {
			capture: !0,
			passive: !0
		}), this.readCollapsed();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizer.disconnect(), this.overflow.disconnect(), this.watch.disconnect(), window.removeEventListener("scroll", this.onWindowScroll);
		for (let e of [
			...h,
			"pointerup",
			"pointercancel"
		]) window.removeEventListener(e, this.onInput, { capture: !0 });
		this.restoring || this.write(this.scrollKey), this.stopRestore?.(), cancelAnimationFrame(this.saveFrame), this.saveFrame = 0;
	}
	firstUpdated() {
		this.observeWidth();
	}
	observeWidth() {
		let e = this.renderRoot.querySelector(".probe");
		e && this.sizer.observe(e);
		for (let e of this.renderRoot.querySelectorAll(".frame, .col, .inner")) this.overflow.observe(e);
	}
	measureOverflow() {
		let e = /* @__PURE__ */ new Set();
		for (let [t, n] of this.cols()) {
			let r = getComputedStyle(n).overflowY;
			(r === "auto" || r === "scroll") && n.scrollHeight > n.clientHeight + 1 && e.add(t);
		}
		g(e, this.scrolling) || (this.scrolling = e);
	}
	t(e) {
		return this.i18n.t(e);
	}
	updateMode() {
		let e = this.width;
		if (this.narrow) {
			this.mode !== "flow" && (this.mode = "flow");
			return;
		}
		if (e <= 0) return;
		let t = e >= this.splitAbove ? "split" : e >= this.stackAbove ? "stack" : "flow";
		t !== this.mode && (this.mode = t);
	}
	readCollapsed() {
		let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
		for (let n of this.children) (n.slot === "start" || n.slot === "end") && (n.hasAttribute("collapsed") && e.add(n.slot), n.localName === "bk-panel" && t.add(n.slot));
		g(e, this.collapsedSides) || (this.collapsedSides = e), g(t, this.panelSides) || (this.panelSides = t);
	}
	get scroller() {
		return this.mode === "split" ? this.renderRoot.querySelector(".main") : this.mode === "stack" ? this.renderRoot.querySelector(".frame") : null;
	}
	willUpdate(e) {
		(e.has("splitAbove") || e.has("stackAbove") || e.has("narrow")) && this.updateMode();
	}
	updated(e) {
		if (e.has("mode") && requestAnimationFrame(() => this.measureOverflow()), !e.has("scrollKey")) return;
		let t = e.get("scrollKey");
		cancelAnimationFrame(this.saveFrame), this.saveFrame = 0, t && !this.restoring && this.write(t), this.pos = null, this.heights = {}, this.scrollKey && this.restore(this.scrollKey);
	}
	saveFrame = 0;
	restoring = !1;
	stopRestore = null;
	pos = null;
	heights = {};
	restored = {};
	lastInput = 0;
	pointerHeld = !1;
	cols() {
		return m.map((e) => [e, this.renderRoot.querySelector(`.${e}`)]).filter((e) => !!e[1]);
	}
	onScroll = () => {
		this.dispatchEvent(new Event("scroll")), this.restoring || this.queueSave();
	};
	onWindowScroll = () => {
		this.mode === "flow" && !this.restoring && this.queueSave();
	};
	onInput = (e) => {
		this.lastInput = performance.now(), e.type === "pointerdown" ? this.pointerHeld = !0 : (e.type === "pointerup" || e.type === "pointercancel") && (this.pointerHeld = !1);
	};
	queueSave() {
		if (!this.scrollKey || !this.isConnected) return;
		let e = [["doc", document.scrollingElement], ...this.cols()], t = this.pointerHeld || performance.now() - this.lastInput < 500, n = {};
		for (let [r, i] of e) {
			if (!i) continue;
			let e = i.scrollTop, a = i.scrollHeight, o = this.pos?.[r] ?? this.restored[r];
			n[r] = !t && o !== void 0 && e < o && a < (this.heights[r] ?? 0) && Math.abs(e - (a - i.clientHeight)) <= 1 ? o : e, this.heights[r] = a;
		}
		this.pos = n, this.saveFrame ||= requestAnimationFrame(() => {
			this.saveFrame = 0, this.write(this.scrollKey);
		});
	}
	write(e) {
		e && this.pos && f(this).set(`columns:${e}`, { ...this.pos }, "session");
	}
	restore(e) {
		this.stopRestore?.();
		let t = f(this).get(`columns:${e}`, "session"), n = t && typeof t == "object" ? t : {};
		this.restored = n;
		let r = this.cols();
		for (let [, e] of r) e.style.overflowAnchor = "none";
		let i = performance.now() + 2e3, a = 0, o = 0, s = "", c = () => {
			cancelAnimationFrame(a);
			for (let [, e] of r) e.style.overflowAnchor = "";
			for (let [e, t] of r) this.heights[e] = t.scrollHeight;
			this.restoring = !1, this.stopRestore = null;
			for (let e of h) window.removeEventListener(e, c, !0);
		};
		for (let e of h) window.addEventListener(e, c, !0);
		this.stopRestore = c, this.restoring = !0;
		let l = () => {
			let e = !0;
			for (let [t, i] of r) {
				let r = n[t] ?? 0;
				Math.abs(i.scrollTop - r) > 1 && (i.scrollTop = r), Math.abs(i.scrollTop - r) > 1 && (e = !1);
			}
			if (this.mode === "flow") {
				let t = n.doc ?? 0;
				Math.abs(window.scrollY - t) > 1 && window.scrollTo(0, t), Math.abs(window.scrollY - t) > 1 && (e = !1);
			}
			let t = r.map(([, e]) => e.scrollHeight).join(",");
			o = e && t === s ? o + 1 : 0, s = t, o >= 8 || performance.now() > i ? c() : a = requestAnimationFrame(l);
		};
		l();
	}
	render() {
		let n = this.slots, r = (e) => `${this.collapsedSides.has(e) ? "fit" : ""} ${this.panelSides.has(e) ? "flush" : ""}`, a = {
			"--_bk-columns-sw": _(this.startWidth) ?? "var(--bk-columns-start-width, 360px)",
			"--_bk-columns-ew": _(this.endWidth) ?? "var(--bk-columns-end-width, 320px)"
		}, o = this.scrolling, s = (e, n) => o.has(e) ? {
			tabindex: "0",
			label: n
		} : {
			tabindex: t,
			label: t
		}, c = s("frame", this.mainLabel || this.t("content")), l = s("start", this.startLabel || this.t("options")), u = s("main", this.mainLabel || this.t("content")), d = s("end", this.endLabel || this.t("details"));
		return e`<div class="probe"></div><section class="frame" part="frame" style=${i(a)} @scroll=${this.onScroll} tabindex=${c.tabindex} aria-label=${c.label}>
      <section class="col start ${r("start")}" part="start" ?hidden=${!n.has("start")} @scroll=${this.onScroll} tabindex=${l.tabindex} aria-label=${l.label}>
        <div class="inner"><slot name="start"></slot></div>
      </section>
      <section class="col main" part="main" @scroll=${this.onScroll} tabindex=${u.tabindex} aria-label=${u.label}>
        <div class="content inner" part="content"><slot></slot></div>
      </section>
      <section class="col end ${r("end")}" part="end" ?hidden=${!n.has("end")} @scroll=${this.onScroll} tabindex=${d.tabindex} aria-label=${d.label}>
        <div class="inner"><slot name="end"></slot></div>
      </section>
    </section>`;
	}
};
s("bk-columns", v);
export { v as BkColumns };
