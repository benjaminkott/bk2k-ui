import "./lit-CE6ENMV5.js";
import { n } from "./layout-C9YVmIWa.js";
// dist/internal/loading.js
var t = class {
	host;
	active = !1;
	visible = !1;
	shownAt = 0;
	timer = 0;
	times;
	leave;
	constructor(n) {
		this.host = n, n.addController(this);
	}
	set(t) {
		if (t !== this.active) {
			if (this.active = t, this.stop(), t) {
				if (this.visible) return;
				let t = performance.now();
				this.leave = n(() => {
					this.leave = void 0, this.times = function(n) {
						if (!n.isConnected) return {
							delay: 200,
							min: 400
						};
						let t = getComputedStyle(n), i = (i, a) => {
							let o = t.getPropertyValue(i);
							return o.trim() ? e(o) ?? r(n, i, a) : a;
						};
						return {
							delay: i("--bk-loading-delay", 200),
							min: i("--bk-loading-min", 400)
						};
					}(this.host);
					let n = this.times.delay - (performance.now() - t);
					return () => {
						n <= 0 ? this.show(!0) : this.timer = window.setTimeout(() => this.show(!0), n);
					};
				});
			} else if (this.visible) {
				let n = (this.times?.min ?? 400) - (performance.now() - this.shownAt);
				n <= 0 ? this.show(!1) : this.timer = window.setTimeout(() => this.show(!1), n);
			}
		}
	}
	stop() {
		clearTimeout(this.timer), this.leave?.(), this.leave = void 0;
	}
	hostDisconnected() {
		this.stop(), this.visible = !1, this.shownAt = 0;
	}
	hostConnected() {
		this.active && !this.visible && (this.active = !1, this.set(!0));
	}
	show(n) {
		this.visible = n, n && (this.shownAt = performance.now()), this.host.requestUpdate();
	}
}, e = (n) => {
	let [, t, e] = /^([\d.]+)(ms|s)?$/.exec(n.trim()) ?? [];
	return t === void 0 || !e && Number(t) ? void 0 : Number(t) * (e === "s" ? 1e3 : 1);
};
function r(n, t, e) {
	let r = document.createElement("span");
	r.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; transition-duration: var(${t}, ${e}ms)`, (n.shadowRoot ?? n).appendChild(r);
	let i = getComputedStyle(r).transitionDuration.split(",")[0].trim(), a = parseFloat(i);
	return r.remove(), Number.isFinite(a) ? i.endsWith("ms") ? a : a * 1e3 : e;
}
export { t };
