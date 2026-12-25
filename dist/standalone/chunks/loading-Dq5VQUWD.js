import "./lit-CE6ENMV5.js";
// dist/internal/loading.js
var e = class {
	host;
	active = !1;
	visible = !1;
	shownAt = 0;
	timer = 0;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	set(e) {
		if (e !== this.active) {
			if (this.active = e, clearTimeout(this.timer), e) {
				if (this.visible) return;
				let { delay: e } = this.read();
				e <= 0 ? this.show(!0) : this.timer = window.setTimeout(() => this.show(!0), e);
			} else if (this.visible) {
				let { min: e } = this.read(), t = e - (performance.now() - this.shownAt);
				t <= 0 ? this.show(!1) : this.timer = window.setTimeout(() => this.show(!1), t);
			}
		}
	}
	hostDisconnected() {
		clearTimeout(this.timer), this.visible = !1, this.shownAt = 0;
	}
	hostConnected() {
		this.active && !this.visible && (this.active = !1, this.set(!0));
	}
	show(e) {
		this.visible = e, e && (this.shownAt = performance.now()), this.host.requestUpdate();
	}
	read() {
		return function(e) {
			if (!e.isConnected) return {
				delay: 200,
				min: 400
			};
			let t = document.createElement("span");
			t.style.cssText = "position: absolute; visibility: hidden; pointer-events: none", (e.shadowRoot ?? e).appendChild(t);
			let n = getComputedStyle(t), r = (e, r) => {
				t.style.transitionDuration = `var(${e}, ${r}ms)`;
				let i = n.transitionDuration.split(",")[0].trim(), a = parseFloat(i);
				return Number.isFinite(a) ? i.endsWith("ms") ? a : a * 1e3 : r;
			}, i = {
				delay: r("--bk-loading-delay", 200),
				min: r("--bk-loading-min", 400)
			};
			return t.remove(), i;
		}(this.host);
	}
};
export { e as t };
