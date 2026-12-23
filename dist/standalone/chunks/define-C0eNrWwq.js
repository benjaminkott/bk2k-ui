import { c as e } from "./lit-DhzMfPbw.js";
import { t } from "./tokens-CMJc0nX-.js";
// dist/internal/server.js
function n(e) {
	return new ResizeObserver(e);
}
function r(e) {
	return new MutationObserver(e);
}
function i(e) {
	return e;
}
var a = /* @__PURE__ */ new WeakSet(), o = "hydrate-internals-";
function s(t) {
	let n = t.prototype;
	if (a.has(n)) return;
	a.add(n);
	let r = n.createRenderRoot;
	n.createRenderRoot = function() {
		let t = this.shadowRoot;
		if (!t) return r.call(this);
		for (let e of this.getAttributeNames()) e.startsWith(o) && (this.removeAttribute(e.slice(18)), this.removeAttribute(e));
		return t.replaceChildren(), e(t, this.constructor.elementStyles), t;
	};
}
// dist/internal/elements.js
var c = "accordion accordion-item action-bar alert alert-offline app-state attachment audio-level audio-player audio-recorder audio-waveform avatar avatar-group badge bar brand breadcrumbs button button-copy button-group button-share button-top calendar calendar-event calendar-month calendar-week card carousel carousel-controls carousel-item chart-area chart-bar chart-bar-list chart-bridge chart-bullet chart-calendar chart-donut chart-funnel chart-heatmap chart-histogram chart-legend chart-line chart-mark chart-scatter chart-sparkline chart-stacked-bar chart-tracker chart-waterfall checkbox checkbox-group chip chip-group cluster code code-diff code-display code-stack color-panel columns combobox command-menu command-palette composer delta diagram dialog disclosure divider drawer drop-target empty-state error-summary facts facts-item feature fieldset filter-bar float folder-browser footnote footnotes footnotes-item form-guard form-row form-steps grid icon icon-tile image-compare image-crop image-editor image-viewer input-code input-color input-date input-date-range input-duration input-file input-group input-inline input-month input-number input-rating input-rich input-search input-shortcut input-slider input-slider-range input-tags input-text input-time input-time-zone input-week item item-group json json-browser kbd kbd-shortcuts keypad keypad-key lightbox lines link listbox listbox-columns listbox-item listbox-search listbox-transfer logo logo-wall menu menu-bar menu-context menu-divider menu-item menu-label menu-list message message-approval message-branches message-citation message-feedback message-list message-reasoning message-source message-tool message-tool-group meter model-viewer nav nav-divider nav-group nav-item nav-toc number overflow page-cta page-footer page-footer-column page-header page-hero page-pager page-section pagination pane panel period-nav picture popover popover-help presence-cursor preview progress prose qr-code radio radio-group rating scroll segmented segmented-item select select-cascade select-tree shell-app shell-centered shell-sites skeleton sortable spinner split split-grid stack stat stat-group status-dot steps steps-item surface swatch swatch-group swatch-palette switch table tabs tabs-item tabs-panel tasks tasks-item testimonial text time time-countdown time-relative timeline timeline-item toast toast-group toolbar tooltip tree tree-item video visually-hidden zoom";
// dist/internal/define.js
function l(e, n) {
	t(), h || typeof document > "u" || (clearTimeout(m), m = setTimeout(g, u)), customElements.get(e) || (s(n), customElements.define(e, n));
}
var u = 2e3, d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p, m, h = !1;
function g() {
	if (document.readyState !== "complete") {
		m = setTimeout(g, u);
		return;
	}
	h = !0;
	let e = () => {
		h = !1, _();
	};
	typeof requestIdleCallback == "function" ? requestIdleCallback(e, { timeout: u }) : setTimeout(e, 0);
}
function _(e = document) {
	p ??= new Set(c.split(" ").map((e) => `bk-${e}`));
	for (let t of e.querySelectorAll("*")) {
		let n = t.localName;
		if (n.startsWith("bk-") && p.has(n)) {
			if (customElements.get(n)) t.shadowRoot && _(t.shadowRoot);
			else {
				if (d.has(n) || e !== document && f.has(n)) continue;
				d.add(n), console.warn(`@bk2k/ui: <${n}> is in the page, but no code defines it. Add: import "@bk2k/ui/${n}.js";`);
			}
		}
	}
}
export { r as a, i, f as n, n as o, d as r, l as t };
