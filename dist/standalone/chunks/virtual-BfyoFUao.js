import "./lit-CE6ENMV5.js";
import "./tokens-B-dk20vn.js";
import { n as e } from "./layout-C9YVmIWa.js";
import { n as t } from "./events-CslF_ewR.js";
import { c } from "./define-DGRS8iyw.js";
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
	viewport = 0;
	width = -1;
	trackTop = 0;
	scrollTop = 0;
	attached = null;
	soon;
	resize = c(() => this.measure(!0));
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
		for (let [c, r] of this.extras) {
			if (c >= e) break;
			t += r;
		}
		return e * this.pitch + t;
	}
	setExtras(e) {
		let t = [...e].filter(([, e]) => e > 0).sort((e, t) => e[0] - t[0]);
		return t.length === this.extras.length && t.every(([e, t], c) => this.extras[c][0] === e && this.extras[c][1] === t) ? !1 : (this.extras = t, this.extraTotal = t.reduce((e, [, t]) => e + t, 0), !0);
	}
	indexAt(e) {
		let t = 0;
		for (let [c, r] of this.extras) {
			let i = (c + 1) * this.pitch + t;
			if (e < i) break;
			if (e < i + r) return c;
			t += r;
		}
		return Math.floor((e - t) / this.pitch);
	}
	setCount(e) {
		this.count = e, this.active ? this.frame(!1) : (this.start = 0, this.end = e);
	}
	reveal(e) {
		if (!this.active || e < 0 || e >= this.start && e < this.end) return;
		this.far = !0, this.measured || this.measure(!1);
		let t = this.rowsInView();
		this.scrollTop = Math.max(0, this.trackTop + this.top(e) - (e < this.start ? 0 : (t - 1) * this.pitch)), this.frame(!0);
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
		let t = this.indexAt(Math.max(0, this.scrollTop - this.trackTop)), c = Math.min(this.count, t + this.rowsInView() + 1);
		return !e && t >= this.start && c <= this.end && this.end <= this.count && this.end > this.start ? !1 : (this.start = Math.max(0, Math.min(t, this.count - 1) - this.overscan), this.end = Math.min(this.count, c + this.overscan), !0);
	}
	attach() {
		let e = this.active ? this.options.scroller() : null;
		e !== this.attached && (this.detach(), e && (this.attached = e, e.addEventListener("scroll", this.onScroll, { passive: !0 }), this.resize.observe(e)));
	}
	detach() {
		this.attached && (this.attached.removeEventListener("scroll", this.onScroll), this.resize.disconnect(), this.attached = null, this.measured = !1);
	}
	onScroll = () => {
		this.attached && (this.scrollTop = this.attached.scrollTop, this.frame(!1) && this.host.requestUpdate());
	};
	measure(e) {
		let t = this.attached, c = this.options.track();
		if (!t || !c) return;
		let r = document.createElement("div");
		r.setAttribute("aria-hidden", "true"), r.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; block-size: 0;
      margin-block-start: ${this.options.rowHeight}; margin-inline-start: ${this.options.gap ?? "0px"}`, c.appendChild(r);
		let i = getComputedStyle(r), a = parseFloat(i.marginBlockStart), o = parseFloat(i.marginInlineStart);
		r.remove();
		let s = this.pitch, { viewport: n, trackTop: l, width: u } = this;
		Number.isFinite(a) && a > 0 && (this.gapPx = Number.isFinite(o) && o > 0 ? o : 0, this.pitch = a + this.gapPx, this.measured = !0), this.viewport = t.clientHeight, this.width = t.clientWidth, this.trackTop = c.getBoundingClientRect().top - t.getBoundingClientRect().top + t.scrollTop - t.clientTop, this.scrollTop = t.scrollTop;
		let d = e && (n !== this.viewport || l !== this.trackTop || u !== this.width);
		(this.frame(!1) || s !== this.pitch || d) && this.host.requestUpdate();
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
		let e = this.options.count(), t = this.options.loading(), c = this.options.root?.() ?? null, r = this.options.sentinel(), i = !1;
		e !== this.lastCount && (this.lastCount = e, this.armed = !0, this.done = !1, i = !0), this.wasLoading && !t && !this.done && (this.armed = !0), this.wasLoading = t, this.observer && c === this.root || (this.observer?.disconnect(), this.root = c, this.observer = new IntersectionObserver(this.onIntersect, {
			root: c,
			rootMargin: "0px 0px 50% 0px"
		}), this.observed = null), (r !== this.observed || i) && (this.observed && this.observer.unobserve(this.observed), this.observed = r, r && this.observer.observe(r));
	}
	onIntersect = (e) => {
		let c = e.at(-1);
		c && c.isIntersecting && this.armed && !this.options.loading() && (this.armed = !1, this.done = !t(this.host, "loadmore", { count: this.lastCount }, !0));
	};
};
export { i as n, a as t };
