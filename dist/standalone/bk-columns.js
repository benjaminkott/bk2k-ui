import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import { nt as e, rt as t, t as n, tt as r } from "./chunks/common-DByvcmBg.js";
import { $ as i, G as a, X as o, _, at as l, c, et as u, lt as d, nt as f, q as p, t as m, y } from "./chunks/base-BHYrK8c5.js";
import { j as g } from "./chunks/parts-wdcVs4U-.js";
// dist/i18n/parts/en/components/bk-columns.js
c("en", "components/bk-columns", {
	content: "Content",
	details: "Details",
	options: "Options"
});
// dist/components/bk-columns.js
var s = [
	"start",
	"main",
	"end",
	"frame"
], v = [
	"wheel",
	"touchstart",
	"keydown",
	"pointerdown"
], h = (e, t) => e.size === t.size && [...e].every((e) => t.has(e)), b = (t) => e(t) ? `var(--bk-width-${t})` : void 0, x = class extends o {
	static properties = {
		startWidth: { attribute: "start-width" },
		endWidth: { attribute: "end-width" },
		splitAbove: { attribute: "split-above" },
		stackAbove: { attribute: "stack-above" },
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
		panelSides: { state: !0 },
		paneCols: { state: !0 }
	};
	i18n = new m(this);
	slots = new a(this);
	overflow = u(() => this.measureOverflow());
	width = 0;
	sizer = u(([e]) => {
		this.width = e.contentRect.width, this.readScale(), this.updateMode();
	});
	watch = i(() => this.readCollapsed());
	constructor() {
		super(), this.mode = "flow", this.narrow = !1, this.collapsedSides = /* @__PURE__ */ new Set(), this.panelSides = /* @__PURE__ */ new Set(), this.paneCols = /* @__PURE__ */ new Set(), this.scrolling = /* @__PURE__ */ new Set();
	}
	static styles = [
		_,
		y(":host([mode=\"stack\"]) .frame, :host([mode=\"split\"]) .col"),
		d`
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
    :host([mode="stack"]) .frame { block-size: 100%; overflow: hidden auto; scrollbar-gutter: stable; }

    /* split: one scroll container per column, each the element's height. */
    :host([mode="split"]) .frame {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: minmax(0, 1fr);
      block-size: 100%; gap: 0; padding: 0; overflow: hidden;
    }
    :host([mode="split"]) .col {
      block-size: 100%; padding: var(--_bk-columns-pad); overflow: hidden auto; scrollbar-gutter: stable;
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
    /* A pane scrolls its own body: the column gives it its height and does not grow with it. */
    :host([mode="split"]) .pane > .inner { flex: 1 1 0; }
    @media (forced-colors: active) {
      :host([mode="split"]) .start { border-inline-end: var(--bk-border-width) solid CanvasText; }
      :host([mode="split"]) .end { border-inline-start: var(--bk-border-width) solid CanvasText; }
    }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.observeWidth(), this.watch.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["collapsed", "slot"]
		}), window.addEventListener("scroll", this.onWindowScroll, { passive: !0 });
		for (let e of v) window.addEventListener(e, this.onInput, {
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
			...v,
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
		h(e, this.scrolling) || (this.scrolling = e);
	}
	t(e) {
		return this.i18n.t(e);
	}
	splitPx = 1024;
	stackPx = 768;
	readScale() {
		let e = (e, n, i) => t(this, r(e) ? `--bk-breakpoint-${e}` : `var(${n}, ${i}px)`, i);
		this.splitPx = e(this.splitAbove, "--bk-columns-split-above", 1024), this.stackPx = e(this.stackAbove, "--bk-columns-stack-above", 768);
	}
	updateMode() {
		let e = this.width;
		if (this.narrow) {
			this.mode !== "flow" && (this.mode = "flow");
			return;
		}
		if (e <= 0) return;
		let t = e >= this.splitPx ? "split" : e >= this.stackPx ? "stack" : "flow";
		t !== this.mode && (this.mode = t);
	}
	readCollapsed() {
		let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
		for (let n of this.children) (n.slot === "start" || n.slot === "end") && (n.hasAttribute("collapsed") && e.add(n.slot), n.localName === "bk-panel" && t.add(n.slot));
		let n = /* @__PURE__ */ new Map();
		for (let e of this.children) n.set(e.slot || "main", n.has(e.slot || "main") ? null : e);
		let r = new Set([...n].filter(([, e]) => e?.localName === "bk-pane").map(([e]) => e));
		h(r, this.paneCols) || (this.paneCols = r), h(e, this.collapsedSides) || (this.collapsedSides = e), h(t, this.panelSides) || (this.panelSides = t);
	}
	get scroller() {
		return this.mode === "split" ? this.renderRoot.querySelector(".main") : this.mode === "stack" ? this.renderRoot.querySelector(".frame") : null;
	}
	willUpdate(e) {
		(e.has("splitAbove") || e.has("stackAbove")) && this.readScale(), (e.has("splitAbove") || e.has("stackAbove") || e.has("narrow")) && this.updateMode();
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
		return s.map((e) => [e, this.renderRoot.querySelector(`.${e}`)]).filter((e) => !!e[1]);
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
		e && this.pos && g(this).set(`columns:${e}`, { ...this.pos }, "session");
	}
	restore(e) {
		this.stopRestore?.();
		let t = g(this).get(`columns:${e}`, "session"), n = t && typeof t == "object" ? t : {};
		this.restored = n;
		let r = this.cols();
		for (let [, e] of r) e.style.overflowAnchor = "none";
		let i = performance.now() + 2e3, a = 0, o = 0, _ = "", l = () => {
			cancelAnimationFrame(a);
			for (let [, e] of r) e.style.overflowAnchor = "";
			for (let [e, t] of r) this.heights[e] = t.scrollHeight;
			this.restoring = !1, this.stopRestore = null;
			for (let e of v) window.removeEventListener(e, l, !0);
		};
		for (let e of v) window.addEventListener(e, l, !0);
		this.stopRestore = l, this.restoring = !0;
		let c = () => {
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
			o = e && t === _ ? o + 1 : 0, _ = t, o >= 8 || performance.now() > i ? l() : a = requestAnimationFrame(c);
		};
		c();
	}
	render() {
		let e = this.slots, t = (e) => this.paneCols.has(e) ? "pane" : "", r = (e) => `${this.collapsedSides.has(e) ? "fit" : ""} ${this.panelSides.has(e) ? "flush" : ""} ${t(e)}`, i = {
			"--_bk-columns-sw": b(this.startWidth) ?? "var(--bk-columns-start-width, 360px)",
			"--_bk-columns-ew": b(this.endWidth) ?? "var(--bk-columns-end-width, 320px)"
		}, a = this.scrolling, o = (e, t) => a.has(e) ? {
			tabindex: "0",
			label: t
		} : {
			tabindex: f,
			label: f
		}, _ = o("frame", this.mainLabel || this.t("content")), c = o("start", this.startLabel || this.t("options")), u = o("main", this.mainLabel || this.t("content")), d = o("end", this.endLabel || this.t("details"));
		return l`<div class="probe"></div><section class="frame" part="frame" style=${n(i)} @scroll=${this.onScroll} tabindex=${_.tabindex} aria-label=${_.label}>
      <section class="col start ${r("start")}" part="start" ?hidden=${!e.has("start")} @scroll=${this.onScroll} tabindex=${c.tabindex} aria-label=${c.label}>
        <div class="inner"><slot name="start"></slot></div>
      </section>
      <section class="col main ${t("main")}" part="main" @scroll=${this.onScroll} tabindex=${u.tabindex} aria-label=${u.label}>
        <div class="content inner" part="content"><slot></slot></div>
      </section>
      <section class="col end ${r("end")}" part="end" ?hidden=${!e.has("end")} @scroll=${this.onScroll} tabindex=${d.tabindex} aria-label=${d.label}>
        <div class="inner"><slot name="end"></slot></div>
      </section>
    </section>`;
	}
};
p("bk-columns", x);
export { x as BkColumns };
