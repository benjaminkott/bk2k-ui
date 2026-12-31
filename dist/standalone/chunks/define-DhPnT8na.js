import { c as e, t } from "./lit-CE6ENMV5.js";
import { t as n } from "./tokens-B-dk20vn.js";
// dist/internal/server.js
function r(e) {
	return new o(e);
}
var i = /* @__PURE__ */ new WeakMap(), a, o = class {
	callback;
	targets = /* @__PURE__ */ new Set();
	constructor(e) {
		this.callback = e;
	}
	observe(e) {
		if (this.targets.has(e)) return;
		this.targets.add(e), a ??= new ResizeObserver(s);
		let t = i.get(e);
		t ? (t.add(this), a.unobserve(e)) : i.set(e, /* @__PURE__ */ new Set([this])), a.observe(e);
	}
	unobserve(e) {
		if (!this.targets.delete(e)) return;
		let t = i.get(e);
		t?.delete(this) && !t.size && (i.delete(e), a?.unobserve(e));
	}
	disconnect() {
		for (let e of [...this.targets]) this.unobserve(e);
	}
	run(e) {
		let t = e.filter((e) => this.targets.has(e.target));
		return t.length ? this.callback(t, this) : void 0;
	}
};
function s(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) for (let e of i.get(n.target) ?? []) {
		let r = t.get(e);
		r ? r.push(n) : t.set(e, [n]);
	}
	let n = (e) => {
		try {
			return e();
		} catch (e) {
			reportError(e);
		}
	}, r = [...t].map(([e, t]) => n(() => e.run(t)));
	for (let e of r) typeof e == "function" && n(e);
}
function c(e) {
	return new MutationObserver(e);
}
function l(e, t, n = 1) {
	let r = (t, n) => t === e || n > 0 && !!t && r(t.parentNode, n - 1);
	return c((e) => {
		let i = e.filter((e) => r(e.target, e.type === "childList" ? n - 1 : n));
		i.length && t(i);
	});
}
function u(e) {
	return e;
}
var d = /* @__PURE__ */ new WeakSet(), f = "hydrate-internals-", 
// dist/internal/element.js
p = class extends t {
	scheduleUpdate() {
		let e = this.renderParts?.(), t = this.hasUpdated ? void 0 : this.languageLoad?.(), n = e && t ? Promise.all([e, t]) : e ?? t;
		return n ? n.then(() => super.scheduleUpdate()) : super.scheduleUpdate();
	}
	getUpdateComplete() {
		return this.settling ? this.settled() : super.getUpdateComplete();
	}
	renderDone() {
		return super.getUpdateComplete();
	}
	async settled() {
		let e;
		do
			e = await this.renderDone(), await this.settling();
		while (this.isUpdatePending);
		return e;
	}
}, 
// dist/internal/elements.js
m = "accordion accordion-item action-bar alert alert-offline app-state attachment audio-level audio-player audio-recorder audio-waveform avatar avatar-group badge bar brand breadcrumbs button button-copy button-group button-share button-top calendar calendar-event calendar-month calendar-week card carousel carousel-controls carousel-item chart-area chart-bar chart-bar-list chart-bridge chart-bullet chart-calendar chart-donut chart-funnel chart-heatmap chart-histogram chart-legend chart-line chart-mark chart-scatter chart-sparkline chart-stacked-bar chart-tracker chart-waterfall checkbox checkbox-group chip chip-group cluster code code-diff code-stack color-panel columns combobox command-menu command-palette composer delta diagram dialog disclosure divider drawer drop-target empty-state error-summary facts facts-item feature fieldset filter-bar float folder-browser footnote footnotes footnotes-item form-guard form-row form-steps grid icon icon-tile image-compare image-crop image-editor image-tile image-tile-add image-viewer input-code input-color input-date input-date-range input-duration input-file input-group input-inline input-month input-number input-rating input-rich input-search input-shortcut input-slider input-slider-range input-tags input-text input-time input-time-zone input-week item item-group json json-browser kbd kbd-shortcuts keypad keypad-key lightbox lines link listbox listbox-columns listbox-item listbox-search listbox-transfer load-more logo logo-wall menu menu-bar menu-context menu-divider menu-item menu-label menu-list message message-approval message-branches message-citation message-feedback message-list message-rail message-reasoning message-source message-tool message-tool-group meter model-viewer nav nav-divider nav-group nav-item nav-period nav-toc number overflow page-cta page-footer page-footer-column page-header page-hero page-pager page-section pagination pane panel passcode picture popover popover-help presence-cursor preview progress prose qr-code radio radio-group rating scroll segmented segmented-item select select-cascade select-tree sequence sequence-clip sequence-gap sequence-track shell-app shell-centered shell-sites skeleton sortable spinner split split-grid stack stage stat stat-group status-dot steps steps-item surface swatch swatch-group swatch-palette switch table tabs tabs-item tabs-panel tasks tasks-item tasks-tray testimonial text time time-countdown time-relative timeline timeline-item toast toast-group toolbar tooltip transform transport tree tree-item video visually-hidden zoom";
// dist/internal/define.js
function h(t, r) {
	n(), x || typeof document > "u" || (clearTimeout(b), b = setTimeout(S, g)), customElements.get(t) || (function(t) {
		let n = t.prototype;
		if (d.has(n)) return;
		d.add(n);
		let r = n.createRenderRoot;
		n.createRenderRoot = function() {
			let t = this.shadowRoot;
			if (!t) return r.call(this);
			for (let e of this.getAttributeNames()) e.startsWith(f) && (this.removeAttribute(e.slice(18)), this.removeAttribute(e));
			return t.replaceChildren(), e(t, this.constructor.elementStyles), t;
		};
	}(r), customElements.define(t, r));
}
var g = 2e3, _ = /* @__PURE__ */ new Set(), v = /* @__PURE__ */ new Set(), y, b, x = !1;
function S() {
	if (document.readyState !== "complete") {
		b = setTimeout(S, g);
		return;
	}
	x = !0;
	let e = () => {
		x = !1, C();
	};
	typeof requestIdleCallback == "function" ? requestIdleCallback(e, { timeout: g }) : setTimeout(e, 0);
}
function C(e = document) {
	y ??= new Set(m.split(" ").map((e) => `bk-${e}`));
	for (let t of e.querySelectorAll("*")) {
		let n = t.localName;
		if (n.startsWith("bk-") && y.has(n)) {
			if (customElements.get(n)) t.shadowRoot && C(t.shadowRoot);
			else {
				if (_.has(n) || e !== document && v.has(n)) continue;
				_.add(n), console.warn(`@bk2k/ui: <${n}> is in the page, but no code defines it. Add: import "@bk2k/ui/${n}.js";`, t);
			}
		}
	}
}
export { l as a, r as c, p as i, v as n, u as o, _ as r, c as s, h as t };
