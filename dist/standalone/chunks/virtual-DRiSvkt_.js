import "./lit-D8x-qXgH.js";
import "./tokens-bv_cwaDR.js";
import { n as e } from "./events-CslF_ewR.js";
import { o as t } from "./define-BvAAyfAu.js";
// dist/internal/virtual.js
var n = 32, r = 12, i = class {
	host;
	options;
	count = 0;
	start = 0;
	end = 0;
	pitch = n;
	extras = [];
	extraTotal = 0;
	gapPx = 0;
	measured = !1;
	viewport = 0;
	trackTop = 0;
	scrollTop = 0;
	attached = null;
	resize = t(() => this.measure(!0));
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
		if (!this.active || e < 0 || e >= this.start && e < this.end) return;
		let t = this.rowsInView();
		this.scrollTop = Math.max(0, this.trackTop + this.top(e) - (e < this.start ? 0 : (t - 1) * this.pitch)), this.frame(!0);
	}
	hostConnected() {
		this.attach();
	}
	hostDisconnected() {
		this.detach();
	}
	hostUpdated() {
		this.active ? (this.attach(), this.measured || this.measure(!1, !0)) : this.detach();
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
	onScroll = () => {
		this.attached && (this.scrollTop = this.attached.scrollTop, this.frame(!1) && this.host.requestUpdate());
	};
	measure(e, t = !1) {
		let n = this.attached, r = this.options.track();
		if (!n || !r) return;
		let i = document.createElement("div");
		i.setAttribute("aria-hidden", "true"), i.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; block-size: 0;
      margin-block-start: ${this.options.rowHeight}; margin-inline-start: ${this.options.gap ?? "0px"}`, r.appendChild(i);
		let a = getComputedStyle(i), o = parseFloat(a.marginBlockStart), s = parseFloat(a.marginInlineStart);
		i.remove();
		let c = this.pitch;
		Number.isFinite(o) && o > 0 && (this.gapPx = Number.isFinite(s) && s > 0 ? s : 0, this.pitch = o + this.gapPx, this.measured = !0), this.viewport = n.clientHeight, this.trackTop = r.getBoundingClientRect().top - n.getBoundingClientRect().top + n.scrollTop - n.clientTop, this.scrollTop = n.scrollTop, (this.frame(!1) || c !== this.pitch || e) && (t ? Promise.resolve().then(() => this.host.requestUpdate()) : this.host.requestUpdate());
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
	onIntersect = (t) => {
		let n = t.at(-1);
		n && n.isIntersecting && this.armed && !this.options.loading() && (this.armed = !1, this.done = !e(this.host, "loadmore", { count: this.lastCount }, !0));
	};
};
export { i as n, a as t };
