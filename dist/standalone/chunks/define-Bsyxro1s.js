import { c } from "./lit-CE6ENMV5.js";
import { t } from "./tokens-B-dk20vn.js";
// dist/internal/server.js
function n(c) {
	return new ResizeObserver(c);
}
function r(c) {
	return new MutationObserver(c);
}
function i(c) {
	return c;
}
var a = /* @__PURE__ */ new WeakSet(), o = "hydrate-internals-", 
// dist/internal/elements.js
s = "accordion accordion-item action-bar alert alert-offline app-state attachment audio-level audio-player audio-recorder audio-waveform avatar avatar-group badge bar brand breadcrumbs button button-copy button-group button-share button-top calendar calendar-event calendar-month calendar-week card carousel carousel-controls carousel-item chart-area chart-bar chart-bar-list chart-bridge chart-bullet chart-calendar chart-donut chart-funnel chart-heatmap chart-histogram chart-legend chart-line chart-mark chart-scatter chart-sparkline chart-stacked-bar chart-tracker chart-waterfall checkbox checkbox-group chip chip-group cluster code code-diff code-display code-stack color-panel columns combobox command-menu command-palette composer delta diagram dialog disclosure divider drawer drop-target empty-state error-summary facts facts-item feature fieldset filter-bar float folder-browser footnote footnotes footnotes-item form-guard form-row form-steps grid icon icon-tile image-compare image-crop image-editor image-tile image-tile-add image-viewer input-code input-color input-date input-date-range input-duration input-file input-group input-inline input-month input-number input-rating input-rich input-search input-shortcut input-slider input-slider-range input-tags input-text input-time input-time-zone input-week item item-group json json-browser kbd kbd-shortcuts keypad keypad-key lightbox lines link listbox listbox-columns listbox-item listbox-search listbox-transfer logo logo-wall menu menu-bar menu-context menu-divider menu-item menu-label menu-list message message-approval message-branches message-citation message-feedback message-list message-rail message-reasoning message-source message-tool message-tool-group meter model-viewer nav nav-divider nav-group nav-item nav-toc number overflow page-cta page-footer page-footer-column page-header page-hero page-pager page-section pagination pane panel period-nav picture popover popover-help presence-cursor preview progress prose qr-code radio radio-group rating scroll segmented segmented-item select select-cascade select-tree sequence sequence-clip sequence-gap sequence-track shell-app shell-centered shell-sites skeleton sortable spinner split split-grid stack stage stat stat-group status-dot steps steps-item surface swatch swatch-group swatch-palette switch table tabs tabs-item tabs-panel tasks tasks-item testimonial text time time-countdown time-relative timeline timeline-item toast toast-group toolbar tooltip transform transport tree tree-item video visually-hidden zoom";
// dist/internal/define.js
function e(n, r) {
	t(), m || typeof document > "u" || (clearTimeout(p), p = setTimeout(h, l)), customElements.get(n) || (function(t) {
		let n = t.prototype;
		if (a.has(n)) return;
		a.add(n);
		let r = n.createRenderRoot;
		n.createRenderRoot = function() {
			let t = this.shadowRoot;
			if (!t) return r.call(this);
			for (let c of this.getAttributeNames()) c.startsWith(o) && (this.removeAttribute(c.slice(18)), this.removeAttribute(c));
			return t.replaceChildren(), c(t, this.constructor.elementStyles), t;
		};
	}(r), customElements.define(n, r));
}
var l = 2e3, u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f, p, m = !1;
function h() {
	if (document.readyState !== "complete") {
		p = setTimeout(h, l);
		return;
	}
	m = !0;
	let c = () => {
		m = !1, g();
	};
	typeof requestIdleCallback == "function" ? requestIdleCallback(c, { timeout: l }) : setTimeout(c, 0);
}
function g(c = document) {
	f ??= new Set(s.split(" ").map((c) => `bk-${c}`));
	for (let t of c.querySelectorAll("*")) {
		let n = t.localName;
		if (n.startsWith("bk-") && f.has(n)) {
			if (customElements.get(n)) t.shadowRoot && g(t.shadowRoot);
			else {
				if (u.has(n) || c !== document && d.has(n)) continue;
				u.add(n), console.warn(`@bk2k/ui: <${n}> is in the page, but no code defines it. Add: import "@bk2k/ui/${n}.js";`, t);
			}
		}
	}
}
export { r as a, i, d as n, n as o, u as r, e as t };
