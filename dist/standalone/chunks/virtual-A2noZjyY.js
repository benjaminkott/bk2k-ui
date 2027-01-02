import "./rolldown-runtime-BMBA7GOT.js";
import "./look-DOEVNJBy.js";
import { lt as e } from "./common-DByvcmBg.js";
import { _ as t } from "./state-C5jUTwtS.js";
import { et as n } from "./base-BHYrK8c5.js";
var r = 12, i = class {
	host;
	options;
	count = 0;
	start = 0;
	end = 0;
	pitch = 32;
	extras = [];
	extraTotal = 0;
	gapPx = 0;
	measured = !1;
	far = !1;
	target = -1;
	viewport = 0;
	width = -1;
	trackTop = 0;
	scrollTop = 0;
	attached = null;
	soon;
	resize = n(() => this.measure(!0));
	threshold;
	overscan;
	constructor(e, t) {
		this.host = e, this.options = t, this.threshold = t.threshold ?? 100, this.overscan = t.overscan ?? 8, e.addController(this);
	}
	get active() {
		return this.count > this.threshold;
	}
	get total() {
		return Math.max(0, this.count * this.pitch - this.gapPx + this.extraTotal);
	}
	get offset() {
		return this.top(this.start);
	}
	top(e) {
		let t = 0;
		for (let [n, r] of this.extras) {
			if (n >= e) break;
			t += r;
		}
		return e * this.pitch + t;
	}
	setExtras(e) {
		let t = [...e].filter(([, e]) => e > 0).sort((e, t) => e[0] - t[0]);
		return t.length === this.extras.length && t.every(([e, t], n) => this.extras[n][0] === e && this.extras[n][1] === t) ? !1 : (this.extras = t, this.extraTotal = t.reduce((e, [, t]) => e + t, 0), !0);
	}
	indexAt(e) {
		let t = 0;
		for (let [n, r] of this.extras) {
			let i = (n + 1) * this.pitch + t;
			if (e < i) break;
			if (e < i + r) return n;
			t += r;
		}
		return Math.floor((e - t) / this.pitch);
	}
	setCount(e) {
		this.count = e, this.active ? this.frame(!1) : (this.start = 0, this.end = e);
	}
	reveal(e) {
		!this.active || e < 0 || e >= this.start && e < this.end || (this.far = !0, this.measured || this.measure(!1), this.target = e, this.scrollTop = this.placeOf(e), this.frame(!0));
	}
	placeOf(e) {
		return Math.max(0, this.trackTop + this.top(e) - (e < this.start ? 0 : (this.rowsInView() - 1) * this.pitch));
	}
	hostConnected() {
		this.attach();
	}
	hostDisconnected() {
		this.soon?.(), this.soon = void 0, this.detach();
	}
	hostUpdated() {
		this.active ? (this.attach(), !this.measured && this.far && this.measure(!1), this.measured || (this.soon ??= e(() => () => {
			this.soon = void 0, this.measured || this.measure(!1);
		}))) : this.detach();
	}
	rowsInView() {
		return this.viewport > 0 ? Math.ceil(this.viewport / this.pitch) : r;
	}
	frame(e) {
		let t = this.indexAt(Math.max(0, this.scrollTop - this.trackTop)), n = Math.min(this.count, t + this.rowsInView() + 1);
		return !e && t >= this.start && n <= this.end && this.end <= this.count && this.end > this.start ? !1 : (this.start = Math.max(0, Math.min(t, this.count - 1) - this.overscan), this.end = Math.min(this.count, n + this.overscan), !0);
	}
	attach() {
		let e = this.active ? this.options.scroller() : null;
		e !== this.attached && (this.detach(), e && (this.attached = e, e.addEventListener("scroll", this.onScroll, { passive: !0 }), this.resize.observe(e)));
	}
	detach() {
		this.attached && (this.attached.removeEventListener("scroll", this.onScroll), this.resize.disconnect(), this.attached = null, this.measured = !1);
	}
	scrolled(e) {
		return this.options.axis === "inline" ? Math.abs(e.scrollLeft) : e.scrollTop;
	}
	onScroll = () => {
		this.attached && (this.target = -1, this.scrollTop = this.scrolled(this.attached), this.frame(!1) && this.host.requestUpdate());
	};
	measure(e) {
		let t = this.attached, n = this.options.track();
		if (!t || !n) return;
		let r = document.createElement("div");
		r.setAttribute("aria-hidden", "true"), r.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; block-size: 0;
      margin-block-start: ${this.options.rowHeight}; margin-inline-start: ${this.options.gap ?? "0px"}`, n.appendChild(r);
		let i = getComputedStyle(r), a = parseFloat(i.marginBlockStart), o = parseFloat(i.marginInlineStart);
		r.remove();
		let s = this.pitch, { viewport: c, trackTop: l, width: u } = this;
		Number.isFinite(a) && a > 0 && (this.gapPx = Number.isFinite(o) && o > 0 ? o : 0, this.pitch = a + this.gapPx, this.measured = !0);
		let d = this.options.axis === "inline";
		this.viewport = d ? t.clientWidth : t.clientHeight, this.width = t.clientWidth, this.trackTop = d ? 0 : n.getBoundingClientRect().top - t.getBoundingClientRect().top + t.scrollTop - t.clientTop, this.scrollTop = this.target >= 0 && this.target < this.count ? this.placeOf(this.target) : this.scrolled(t), e && (this.target = -1);
		let f = e && (c !== this.viewport || l !== this.trackTop || u !== this.width);
		(this.frame(!1) || s !== this.pitch || f) && this.host.requestUpdate();
	}
}, a = class {
	host;
	options;
	observer;
	observed = null;
	root = null;
	armed = !0;
	lastCount = -1;
	wasLoading = !1;
	done = !1;
	constructor(e, t) {
		this.host = e, this.options = t, e.addController(this);
	}
	hostDisconnected() {
		this.observer?.disconnect(), this.observer = void 0, this.observed = null;
	}
	hostUpdated() {
		let e = this.options.count(), t = this.options.loading(), n = this.options.root?.() ?? null, r = this.options.sentinel(), i = !1;
		e !== this.lastCount && (this.lastCount = e, this.armed = !0, this.done = !1, i = !0), this.wasLoading && !t && !this.done && (this.armed = !0), this.wasLoading = t, this.observer && n === this.root || (this.observer?.disconnect(), this.root = n, this.observer = new IntersectionObserver(this.onIntersect, {
			root: n,
			rootMargin: "0px 0px 50% 0px"
		}), this.observed = null), (r !== this.observed || i) && (this.observed && this.observer.unobserve(this.observed), this.observed = r, r && this.observer.observe(r));
	}
	onIntersect = (e) => {
		let n = e.at(-1);
		n && n.isIntersecting && this.armed && !this.options.loading() && (this.armed = !1, this.done = !t(this.host, "loadmore", { count: this.lastCount }, !0));
	};
};
export { i as n, a as t };
